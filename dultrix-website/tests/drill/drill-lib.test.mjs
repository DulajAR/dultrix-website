import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import net from "node:net";
import os from "node:os";
import path from "node:path";
import {
  validateCatalogue,
  applyEdits,
  prepareWorkdir,
  testKey,
  indexResults,
  verdictFor,
  isDrillFailure,
  assertPortFree,
} from "./drill-lib.mjs";

function rec(project, name, status = "passed", healed = [], spec = "x.spec.ts") {
  return {
    title: ` > ${project} > ${spec} > ${name}`,
    project,
    status,
    retry: 0,
    healingEvents: healed.map((s) => ({ primarySelector: s, recoveredSelector: "r", strategy: "s", confidence: 0.9 })),
  };
}
const summaryOf = (records) => ({ healing: { totalEvents: 0 }, tests: records });
const idx = (records) => indexResults(summaryOf(records));

const A = "desktop > a";
const B = "desktop > b";
const mut = (over = {}) => ({
  id: "m1", description: "d", edits: [{ file: "f", find: "x", replace: "y" }],
  expected: "heal", tests: [A], selector: "#old", ...over,
});
const base = () => idx([rec("desktop", "a"), rec("desktop", "b")]);

function tmp() {
  return fs.mkdtempSync(path.join(os.tmpdir(), "drill-test-"));
}
function rm(d) {
  fs.rmSync(d, { recursive: true, force: true });
}

test("testKey uses project and last title segment", () => {
  assert.equal(
    testKey({ project: "mobile", title: " > mobile > faq.spec.ts > a question opens its answer" }),
    "mobile > a question opens its answer",
  );
});

test("indexResults keys results and collects healed selectors", () => {
  const m = idx([rec("desktop", "a", "passed", ["#old"])]);
  assert.deepEqual(m.get(A), { status: "passed", healedSelectors: ["#old"] });
});

test("indexResults drops fixtures.spec.ts records", () => {
  const m = idx([rec("desktop", "a"), rec("desktop", "f", "passed", ["#z"], "fixtures.spec.ts")]);
  assert.deepEqual([...m.keys()], [A]);
});

test("verdict: healed", () => {
  const mutated = idx([rec("desktop", "a", "passed", ["#old"]), rec("desktop", "b")]);
  assert.equal(verdictFor(mut(), base(), mutated).verdict, "healed");
});

test("verdict: not healed names the failed test", () => {
  const mutated = idx([rec("desktop", "a", "failed"), rec("desktop", "b")]);
  const r = verdictFor(mut(), base(), mutated);
  assert.equal(r.verdict, "not healed");
  assert.ok(r.notes.join(" ").includes(A));
});

test("verdict: mutation missed", () => {
  const mutated = idx([rec("desktop", "a"), rec("desktop", "b")]);
  assert.equal(verdictFor(mut(), base(), mutated).verdict, "mutation missed");
});

test("verdict: caught", () => {
  const mutated = idx([rec("desktop", "a", "failed"), rec("desktop", "b")]);
  assert.equal(verdictFor(mut({ expected: "fail", selector: undefined }), base(), mutated).verdict, "caught");
});

test("verdict: caught after wrong heal", () => {
  const mutated = idx([rec("desktop", "a", "failed", ["#old"]), rec("desktop", "b")]);
  const r = verdictFor(mut({ expected: "fail", trap: true, selector: undefined }), base(), mutated);
  assert.equal(r.verdict, "caught after wrong heal");
});

test("verdict: trap not triggered", () => {
  const mutated = idx([rec("desktop", "a", "failed"), rec("desktop", "b")]);
  const r = verdictFor(mut({ expected: "fail", trap: true, selector: undefined }), base(), mutated);
  assert.equal(r.verdict, "trap not triggered");
});

test("verdict: FALSE PASS when every listed test passed", () => {
  const mutated = idx([rec("desktop", "a"), rec("desktop", "b")]);
  assert.equal(verdictFor(mut({ expected: "fail", selector: undefined }), base(), mutated).verdict, "FALSE PASS");
});

test("verdict: FALSE PASS wins over an unlisted change and names it", () => {
  const mutated = idx([rec("desktop", "a"), rec("desktop", "b", "failed")]);
  const r = verdictFor(mut({ expected: "fail", selector: undefined }), base(), mutated);
  assert.equal(r.verdict, "FALSE PASS");
  assert.ok(r.notes.join(" ").includes(B));
});

