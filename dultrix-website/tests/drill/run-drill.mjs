// UI change drill: for each catalogued, simulated UI change, build a mutated copy of the site,
// run the whole suite against it, and report whether AutoHeal-QA healed it or the suite caught it.
// Usage: npm run test:e2e:drill
import { spawn, spawnSync } from "node:child_process";
import crypto from "node:crypto";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  applyEdits,
  assertPortFree,
  indexResults,
  isDrillFailure,
  prepareWorkdir,
  testKey,
  validateCatalogue,
  verdictFor,
} from "./drill-lib.mjs";
import { renderReport } from "./report.mjs";

const APP = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const WORK = path.join(APP, ".drill", "work");
const REPORTS = path.join(APP, "reports", "drill");
const SUMMARY = path.join(APP, "reports", "autoheal", "summary.json");
const CATALOGUE = path.join(APP, "tests", "drill", "mutations.json");
const PORT = 3101;
const DRILL_URL = `http://127.0.0.1:${PORT}`;
const SERVER_WAIT_MS = 30_000;
const IS_WIN = process.platform === "win32";
const FAILED = new Set(["failed", "timedOut", "interrupted"]);

let liveServer = null;

// A copy of the environment with every AI_* key removed (and BASE_URL unless given), so no
// child process can reach an AI provider or a server the caller happened to have configured.
function childEnv(extra = {}) {
  const env = { ...process.env };
  for (const key of Object.keys(env)) {
    if (/^AI_/i.test(key) || /^BASE_URL$/i.test(key)) delete env[key];
  }
  return { ...env, ...extra };
}

// Runs npm/npx (through a shell on Windows only, where they are .cmd files) or node.
// With logFile, stdout and stderr go there; otherwise stdout is captured and returned.
function run(cmd, args, { cwd, env, logFile } = {}) {
  return new Promise((resolve, reject) => {
    const useShell = IS_WIN && (cmd === "npm" || cmd === "npx");
    const fd = logFile ? fs.openSync(logFile, "w") : null;
    const stdio = fd !== null ? ["ignore", fd, fd] : ["ignore", "pipe", "inherit"];
    const child = useShell
      ? spawn([cmd, ...args].join(" "), { cwd, env, stdio, shell: true })
      : spawn(cmd, args, { cwd, env, stdio });
    let stdout = "";
    child.stdout?.on("data", (d) => (stdout += d));
    child.once("error", (err) => {
      if (fd !== null) fs.closeSync(fd);
      reject(err);
    });
    child.once("close", (code) => {
      if (fd !== null) fs.closeSync(fd);
      resolve({ code, stdout });
    });
  });
}

// --- the original folder must stay untouched ----------------------------------------
function hashTree(dir) {
  const hash = crypto.createHash("sha256");
  const walk = (d) => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const abs = path.join(d, entry.name);
      if (entry.isDirectory()) walk(abs);
      else {
        hash.update(path.relative(dir, abs));
        hash.update(fs.readFileSync(abs));
      }
    }
  };
  walk(dir);
  return hash.digest("hex");
}

// --- the drill's static server ------------------------------------------------------
// Ready only when the page itself is served (HTTP 200): a build that exits 0 without
// out/index.html must not let the suite run against 404s.
export function servesPage(url) {
  return new Promise((resolve) => {
    const req = http.get(url, (res) => {
      res.resume();
      resolve(res.statusCode === 200);
    });
    req.setTimeout(2000, () => req.destroy());
    req.once("error", () => resolve(false));
  });
}

async function startServer(outDir) {
  const bin = path.join(APP, "node_modules", "http-server", "bin", "http-server");
  const child = spawn(process.execPath, [bin, outDir, "-p", String(PORT), "-a", "127.0.0.1", "-s"], {
    cwd: APP,
    env: childEnv(),
    stdio: "ignore",
  });
  liveServer = child;
  let exited = false;
  child.once("exit", () => (exited = true));
  const deadline = Date.now() + SERVER_WAIT_MS;
  while (Date.now() < deadline) {
    if (exited) {
      liveServer = null;
      throw new Error(`The drill server on port ${PORT} exited before it answered`);
    }
    if (await servesPage(`${DRILL_URL}/`)) return child;
    await new Promise((r) => setTimeout(r, 250));
  }
  await stopServer(child);
  throw new Error(`The drill server on port ${PORT} did not answer within ${SERVER_WAIT_MS / 1000} s`);
}

