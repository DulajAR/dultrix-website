import { test } from "node:test";
import assert from "node:assert/strict";
import http from "node:http";
import { servesPage } from "./run-drill.mjs";

async function serverWith(status) {
  const srv = http.createServer((req, res) => {
    res.statusCode = status;
    res.end("x");
  });
  await new Promise((r) => srv.listen(0, "127.0.0.1", r));
  return { srv, url: `http://127.0.0.1:${srv.address().port}/` };
}

for (const [status, ready] of [[200, true], [404, false], [301, false], [500, false]]) {
  test(`servesPage is ${ready} for HTTP ${status}`, async () => {
    const { srv, url } = await serverWith(status);
    try {
      assert.equal(await servesPage(url), ready);
    } finally {
      await new Promise((r) => srv.close(r));
    }
  });
}

test("servesPage is false when nothing listens", async () => {
  const { srv, url } = await serverWith(200);
  await new Promise((r) => srv.close(r));
  assert.equal(await servesPage(url), false);
});