test("verdict: undeclared effect when an unlisted test changed status", () => {
  const mutated = idx([rec("desktop", "a", "passed", ["#old"]), rec("desktop", "b", "failed")]);
  const r = verdictFor(mut(), base(), mutated);
  assert.equal(r.verdict, "undeclared effect");
  assert.ok(r.notes.join(" ").includes(B));
});

test("verdict: undeclared effect when an unlisted test healed while passing", () => {
  const mutated = idx([rec("desktop", "a", "passed", ["#old"]), rec("desktop", "b", "passed", ["#q"])]);
  assert.equal(verdictFor(mut(), base(), mutated).verdict, "undeclared effect");
});

test("verdict: a test skipped in both runs is not an undeclared effect", () => {
  const b = idx([rec("desktop", "a"), rec("desktop", "b", "skipped")]);
  const m = idx([rec("desktop", "a", "passed", ["#old"]), rec("desktop", "b", "skipped")]);
  assert.equal(verdictFor(mut(), b, m).verdict, "healed");
});

test("isDrillFailure", () => {
  for (const v of ["FALSE PASS", "mutation missed", "trap not triggered", "undeclared effect"]) {
    assert.equal(isDrillFailure(v), true, v);
  }
  for (const v of ["healed", "not healed", "caught", "caught after wrong heal"]) {
    assert.equal(isDrillFailure(v), false, v);
  }
});

test("applyEdits applies edits when each find occurs once", () => {
  const d = tmp();
  try {
    fs.writeFileSync(path.join(d, "f.txt"), "hello world");
    applyEdits(d, mut({ edits: [{ file: "f.txt", find: "world", replace: "there" }] }));
    assert.equal(fs.readFileSync(path.join(d, "f.txt"), "utf8"), "hello there");
  } finally { rm(d); }
});

test("applyEdits with missing find throws and changes nothing", () => {
  const d = tmp();
  try {
    fs.writeFileSync(path.join(d, "a.txt"), "alpha");
    fs.writeFileSync(path.join(d, "b.txt"), "beta");
    const m = mut({ edits: [
      { file: "a.txt", find: "alpha", replace: "ALPHA" },
      { file: "b.txt", find: "nope", replace: "x" },
    ] });
    assert.throws(() => applyEdits(d, m), /Mutation m1: "nope" occurs 0 times in b\.txt/);
    assert.equal(fs.readFileSync(path.join(d, "a.txt"), "utf8"), "alpha");
    assert.equal(fs.readFileSync(path.join(d, "b.txt"), "utf8"), "beta");
  } finally { rm(d); }
});

test("applyEdits with duplicated find throws and changes nothing", () => {
  const d = tmp();
  try {
    fs.writeFileSync(path.join(d, "a.txt"), "alpha");
    fs.writeFileSync(path.join(d, "b.txt"), "dup dup");
    const m = mut({ edits: [
      { file: "a.txt", find: "alpha", replace: "ALPHA" },
      { file: "b.txt", find: "dup", replace: "x" },
    ] });
    assert.throws(() => applyEdits(d, m), /occurs 2 times/);
    assert.equal(fs.readFileSync(path.join(d, "a.txt"), "utf8"), "alpha");
    assert.equal(fs.readFileSync(path.join(d, "b.txt"), "utf8"), "dup dup");
  } finally { rm(d); }
});

test("applyEdits applies several edits to the same file cumulatively", () => {
  const d = tmp();
  try {
    fs.writeFileSync(path.join(d, "a.txt"), "one two");
    applyEdits(d, mut({ edits: [
      { file: "a.txt", find: "one", replace: "1" },
      { file: "a.txt", find: "two", replace: "2" },
    ] }));
    assert.equal(fs.readFileSync(path.join(d, "a.txt"), "utf8"), "1 2");
  } finally { rm(d); }
});

