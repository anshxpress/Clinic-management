// Launched only by test/sandbox.js --demo. No configured clinic DB or mail transport is used.
const path = require("node:path"),
  fs = require("node:fs"),
  express = require("express");
if (!process.env.DB_SOCKET || process.env.DB_NAME !== "clinic_test")
  throw Error("Start via npm run demo");
async function start() {
  const dist = path.resolve(__dirname, "../../frontend/dist");
  if (!fs.existsSync(path.join(dist, "index.html")))
    throw Error("Build the frontend first");
  const migrate = require("../migrate");
  await migrate();
  const db = require("../db").promise();
  await db.query(
    "INSERT INTO clinic_catalog(kind,name,unit,price,cost,active) VALUES ('consultation','Standard visit','visit',500,0,1),('test','Example test','test',150,0,1),('medicine','Example medicine','tablet',10,0,1)",
  );
  const site = express();
  site.use(express.static(dist));
  site.get("*", (_, res) => res.sendFile(path.join(dist, "index.html")));
  process.env.CLINIC_ORIGINS = "http://localhost:5173";
  const api = require("../app");
  const listen = (app, port) =>
    new Promise((resolve, reject) => {
      const server = app.listen(port, "localhost", () => resolve(server));
      server.once("error", reject);
    });
  const backend = await listen(api, 4000);
  const frontend = await listen(site, 5173);
  console.log(
    "Temporary demo only. Use synthetic data. http://localhost:5173/login",
  );
  console.log(
    "Username admin · session password",
    process.env.INIT_ADMIN_PASSWORD,
  );
  console.log(
    "Press Enter to end the demo and discard the temporary database.",
  );
  process.stdin.once("data", async () => {
    backend.close();
    frontend.close();
    await db.end();
    process.stdin.pause();
  });
}
start().catch((e) => {
  console.error(e.code || e.message);
  process.exit(1);
});
