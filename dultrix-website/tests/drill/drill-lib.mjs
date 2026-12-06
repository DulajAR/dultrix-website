// Pure helpers behind the UI change drill. Node built-ins only.
import fs from "node:fs";
import net from "node:net";
import path from "node:path";

const MIN_HEAL = 6;
const MIN_FAIL = 3;
const COPY_EXCLUDES = new Set(["node_modules", ".next", "out", ".drill", "reports", "test-results", "vendor"]);
const FAILURES = new Set(["FALSE PASS", "mutation missed", "trap not triggered", "undeclared effect", "catalogue error"]);
const FAILED_STATUSES = new Set(["failed", "timedOut", "interrupted"]);

/**
 * @typedef {"healed" | "not healed" | "mutation missed" | "caught" | "caught after wrong heal"
 *   | "trap not triggered" | "FALSE PASS" | "undeclared effect" | "catalogue error"} Verdict
 */

export function validateCatalogue(catalogue, knownTests) {
  if (!Array.isArray(catalogue)) throw new Error("Catalogue must be an array of mutations");
  const ids = new Set();
  let heals = 0;
  let fails = 0;
  catalogue.forEach((m, i) => {
    const name = m && typeof m.id === "string" && m.id ? m.id : `#${i}`;
    const bad = (field, why) => {
      throw new Error(`Mutation ${name}: field "${field}" ${why}`);
    };
    if (!m || typeof m !== "object") bad("(entry)", "must be an object");
    if (typeof m.id !== "string" || !m.id) bad("id", "must be a non-empty string");
    if (ids.has(m.id)) bad("id", "is a duplicate id");
    ids.add(m.id);
    if (!Array.isArray(m.edits) || m.edits.length === 0) bad("edits", "must not be empty");
    for (const e of m.edits) {
      const ok = e && typeof e.file === "string" && typeof e.find === "string" && e.find !== "" && typeof e.replace === "string";
      if (!ok) bad("edits", "has an edit whose file, find and replace must be strings and find must not be empty");
    }
    if (m.expected !== "heal" && m.expected !== "fail") bad("expected", 'must be "heal" or "fail"');
    if (m.trap !== undefined && m.expected !== "fail") bad("trap", 'may only be set on "fail" entries');
    if (m.expected === "heal" && !m.selector) bad("selector", 'is required on "heal" entries');
    if (m.selector !== undefined && typeof m.selector !== "string") bad("selector", "must be a string");
    if (!Array.isArray(m.tests) || m.tests.length === 0) bad("tests", "must be a non-empty array");
    for (const key of m.tests) {
      if (!knownTests.includes(key)) bad("tests", `has unknown test "${key}"`);
    }
    if (m.expected === "heal") heals++;
    else fails++;
  });
  if (heals < MIN_HEAL) throw new Error(`Catalogue needs at least ${MIN_HEAL} heal entries (has ${heals})`);
  if (fails < MIN_FAIL) throw new Error(`Catalogue needs at least ${MIN_FAIL} fail entries (has ${fails})`);
  return catalogue;
}

export function applyEdits(rootDir, mutation) {
  // Pass 1: compute every result in memory, checking each find occurs exactly once.
  const contents = new Map();
  for (const { file, find, replace } of mutation.edits) {
    const abs = path.join(rootDir, file);
    const text = contents.has(abs) ? contents.get(abs) : fs.readFileSync(abs, "utf8");
    const n = text.split(find).length - 1;
    if (n !== 1) throw new Error(`Mutation ${mutation.id}: "${find}" occurs ${n} times in ${file}`);
    contents.set(abs, text.replace(find, () => replace));
  }
  // Pass 2: write only after everything checked out.
  for (const [abs, text] of contents) fs.writeFileSync(abs, text);
}

export function prepareWorkdir(appDir, workDir) {
  fs.rmSync(workDir, { recursive: true, force: true });
  fs.mkdirSync(workDir, { recursive: true });
  // Copy entry by entry: cpSync refuses to copy a folder into its own subfolder
  // (workDir may live in appDir/.drill), and .drill is excluded anyway.
  for (const entry of fs.readdirSync(appDir)) {
    if (COPY_EXCLUDES.has(entry)) continue;
    fs.cpSync(path.join(appDir, entry), path.join(workDir, entry), { recursive: true });
  }
}

export function testKey(record) {
  const segments = record.title.split(" > ");
  return `${record.project} > ${segments[segments.length - 1]}`;
}

