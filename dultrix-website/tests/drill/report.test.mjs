import { test } from "node:test";
import assert from "node:assert/strict";
import { renderReport } from "./report.mjs";

const meta = { autohealVersion: "1.0.0", date: "2026-12-05", baselinePassed: 27, baselineFailed: 0 };

const mut = (id, expected, over = {}) => ({
  id,
  description: `${id} description`,
  edits: [{ file: "src/x.tsx", find: "a", replace: "b" }],
  expected,
  tests: ["desktop > t"],
  ...(expected === "heal" ? { selector: `#${id}` } : {}),
  ...over,
});
const row = (mutation, verdict, notes = []) => ({ mutation, verdict, notes });

const sample = () => [
  row(mut("h1", "heal"), "healed"),
  row(mut("h2", "heal"), "not healed", ["Failed: desktop > t (failed)"]),
  row(mut("h3", "heal"), "mutation missed", ["No listed test healed #h3"]),
  row(mut("f1", "fail"), "caught", ["Failed as expected: desktop > t"]),
  row(mut("f2", "fail"), "FALSE PASS", ["Every listed test passed: desktop > t"]),
  row(mut("t1", "fail", { trap: true }), "caught after wrong heal", ["Healed then failed: desktop > t (#x)"]),
  row(mut("f3", "fail"), "catalogue error", ["Listed test missing from the mutated run: desktop > t"]),
];

const lines = (md) => md.split("\n").filter((l) => l.trim() !== "");
const tableIds = (md) =>
  lines(md)
    .filter((l) => l.startsWith("| `"))
    .map((l) => l.match(/^\| `([^`]+)`/)[1]);

test("the first line after the title says the results come from simulated UI changes", () => {
  const { markdown } = renderReport(sample(), meta);
  const [title, header] = lines(markdown);
  assert.match(title, /^# /);
  assert.match(header, /simulated UI changes/);
  assert.match(header, /AutoHeal-QA 1\.0\.0/);
  assert.match(header, /2026-12-05/);
  assert.match(header, /27 passed, 0 failed/);
});

test("FALSE PASS rows are listed before every other row", () => {
  const results = sample();
  results.push(row(mut("f4", "fail"), "FALSE PASS", ["Every listed test passed: desktop > t"]));
  const ids = tableIds(renderReport(results, meta).markdown);
  assert.deepEqual(ids.slice(0, 2), ["f2", "f4"]);
  assert.equal(ids.length, results.length);
});

test("other drill failures come after FALSE PASS and before the rest, in catalogue order", () => {
  const ids = tableIds(renderReport(sample(), meta).markdown);
  assert.deepEqual(ids, ["f2", "h3", "f3", "h1", "h2", "f1", "t1"]);
});

test("the totals line counts healed heal changes and caught fail changes, including caught after wrong heal", () => {
  const { markdown, json } = renderReport(sample(), meta);
  assert.ok(
    lines(markdown).includes("Healed 1 of 3 heal changes. Caught 2 of 4 fail changes."),
    markdown,
  );
  assert.deepEqual(json.totals, { healed: 1, healChanges: 3, caught: 2, failChanges: 4 });
});

test("the JSON carries the AutoHeal-QA version, the date, the baseline and every result", () => {
  const { json } = renderReport(sample(), meta);
  assert.equal(json.autohealVersion, "1.0.0");
  assert.equal(json.date, "2026-12-05");
  assert.deepEqual(json.baseline, { passed: 27, failed: 0 });
  assert.equal(json.results.length, 7);
  assert.deepEqual(json.results[0], {
    id: "f2",
    description: "f2 description",
    expected: "fail",
    trap: false,
    verdict: "FALSE PASS",
    drillFailure: true,
    notes: ["Every listed test passed: desktop > t"],
  });
  assert.equal(json.drillFailed, true);
});

test("a clean run is not a drill failure, and a not healed result alone does not fail the drill", () => {
  const { json } = renderReport(
    [row(mut("h1", "heal"), "healed"), row(mut("h2", "heal"), "not healed"), row(mut("f1", "fail"), "caught")],
    meta,
  );
  assert.equal(json.drillFailed, false);
});

test("a catalogue without a trap says so; one with a trap does not", () => {
  const noTrap = renderReport([row(mut("h1", "heal"), "healed"), row(mut("f1", "fail"), "caught")], meta);
  assert.ok(lines(noTrap.markdown).includes("No trap in this catalogue (see friction log)."));
  assert.equal(noTrap.json.hasTrap, false);
  const withTrap = renderReport(sample(), meta);
  assert.ok(!withTrap.markdown.includes("No trap in this catalogue"));
  assert.equal(withTrap.json.hasTrap, true);
});

test("table cells escape pipes and keep each note on its own line", () => {
  const { markdown } = renderReport(
    [row(mut("f1", "fail", { description: "a | b" }), "caught", ["one | two", "three"])],
    meta,
  );
  const tableRow = lines(markdown).find((l) => l.startsWith("| `f1`"));
  assert.ok(tableRow.includes("a \\| b"), tableRow);
  assert.ok(tableRow.includes("one \\| two<br>three"), tableRow);
  assert.ok(tableRow.includes("fail (trap)") === false);
});

test("the expected column marks trap entries", () => {
  const { markdown } = renderReport(sample(), meta);
  const tableRow = lines(markdown).find((l) => l.startsWith("| `t1`"));
  assert.ok(tableRow.includes("| fail (trap) |"), tableRow);
});