test("prepareWorkdir removes stale files and skips excluded dirs", () => {
  const root = tmp();
  try {
    const app = path.join(root, "app");
    const work = path.join(root, "work");
    fs.mkdirSync(path.join(app, "node_modules"), { recursive: true });
    fs.mkdirSync(path.join(app, "src"), { recursive: true });
    fs.writeFileSync(path.join(app, "node_modules", "x.js"), "x");
    fs.writeFileSync(path.join(app, "src", "a.ts"), "a");
    fs.mkdirSync(work);
    fs.writeFileSync(path.join(work, "stale.txt"), "old");
    prepareWorkdir(app, work);
    assert.equal(fs.existsSync(path.join(work, "stale.txt")), false);
    assert.equal(fs.existsSync(path.join(work, "node_modules")), false);
    assert.equal(fs.readFileSync(path.join(work, "src", "a.ts"), "utf8"), "a");
  } finally { rm(root); }
});

const knownTests = [A, B];
const heal = (i, extra = {}) => ({ id: `h${i}`, description: "d", edits: [{ file: "f", find: "a", replace: "b" }], expected: "heal", selector: "#s", tests: [A], ...extra });
const fail = (i, extra = {}) => ({ id: `f${i}`, description: "d", edits: [{ file: "f", find: "a", replace: "b" }], expected: "fail", tests: [A], ...extra });
const goodCat = () => [1, 2, 3, 4, 5, 6].map((i) => heal(i)).concat([1, 2, 3].map((i) => fail(i)));

test("validateCatalogue accepts a good catalogue with zero traps", () => {
  assert.equal(validateCatalogue(goodCat(), knownTests).length, 9);
});

test("validateCatalogue rejects unknown test key", () => {
  const c = goodCat(); c[0].tests = ["desktop > nope"];
  assert.throws(() => validateCatalogue(c, knownTests), /h1.*tests.*desktop > nope/s);
});

test("validateCatalogue rejects heal without selector", () => {
  const c = goodCat(); delete c[0].selector;
  assert.throws(() => validateCatalogue(c, knownTests), /h1.*selector/s);
});

test("validateCatalogue rejects trap on heal entry", () => {
  const c = goodCat(); c[0].trap = true;
  assert.throws(() => validateCatalogue(c, knownTests), /h1.*trap/s);
});

test("validateCatalogue rejects duplicate ids, empty edits, bad expected", () => {
  let c = goodCat(); c[1].id = "h1";
  assert.throws(() => validateCatalogue(c, knownTests), /h1.*duplicate/i);
  c = goodCat(); c[0].edits = [];
  assert.throws(() => validateCatalogue(c, knownTests), /h1.*edits/s);
  c = goodCat(); c[0].expected = "maybe";
  assert.throws(() => validateCatalogue(c, knownTests), /h1.*expected/s);
});

test("validateCatalogue enforces minimum heal and fail counts", () => {
  assert.throws(() => validateCatalogue(goodCat().slice(1), knownTests), /at least 6 heal/);
  assert.throws(() => validateCatalogue(goodCat().slice(0, 8), knownTests), /at least 3 fail/);
  assert.throws(() => validateCatalogue("nope", knownTests), /array/);
});

test("assertPortFree rejects while port is in use and resolves after close", async () => {
  const srv = net.createServer();
  await new Promise((r) => srv.listen(0, r));
  const { port } = srv.address();
  await assert.rejects(
    assertPortFree(port),
    new RegExp(`Port ${port} is already in use; stop whatever is listening there and run the drill again`),
  );
  await new Promise((r) => srv.close(r));
  await assertPortFree(port);
});

// ---- fix round 1 ----
const failMut = (over = {}) => mut({ expected: "fail", selector: undefined, ...over });

test("verdict: skipped listed test (mutated) is a catalogue error, fail and heal entries", () => {
  const b = idx([rec("desktop", "a"), rec("desktop", "b")]);
  const m = idx([rec("desktop", "a", "skipped"), rec("desktop", "b")]);
  for (const x of [failMut(), mut()]) {
    const r = verdictFor(x, b, m);
    assert.equal(r.verdict, "catalogue error");
    assert.ok(r.notes.join(" ").includes(A));
  }
});

test("verdict: listed test skipped in both runs is a catalogue error", () => {
  const b = idx([rec("desktop", "a", "skipped")]);
  const m = idx([rec("desktop", "a", "skipped")]);
  assert.equal(verdictFor(failMut(), b, m).verdict, "catalogue error");
});

test("verdict: listed test skipped or missing in baseline is a catalogue error", () => {
  const m = idx([rec("desktop", "a", "failed")]);
  assert.equal(verdictFor(failMut(), idx([rec("desktop", "a", "skipped")]), m).verdict, "catalogue error");
  assert.equal(verdictFor(failMut(), idx([rec("desktop", "b")]), m).verdict, "catalogue error");
});

