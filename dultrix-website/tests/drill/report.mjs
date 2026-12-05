// Turns the drill's per-mutation verdicts into reports/drill/drill-report.{json,md}.
import { isDrillFailure } from "./drill-lib.mjs";

const CAUGHT = new Set(["caught", "caught after wrong heal"]);

// FALSE PASS first, then every other drill failure, then the rest. Catalogue order within each group.
function rank(verdict) {
  if (verdict === "FALSE PASS") return 0;
  if (isDrillFailure(verdict)) return 1;
  return 2;
}

const cell = (text) => String(text).replace(/\r?\n/g, " ").replace(/\|/g, "\\|");

/**
 * @param {{ mutation: object, verdict: string, notes: string[] }[]} results
 * @param {{ autohealVersion: string, date: string, baselinePassed: number, baselineFailed: number }} meta
 * @returns {{ json: object, markdown: string }}
 */
export function renderReport(results, meta) {
  const ordered = results
    .map((r, i) => ({ ...r, i }))
    .sort((a, b) => rank(a.verdict) - rank(b.verdict) || a.i - b.i);

  const heals = results.filter((r) => r.mutation.expected === "heal");
  const fails = results.filter((r) => r.mutation.expected === "fail");
  const totals = {
    healed: heals.filter((r) => r.verdict === "healed").length,
    healChanges: heals.length,
    caught: fails.filter((r) => CAUGHT.has(r.verdict)).length,
    failChanges: fails.length,
  };
  const hasTrap = results.some((r) => r.mutation.trap === true);
  const drillFailed = results.some((r) => isDrillFailure(r.verdict));

  const json = {
    autohealVersion: meta.autohealVersion,
    date: meta.date,
    baseline: { passed: meta.baselinePassed, failed: meta.baselineFailed },
    totals,
    hasTrap,
    drillFailed,
    results: ordered.map(({ mutation, verdict, notes }) => ({
      id: mutation.id,
      description: mutation.description,
      expected: mutation.expected,
      trap: mutation.trap === true,
      verdict,
      drillFailure: isDrillFailure(verdict),
      notes: [...notes],
    })),
  };

  const totalsLine =
    `Healed ${totals.healed} of ${totals.healChanges} heal changes. ` +
    `Caught ${totals.caught} of ${totals.failChanges} fail changes.`;
  const md = [
    "# AutoHeal-QA UI change drill",
    "",
    `Results from simulated UI changes, each built and served from a temporary copy of the site (not real releases). ` +
      `AutoHeal-QA ${meta.autohealVersion}, ${meta.date}. ` +
      `Baseline on the unchanged site: ${meta.baselinePassed} passed, ${meta.baselineFailed} failed.`,
    "",
    totalsLine,
    "",
  ];
  if (!hasTrap) md.push("No trap in this catalogue (see friction log).", "");
  if (drillFailed) md.push("**The drill failed:** the failing rows are listed first.", "");
  md.push("| Mutation | Expected | Verdict | Description | Notes |", "| --- | --- | --- | --- | --- |");
  for (const r of json.results) {
    const expected = r.trap ? "fail (trap)" : r.expected;
    const verdict = r.drillFailure ? `**${r.verdict}**` : r.verdict;
    const notes = r.notes.map(cell).join("<br>");
    md.push(`| \`${r.id}\` | ${expected} | ${verdict} | ${cell(r.description)} | ${notes} |`);
  }
  md.push("");

  return { json, markdown: md.join("\n") };
}
