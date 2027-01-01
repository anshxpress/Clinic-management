const path = require("node:path");
const fs = require("node:fs");
const { spawn } = require("node:child_process");
const { setTimeout: delay } = require("node:timers/promises");
const mysql = require("mysql2/promise");
const configFile = path.join(__dirname, "..", ".env");
let current;

function directory(name) {
  if (process.platform !== "win32" || !/^clinic[a-f0-9]{12}$/.test(name))
    throw new Error("Invalid local clinic profile");
  return path.join(process.env.LOCALAPPDATA, "ClinicManagement", name);
}

function profile(name) {
  const dir = directory(name);
  return {
    dir,
    name,
    socketPath: "\\\\.\\pipe\\" + name,
    data: path.join(dir, "data"),
    login: path.join(dir, "First-login.txt"),
    secret: path.join(dir, "app.json"),
    owner: path.join(dir, "maintenance.json"),
  };
}

function loadConfig() {
  if (current) return current;
  // The test harness and demo must never load a persistent profile.
  if (process.env.DB_SOCKET && process.env.DB_NAME === "clinic_test") return;
  require("dotenv").config({ path: configFile });
  if (!process.env.CLINIC_LOCAL_PROFILE) return;
  const p = profile(process.env.CLINIC_LOCAL_PROFILE);
  const secrets = JSON.parse(fs.readFileSync(p.secret, "utf8"));
  Object.assign(process.env, {
    DB_HOST: "localhost",
    DB_PORT: "3306",
    DB_TLS: "false",
    DB_SOCKET: p.socketPath,
    DB_NAME: p.name,
    DB_USER: secrets.user,
    DB_PASSWORD: secrets.password,
    JWT_SECRET: secrets.signingKey,
    CLINIC_DOCUMENTS: path.join(p.dir, "documents"),
    PORT: "4000",
    EMAIL_USER: "",
    EMAIL_PASS: "",
    // Vite uses 5174 if the bundled site was still listening when dev started.
    CLINIC_ORIGINS: "http://localhost:5173,http://127.0.0.1:5173,http://localhost:5174",
    INIT_ADMIN_EMAIL: "",
    INIT_ADMIN_PASSWORD: "",
    INIT_DOCTOR_NAME: "",
  });
  current = p;
  return p;
}

function maintenance(p) {
  const { password } = JSON.parse(fs.readFileSync(p.owner, "utf8"));
  return connect(p, { user: "root", password });
}

// MySQL treats Windows named pipes differently from Unix sockets. Use a
// stream so mysql2 performs the full caching_sha2_password exchange.
function transport(socketPath) {
  if (!socketPath) return {};
  if (process.platform !== "win32") return { socketPath };
  return { stream: () => require("node:net").createConnection(socketPath) };
}

async function connect(p, credentials) {
  return mysql.createConnection({
    ...transport(p.socketPath),
    ...credentials,
    connectTimeout: 2500,
  });
}

// Never start a second server on the same files or shut down an existing instance.
async function startDatabase(p, bootstrap = false) {
  if (!p) return async () => {};
  const credentials = JSON.parse(
    fs.readFileSync(bootstrap ? p.owner : p.secret, "utf8"),
  );
  const probe = async () => {
    const c = await connect(p, {
      user: credentials.user,
      password: credentials.password,
    });
    await c.end();
  };
  if (!bootstrap) {
    try {
      await probe();
      return async () => {};
    } catch (err) {
      if (!["ENOENT", "ECONNREFUSED"].includes(err.code)) throw err;
    }
  }
  const args = [
    "--no-defaults",
    "--datadir=" + p.data,
    "--mysqlx=OFF",
    "--skip-networking",
    "--enable-named-pipe",
    "--socket=" + p.name,
    "--log-error=" + path.join(p.dir, "mysql.log"),
  ];
  if (bootstrap) args.push("--init-file=" + path.join(p.dir, "bootstrap.sql"));
  const child = spawn("mysqld", args, { windowsHide: true, stdio: "ignore" });
  const done = new Promise((resolve) => {
    child.once("exit", resolve);
    child.once("error", resolve);
  });
  let failed;
  child.once("error", (err) => {
    failed = err;
  });
  for (let attempt = 0; attempt < 120; attempt++) {
    if (failed) throw failed;
    if (child.exitCode !== null)
      throw new Error("MySQL failed to start. Check the profile mysql.log");
    try {
      await probe();
      break;
    } catch (err) {
      if (attempt === 119) {
        child.kill();
        throw err;
      }
      await delay(250);
    }
  }
  return async () => {
    if (child.exitCode !== null) return;
    const c = await maintenance(p);
    try {
      await c.query("SHUTDOWN");
    } finally {
      await c.end().catch(() => {});
    }
    await done;
  };
}

async function migrateLocal(migrate) {
  if (!current) return migrate();
  const stop = await startDatabase(current);
  try {
    const c = await maintenance(current);
    try {
      await c.query("USE ??", [current.name]);
      await c.query("SET time_zone='+05:30'");
      await migrate(c);
    } finally {
      await c.end();
    }
  } finally {
    await stop();
  }
}

module.exports = {
  configFile,
  profile,
  loadConfig,
  startDatabase,
  maintenance,
  migrateLocal,
  transport,
};