async function stopServer(child) {
  if (!child) return;
  if (child.exitCode === null && child.signalCode === null) {
    const exited = new Promise((r) => child.once("exit", r));
    if (IS_WIN) spawnSync("taskkill", ["/pid", String(child.pid), "/T", "/F"], { stdio: "ignore" });
    else child.kill("SIGTERM");
    await Promise.race([exited, new Promise((r) => setTimeout(r, 10_000))]);
  }
  if (liveServer === child) liveServer = null;
  // Never let the next mutation's wait succeed against this server.
  const deadline = Date.now() + 10_000;
  for (;;) {
    try {
      await assertPortFree(PORT);
      return;
    } catch (err) {
      if (Date.now() > deadline) throw err;
      await new Promise((r) => setTimeout(r, 250));
    }
  }
}

function stopServerOnSignals() {
  for (const sig of ["SIGINT", "SIGTERM"]) {
    process.on(sig, () => {
      if (liveServer && IS_WIN) spawnSync("taskkill", ["/pid", String(liveServer.pid), "/T", "/F"], { stdio: "ignore" });
      else liveServer?.kill("SIGTERM");
      process.exit(130);
    });
  }
}

// --- steps ---------------------------------------------------------------------------
async function listKnownTests() {
  const { code, stdout } = await run("npx", ["playwright", "test", "--list", "--reporter=json"], {
    cwd: APP,
    env: childEnv(),
  });
  if (code !== 0) throw new Error(`playwright --list exited with ${code}`);
  const report = JSON.parse(stdout);
  const keys = [];
  const walk = (suite) => {
    for (const spec of suite.specs ?? []) {
      if (path.basename(spec.file) === "fixtures.spec.ts") continue;
      for (const t of spec.tests) keys.push(testKey({ project: t.projectName, title: spec.title }));
    }
    for (const child of suite.suites ?? []) walk(child);
  };
  for (const suite of report.suites ?? []) walk(suite);
  return keys;
}

// Applies every mutation to a scratch copy of src/ so a stale catalogue stops the drill before the baseline.
function checkEditsApply(catalogue) {
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), "drill-check-"));
  try {
    for (const m of catalogue) {
      fs.rmSync(path.join(scratch, "src"), { recursive: true, force: true });
      fs.cpSync(path.join(APP, "src"), path.join(scratch, "src"), { recursive: true });
      applyEdits(scratch, m);
    }
  } finally {
    fs.rmSync(scratch, { recursive: true, force: true });
  }
}

// Runs the suite and returns its summary.json, or null when the run produced none.
async function runSuite(env, logFile) {
  fs.rmSync(SUMMARY, { force: true });
  const { code } = await run("npx", ["playwright", "test"], { cwd: APP, env, logFile });
  if (!fs.existsSync(SUMMARY)) return { code, summary: null };
  return { code, summary: JSON.parse(fs.readFileSync(SUMMARY, "utf8")) };
}

async function runMutation(m, baseline, i, n) {
  const dir = path.join(REPORTS, m.id);
  fs.mkdirSync(dir, { recursive: true });
  const say = (msg) => console.log(`[${i}/${n}] ${m.id}: ${msg}`);
  const extraNotes = [];
  let mutated = new Map();

  prepareWorkdir(APP, WORK);
  applyEdits(WORK, m);
  say("building the mutated copy");
  const build = await run("npm", ["run", "build"], { cwd: WORK, env: childEnv(), logFile: path.join(dir, "build.log") });
  if (build.code !== 0) {
    extraNotes.push(`Build of the mutated copy failed (exit ${build.code}); see reports/drill/${m.id}/build.log`);
    say(`build failed (exit ${build.code})`);
  } else {
    let server = null;
    try {
      server = await startServer(path.join(WORK, "out"));
      say(`running the suite against ${DRILL_URL}`);
      const { summary } = await runSuite(childEnv({ BASE_URL: DRILL_URL }), path.join(dir, "test.log"));
      if (summary) {
        fs.copyFileSync(SUMMARY, path.join(dir, "summary.json"));
        mutated = indexResults(summary);
      } else {
        extraNotes.push(`The suite produced no summary.json; see reports/drill/${m.id}/test.log`);
      }
    } finally {
      await stopServer(server);
    }
  }

  const { verdict, notes } = verdictFor(m, baseline, mutated);
  say(verdict);
  return { mutation: m, verdict, notes: [...extraNotes, ...notes] };
}