export function indexResults(summary) {
  const map = new Map();
  for (const rec of summary.tests ?? []) {
    // Records from the fixtures spec carry their own expected heals; never compare them.
    if (rec.title.split(" > ").includes("fixtures.spec.ts")) continue;
    const key = testKey(rec);
    if (map.has(key)) throw new Error(`Duplicate test key: ${key}`);
    map.set(key, {
      status: rec.status,
      healedSelectors: (rec.healingEvents ?? []).map((e) => e.primarySelector),
    });
  }
  return map;
}

const sameResult = (a, b) =>
  !!a && !!b && a.status === b.status && a.healedSelectors.join("\n") === b.healedSelectors.join("\n");

export function verdictFor(mutation, baseline, mutated) {
  const listed = new Set(mutation.tests);
  const notes = [];

  const unlistedChanged = [];
  for (const key of new Set([...baseline.keys(), ...mutated.keys()])) {
    if (listed.has(key)) continue;
    const b = baseline.get(key);
    const m = mutated.get(key);
    if (!sameResult(b, m)) {
      unlistedChanged.push(key);
      notes.push(
        `Unlisted test changed: ${key} (${b ? b.status : "absent"} -> ${m ? m.status : "absent"}` +
          `${m && m.healedSelectors.length ? `, healed ${m.healedSelectors.join(", ")}` : ""})`,
      );
    }
  }

  // 0. A listed test that never really ran (missing or skipped) cannot give a verdict.
  const problems = [];
  for (const key of mutation.tests) {
    const b = baseline.get(key);
    const m = mutated.get(key);
    if (!m) problems.push(`Listed test missing from the mutated run: ${key}`);
    else if (m.status === "skipped") problems.push(`Listed test skipped in the mutated run: ${key}`);
    if (!b) problems.push(`Listed test missing from the baseline run: ${key}`);
    else if (b.status === "skipped") problems.push(`Listed test skipped in the baseline run: ${key}`);
  }
  if (problems.length > 0) return { verdict: "catalogue error", notes: problems };

  const listedResults = mutation.tests.map((key) => ({ key, r: mutated.get(key) }));
  const failed = listedResults.filter(({ r }) => FAILED_STATUSES.has(r.status));

  // 1. A real regression the suite missed (no listed test failed) must never be reported as anything else.
  if (mutation.expected === "fail" && failed.length === 0) {
    return { verdict: "FALSE PASS", notes: ["Every listed test passed: " + mutation.tests.join("; "), ...notes] };
  }
  // 2.
  if (unlistedChanged.length > 0) return { verdict: "undeclared effect", notes };

  if (mutation.expected === "heal") {
    if (failed.length > 0) {
      return { verdict: "not healed", notes: failed.map(({ key, r }) => `Failed: ${key} (${r.status})`) };
    }
    const healed = listedResults.some(({ r }) => r.healedSelectors.includes(mutation.selector));
    if (!healed) {
      return { verdict: "mutation missed", notes: [`No listed test healed ${mutation.selector}`] };
    }
    return { verdict: "healed", notes: [] };
  }

  if (mutation.trap) {
    const wrong = failed.filter(({ r }) => r && r.healedSelectors.length > 0);
    if (wrong.length > 0) {
      return { verdict: "caught after wrong heal", notes: wrong.map(({ key, r }) => `Healed then failed: ${key} (${r.healedSelectors.join(", ")})`) };
    }
    return { verdict: "trap not triggered", notes: failed.map(({ key }) => `Listed test failed but nothing healed, so the trap never fired: ${key}`) };
  }
  return { verdict: "caught", notes: failed.map(({ key }) => `Failed as expected: ${key}`) };
}

export function isDrillFailure(verdict) {
  return FAILURES.has(verdict);
}

export async function assertPortFree(port) {
  const inUse = new Error(`Port ${port} is already in use; stop whatever is listening there and run the drill again`);
  // The drill server uses 127.0.0.1. Binding there can succeed beside a listener on another
  // address family, so also try to connect: anything that accepts is a conflict.
  const connects = await new Promise((resolve) => {
    const sock = net.connect({ port, host: "127.0.0.1" });
    sock.once("connect", () => { sock.destroy(); resolve(true); });
    sock.once("error", () => resolve(false));
  });
  if (connects) throw inUse;
  await new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.once("error", () => reject(inUse));
    srv.listen(port, "127.0.0.1", () => srv.close(() => resolve()));
  });
}
