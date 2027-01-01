const express = require("express");
const path = require("node:path");
const fs = require("node:fs");

// Production serves the UI and the API from the same HTTPS origin.
module.exports = function createSite(api, db, dist) {
  const index = path.join(dist, "index.html");
  fs.accessSync(index);
  const site = express();
  site.disable("x-powered-by");
  site.use((req, res, next) => {
    res.set({
      "X-Content-Type-Options": "nosniff",
      "Referrer-Policy": "no-referrer",
      "X-Robots-Tag": "noindex, nofollow",
      "Content-Security-Policy":
        "script-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self'; object-src 'none'",
    });
    next();
  });
  site.get("/healthz", async (req, res) => {
    try {
      await db.promise().query("SELECT 1 FROM clinic_accounts LIMIT 1");
      res.sendStatus(200);
    } catch {
      res.sendStatus(503);
    }
  });
  site.use("/api", api, (req, res) =>
    res.status(404).json({ message: "Unknown API route" }),
  );
  site.use(express.static(dist, { index: false, redirect: false }));
  site.get("*", (req, res) => {
    res.set("Cache-Control", "no-cache");
    res.sendFile(index);
  });
  return site;
};