async function main() {
  const srcHashBefore = hashTree(path.join(APP, "src"));
  await assertPortFree(PORT);

  const catalogue = JSON.parse(fs.readFileSync(CATALOGUE, "utf8"));
  const knownTests = await listKnownTests();
  validateCatalogue(catalogue, knownTests);
  checkEditsApply(catalogue);
  if (!catalogue.some((m) => m.trap === true)) {
    console.warn("WARNING: the catalogue has no trap entry (see the friction log for why).");
  }

  fs.rmSync(REPORTS, { recursive: true, force: true });
  fs.mkdirSync(path.join(REPORTS, "baseline"), { recursive: true });

  console.log("Baseline: running the suite on the unchanged site");
  const base = await runSuite(childEnv(), path.join(REPORTS, "baseline", "test.log"));
  if (!base.summary) throw new Error("The baseline run produced no summary.json; see reports/drill/baseline/test.log");
  fs.copyFileSync(SUMMARY, path.join(REPORTS, "baseline", "summary.json"));
  const baseTests = base.summary.tests ?? [];
  const baselinePassed = baseTests.filter((t) => t.status === "passed").length;
  const baselineFailed = baseTests.filter((t) => FAILED.has(t.status)).length;
  const baseline = indexResults(base.summary);
  const healedOnBaseline = [...baseline].filter(([, r]) => r.healedSelectors.length > 0).map(([k]) => k);
  console.log(`Baseline: ${baselinePassed} passed, ${baselineFailed} failed`);
  if (baselineFailed > 0 || healedOnBaseline.length > 0) {
    if (baselineFailed > 0) console.error(`The baseline failed ${baselineFailed} test(s); fix the suite or the site first.`);
    if (healedOnBaseline.length > 0) console.error(`The baseline healed outside fixtures.spec.ts: ${healedOnBaseline.join("; ")}`);
    process.exitCode = 1;
    return;
  }

  const results = [];
  for (const [i, m] of catalogue.entries()) results.push(await runMutation(m, baseline, i + 1, catalogue.length));
  fs.rmSync(path.join(APP, ".drill"), { recursive: true, force: true });

  const autohealVersion = JSON.parse(
    fs.readFileSync(path.join(APP, "node_modules", "autoheal-qa", "package.json"), "utf8"),
  ).version;
  const date = new Date().toISOString().slice(0, 10);
  const { json, markdown } = renderReport(results, { autohealVersion, date, baselinePassed, baselineFailed });
  fs.writeFileSync(path.join(REPORTS, "drill-report.json"), JSON.stringify(json, null, 2) + "\n");
  fs.writeFileSync(path.join(REPORTS, "drill-report.md"), markdown);
  console.log("\n" + markdown);

  if (hashTree(path.join(APP, "src")) !== srcHashBefore) {
    console.error("The original src/ changed during the drill; the drill must only edit its copy.");
    process.exitCode = 1;
  }
  if (results.some((r) => isDrillFailure(r.verdict))) process.exitCode = 1;
}

// Run only when started as a script, so the unit tests can import servesPage.
const samePath = (p, q) => {
  const norm = (x) => (IS_WIN ? fs.realpathSync(x).toLowerCase() : fs.realpathSync(x));
  return norm(p) === norm(q);
};
if (process.argv[1] && samePath(path.resolve(process.argv[1]), fileURLToPath(import.meta.url))) {
  stopServerOnSignals();
  main().catch(async (err) => {
    console.error(err instanceof Error ? err.message : err);
    await stopServer(liveServer).catch(() => {});
    process.exitCode = 1;
  });
}
