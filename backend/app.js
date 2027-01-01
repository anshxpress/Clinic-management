const express = require("express");
const path = require("path");
const db = require("./db");
const admin = require("./middleware/adminAuth");
const app = express();
if (!process.env.JWT_SECRET) throw new Error("Set JWT_SECRET");
app.disable("x-powered-by");
app.use(
  require("cors")({
    origin: (
      process.env.CLINIC_ORIGINS ||
      "http://localhost:5173,http://127.0.0.1:5173"
    )
      .split(",")
      .map((s) => s.trim()),
  }),
);
app.use(
  express.json({ limit: "2mb" }),
  express.urlencoded({ extended: false }),
);
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Cache-Control", "private, no-store");
  next();
});
for (const folder of ["blogs", "team", "testimonials"]) {
  app.use(
    "/uploads/" + folder,
    (req, res, next) =>
      /\.(png|jpe?g|webp|gif)$/i.test(req.path) ? next() : res.sendStatus(404),
    express.static(path.join(__dirname, "uploads", folder), { index: false }),
  );
}
app.get("/", (req, res) => res.json({ status: "ok" }));
app.use("/users", require("./routes/users"));
app.use("/appointment", require("./routes/appointment"));
app.use(
  "/patients",
  admin.allow("reception", "doctor"),
  require("./routes/patients"),
);
app.use("/clinic", admin.staff, require("./routes/operations"));
app.use("/billing", admin.staff, require("./routes/billing"));
app.use("/settings", admin, require("./routes/settings"));
for (const [name, file, publicPost] of [
  ["blogs", "blogs"],
  ["contact", "contact", "/createcontact"],
  ["faq", "faq"],
  ["feedback", "feedbacks", "/createfeedback"],
  ["ourteam", "ourteam"],
  ["testimonials", "testimonials", "/add-inactive"],
  ["doctor", "doctor"],
  ["category", "category"],
  ["cities", "cities"],
  ["complains", "complains", "/create-complaint"],
]) {
  app.use(
    "/" + name,
    (req, res, next) => {
      if (req.method === "GET" && !["contact", "complains"].includes(name))
        return next();
      if (req.method === "POST" && publicPost === req.path.toLowerCase())
        return next();
      admin(req, res, next);
    },
    require("./routes/" + file),
  );
}
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err);
  const status =
    err.httpStatus ||
    (err.code === "ER_DUP_ENTRY"
      ? 409
      : err.type === "entity.parse.failed" || err.name === "MulterError"
        ? 400
        : 500);
  if (status === 500) console.error("Request failed", err.code || err.name);
  res.status(status).json({
    message: err.httpStatus
      ? err.message
      : status === 409
        ? "Record already exists"
        : status === 400
          ? "Invalid request"
          : "Unable to complete this operation",
  });
});
module.exports = app;
if (require.main === module) {
  require("./local/server")
    .start(app, db, process.argv.includes("--site"))
    .catch((err) => {
      if (err.code === "EADDRINUSE") {
        console.error(
          `Clinic port ${err.port} is already in use. Stop the other server with Ctrl+C before restarting.`,
        );
        if (process.env.CLINIC_LOCAL_PROFILE)
          console.error(
            "Use npm run clinic on its own, or npm start with the separate Vite dev server. In nodemon, type rs to retry.",
          );
      } else console.error("Unable to start clinic", err.code || err.name);
      process.exitCode = 1;
    });
}