test("verdict: listed test missing from mutated results is a catalogue error", () => {
  const m = idx([rec("desktop", "b")]);
  const r = verdictFor(failMut(), base(), m);
  assert.equal(r.verdict, "catalogue error");
  assert.ok(r.notes.join(" ").includes(A));
});

test("verdict: catalogue error beats FALSE PASS", () => {
  const m = idx([rec("desktop", "a"), rec("desktop", "b")]);
  const r = verdictFor(failMut({ tests: [A, "desktop > ghost"] }), base(), m);
  assert.equal(r.verdict, "catalogue error");
});

test("verdict: timedOut and interrupted count as failed", () => {
  for (const status of ["timedOut", "interrupted"]) {
    const m = idx([rec("desktop", "a", status), rec("desktop", "b")]);
    assert.equal(verdictFor(failMut(), base(), m).verdict, "caught", status);
    assert.equal(verdictFor(mut(), base(), m).verdict, "not healed", status);
  }
});

test("isDrillFailure: catalogue error is a failure", () => {
  assert.equal(isDrillFailure("catalogue error"), true);
});

test("trap not triggered note describes the real reason", () => {
  const m = idx([rec("desktop", "a", "failed"), rec("desktop", "b")]);
  const r = verdictFor(failMut({ trap: true }), base(), m);
  assert.match(r.notes.join(" "), /nothing healed/i);
});

test("indexResults throws on duplicate test keys", () => {
  assert.throws(
    () => idx([rec("desktop", "a", "passed", [], "one.spec.ts"), rec("desktop", "a", "passed", [], "two.spec.ts")]),
    /Duplicate test key: desktop > a/,
  );
});

test("validateCatalogue rejects malformed edits, empty tests, non-string selector", () => {
  let c = goodCat(); c[0].edits = [{ file: 1, find: "a", replace: "b" }];
  assert.throws(() => validateCatalogue(c, knownTests), /h1.*edits/s);
  c = goodCat(); c[0].edits = [{ file: "f", find: 2, replace: "b" }];
  assert.throws(() => validateCatalogue(c, knownTests), /h1.*edits/s);
  c = goodCat(); c[0].edits = [{ file: "f", find: "", replace: "b" }];
  assert.throws(() => validateCatalogue(c, knownTests), /h1.*edits/s);
  c = goodCat(); c[0].edits = [{ file: "f", find: "a", replace: 3 }];
  assert.throws(() => validateCatalogue(c, knownTests), /h1.*edits/s);
  c = goodCat(); c[0].tests = [];
  assert.throws(() => validateCatalogue(c, knownTests), /h1.*tests/s);
  c = goodCat(); c[0].selector = 5;
  assert.throws(() => validateCatalogue(c, knownTests), /h1.*selector/s);
});

test("prepareWorkdir works when workDir is inside appDir/.drill and does not copy .drill", () => {
  const root = tmp();
  try {
    const app = path.join(root, "app");
    fs.mkdirSync(path.join(app, "src"), { recursive: true });
    fs.mkdirSync(path.join(app, ".drill"), { recursive: true });
    fs.writeFileSync(path.join(app, "src", "a.ts"), "a");
    fs.writeFileSync(path.join(app, ".drill", "old.txt"), "o");
    fs.writeFileSync(path.join(app, "top.txt"), "t");
    const work = path.join(app, ".drill", "work");
    prepareWorkdir(app, work);
    assert.equal(fs.readFileSync(path.join(work, "src", "a.ts"), "utf8"), "a");
    assert.equal(fs.readFileSync(path.join(work, "top.txt"), "utf8"), "t");
    assert.equal(fs.existsSync(path.join(work, ".drill")), false);
    prepareWorkdir(app, work); // rerun over a stale workdir
    assert.equal(fs.existsSync(path.join(work, ".drill")), false);
  } finally { rm(root); }
});

test("assertPortFree rejects while a server listens on 127.0.0.1 only", async () => {
  const srv = net.createServer();
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  const { port } = srv.address();
  await assert.rejects(assertPortFree(port), /already in use/);
  await new Promise((r) => srv.close(r));
  await assertPortFree(port);
});
