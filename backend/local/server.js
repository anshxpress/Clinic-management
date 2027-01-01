const path = require("node:path");
const fs = require("node:fs");
const express = require("express");
const { loadConfig, startDatabase } = require("./profile");

async function start(app, db, withSite) {
  const profile = loadConfig();
  if (withSite && !profile)
    throw Object.assign(new Error(), { code: "LOCAL_PROFILE_REQUIRED" });
  const servers = [];
  const stopDB = await startDatabase(profile);
  const listen = (handler, port, host) =>
    new Promise((resolve, reject) => {
      const server = handler.listen(port, host, () => {
        servers.push(server);
        resolve();
      });
      server.once("error", reject);
    });
  let stopping = false;
  async function close() {
    if (stopping) return;
    stopping = true;
    await Promise.all(
      servers.map((server) => new Promise((resolve) => server.close(resolve))),
    );
    await db.promise().end();
    await stopDB();
  }
  try {
    await db.promise().query("SELECT 1 FROM clinic_accounts LIMIT 1");
    await listen(
      app,
      Number(process.env.PORT || 4000),
      profile ? "localhost" : undefined,
    );
    if (withSite) {
      const dist = path.resolve(__dirname, "../../frontend/dist");
      fs.accessSync(path.join(dist, "index.html"));
      const site = express();
      // Keep the local sign-in form and API requests on this computer even
      // if a build was accidentally made with a different API base URL.
      site.use((req, res, next) => {
        res.setHeader(
          "Content-Security-Policy",
          "connect-src 'self' http://localhost:4000; form-action 'self'; frame-ancestors 'none'; base-uri 'self'",
        );
        next();
      });
      site.use(express.static(dist));
      site.get("*", (_, res) => res.sendFile(path.join(dist, "index.html")));
      await listen(site, 5173, "localhost");
      console.log("Clinic login available at http://localhost:5173/login");
    } else console.log("Clinic API ready");
    for (const signal of ["SIGINT", "SIGTERM"])
      process.once(signal, () =>
        close().catch((err) => {
          console.error("Clinic shutdown failed", err.code || err.name);
          process.exitCode = 1;
        }),
      );
    return close;
  } catch (err) {
    await close();
    throw err;
  }
}
module.exports = { start };
