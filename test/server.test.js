const assert = require("node:assert/strict");
const { test } = require("node:test");
const { createServer } = require("../server");

test("serves the home page, health check, and not-found response", async (t) => {
  const server = createServer();
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  t.after(
    () =>
      new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()));
      }),
  );

  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  const home = await fetch(baseUrl);
  assert.equal(home.status, 200);
  assert.deepEqual(await home.json(), {
    message: "Hello from Docker and GitHub Actions!",
  });

  const health = await fetch(`${baseUrl}/health`);
  assert.equal(health.status, 200);
  assert.deepEqual(await health.json(), { status: "ok" });

  const missing = await fetch(`${baseUrl}/missing`);
  assert.equal(missing.status, 404);
  assert.deepEqual(await missing.json(), { error: "Not found" });
});
