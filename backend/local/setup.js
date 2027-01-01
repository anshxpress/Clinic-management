// Provision a brand new local database. No connection is made to the previous server.
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const { randomBytes, randomUUID } = require("node:crypto");
const bcrypt = require("bcryptjs");
const {
  profile,
  configFile,
  startDatabase,
  maintenance,
} = require("./profile");
const random = (size = 32) => randomBytes(size).toString("base64url");
const save = (file, contents) =>
  fs.writeFileSync(file, contents, { flag: "wx", encoding: "utf8" });
const username = "clinic_owner";

async function install() {
  const original = fs.existsSync(configFile)
    ? fs.readFileSync(configFile, "utf8")
    : "";
  if (require("dotenv").parse(original).CLINIC_LOCAL_PROFILE)
    throw new Error("A local clinic already exists. Use npm run clinic.");
  if (process.env.DB_HOST || process.env.DB_SOCKET)
    throw new Error(
      "Unset external database overrides before setting up the local clinic.",
    );
  execFileSync("mysqld", ["--version"], { windowsHide: true });
  const resume = process.argv[2] === "--resume";
  const p = profile(
    resume ? process.argv[3] : "clinic" + randomBytes(6).toString("hex"),
  );
  const bootstrap = path.join(p.dir, "bootstrap.sql");
  const password = random(21);
  let app;
  if (resume) {
    if (!fs.existsSync(bootstrap) || fs.existsSync(p.login))
      throw new Error("No incomplete initialization found");
    app = JSON.parse(fs.readFileSync(p.secret, "utf8"));
  } else {
    fs.mkdirSync(path.dirname(p.dir), { recursive: true });
    fs.mkdirSync(p.dir);
    const sid = execFileSync("whoami.exe", ["/user", "/fo", "csv", "/nh"], {
      encoding: "utf8",
      windowsHide: true,
    }).match(/S-1-[0-9-]+/)?.[0];
    if (!sid) throw new Error("Windows account SID unavailable");
    execFileSync(
      "icacls.exe",
      [p.dir, "/inheritance:r", "/grant:r", "*" + sid + ":(OI)(CI)F"],
      { windowsHide: true },
    );
    console.log("Private clinic folder", p.dir);
    const owner = { user: "root", password: random() };
    app = {
      user: "app" + randomBytes(6).toString("hex"),
      password: random(),
      signingKey: random(48),
    };
    save(p.owner, JSON.stringify(owner));
    save(p.secret, JSON.stringify(app));
    fs.mkdirSync(path.join(p.dir, "documents"));
    // Set the maintenance password at server startup, before accepting connections.
    save(
      bootstrap,
      "ALTER USER 'root'@'localhost' IDENTIFIED BY '" + owner.password + "';\n",
    );
    execFileSync(
      "mysqld",
      [
        "--no-defaults",
        "--initialize-insecure",
        "--datadir=" + p.data,
        "--log-error=" + path.join(p.dir, "mysql.log"),
      ],
      { windowsHide: true, stdio: "ignore" },
    );
  }
  const stop = await startDatabase(p, true);
  try {
    fs.unlinkSync(bootstrap);
    const c = await maintenance(p);
    try {
      await c.query("CREATE DATABASE ?? CHARACTER SET utf8mb4", [p.name]);
      await c.query("USE ??", [p.name]);
      await c.query("CREATE USER ?@'localhost' IDENTIFIED BY ?", [
        app.user,
        app.password,
      ]);
      await c.query(
        "GRANT SELECT, INSERT, UPDATE, DELETE ON ??.* TO ?@'localhost'",
        [p.name, app.user],
      );
      // Point every connection at the new pipe before importing application modules.
      process.env.CLINIC_LOCAL_PROFILE = p.name;
      const migrate = require("../migrate");
      await migrate(c);
      await c.query(
        "INSERT INTO users (userid,username,name,password,usertype,isactive) VALUES (?,?,?,?,'admin',1)",
        [
          randomUUID(),
          username,
          "Clinic owner",
          await bcrypt.hash(password, 12),
        ],
      );
      const pool = require("../db").promise();
      try {
        const [[row]] = await pool.query(
          "SELECT DATABASE() db, CURRENT_USER() account, (SELECT COUNT(*) FROM users) users, (SELECT COUNT(*) FROM patients) patients",
        );
        if (
          row.db !== p.name ||
          row.account !== app.user + "@localhost" ||
          row.users !== 1 ||
          row.patients !== 0
        )
          throw new Error("New database verification failed");
        console.log("Fresh database verified", row);
      } finally {
        await pool.end();
      }
      save(
        p.login,
        [
          "Clinic owner · first login",
          "http://localhost:5173/login",
          "Username " + username,
          "Password " + password,
          "Change this password under Account settings and then delete this file.",
        ].join("\r\n"),
      );
    } finally {
      await c.end();
    }
  } finally {
    await stop();
  }
  if (
    (fs.existsSync(configFile) ? fs.readFileSync(configFile, "utf8") : "") !==
    original
  )
    throw new Error("Configuration changed during setup. No switch was made.");
  const tmp = configFile + "." + random(9) + ".tmp";
  save(
    tmp,
    [
      "CLINIC_LOCAL_PROFILE=" + p.name,
      "NODE_ENV=development",
      "BASE_URL=http://localhost:4000/",
      "CLINIC_ORIGINS=http://localhost:5173,http://127.0.0.1:5173",
      "EMAIL_USER=",
      "EMAIL_PASS=",
      "",
    ].join("\n"),
  );
  fs.renameSync(tmp, configFile);
  console.log("New clinic configured. Open", p.login);
}
install().catch((err) => {
  console.error("Local setup failed", err.code || err.message);
  process.exitCode = 1;
});
