// Starts an isolated temporary MySQL instance. No existing clinic credentials are used.
const { spawn, spawnSync } = require("node:child_process");
const fs = require("fs"),
  path = require("path"),
  os = require("os");
const mysql = require("mysql2/promise");
const { randomUUID } = require("crypto");
const delay = (ms) => new Promise((r) => setTimeout(r, ms));
async function run() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "clinic-test-"));
  const data = path.join(dir, "db");
  const args = ["--no-defaults", "--datadir=" + data];
  const init = spawnSync(
    "mysqld",
    [...args, "--initialize-insecure", "--console"],
    { windowsHide: true, encoding: "utf8" },
  );
  if (init.status !== 0)
    throw Error(init.stderr || "MySQL 8 installation required");
  const pipe = "clinic_" + randomUUID();
  const windows = process.platform === "win32";
  const socketPath = windows
    ? "\\\\.\\pipe\\" + pipe
    : path.join(dir, "mysql.sock");
  const server = spawn(
    "mysqld",
    [
      ...args,
      "--mysqlx=OFF",
      "--skip-networking",
      "--console",
      ...(windows ? ["--enable-named-pipe"] : []),
      "--socket=" + (windows ? pipe : socketPath),
    ],
    { windowsHide: true, stdio: ["ignore", "ignore", "inherit"] },
  );
  let c;
  try {
    for (let i = 0; i < 60 && server.exitCode === null; i++) {
      try {
        c = await mysql.createConnection({
          socketPath,
          user: "root",
          password: "",
        });
        break;
      } catch (e) {
        if (i === 59) throw e;
        await delay(300);
      }
    }
    if (!c) throw Error("MySQL unavailable");
    await c.query("CREATE DATABASE clinic_test");
    if (process.argv[2]==="--verify-backup") {
      if(!windows)throw Error("Windows backups only");
      const fd=fs.openSync(process.argv[3],"r");
      try{
        const restore=spawnSync("mysql",["--no-defaults","--protocol=PIPE","--socket="+pipe,"--user=root","--binary-mode","clinic_test"],{windowsHide:true,stdio:[fd,"ignore","ignore"]});
        if(restore.status!==0)throw Error("Restore failed");
      } finally {fs.closeSync(fd)}
      for(const table of ["users","appointments","patients","clinic_invoices","clinic_catalog"])
        await c.query("SELECT 1 FROM clinic_test.?? LIMIT 1",[table]);
      return;
    }
    const env = {
      ...process.env,
      DB_NAME: "clinic_test",
      DB_USER: "root",
      DB_PASSWORD: "",
      DB_HOST: "localhost",
      DB_TLS: "false",
      DB_SOCKET: socketPath,
      CLINIC_DOCUMENTS: path.join(dir, "documents"),
      EMAIL_USER: "",
      EMAIL_PASS: "",
      JWT_SECRET: randomUUID(),
      INIT_ADMIN_EMAIL: "admin@example.test",
      INIT_ADMIN_PASSWORD: randomUUID(),
      INIT_DOCTOR_NAME: "Test doctor",
    };
    const args = process.argv.includes("--demo")
      ? ["test/demo.js"]
      : [
          "--test",
          process.argv.includes("--online")
            ? "test/online.test.js"
            : "test/workflow.test.js",
        ];
    const job = spawnSync(process.execPath, args, {
      cwd: path.join(__dirname, ".."),
      stdio: "inherit",
      windowsHide: true,
      env,
    });
    process.exitCode = job.status ?? 1;
  } finally {
    if (c) await c.query("SHUTDOWN").catch(() => {});
    if (server.exitCode === null)
      await Promise.race([
        new Promise((r) => server.once("exit", r)),
        delay(5000),
      ]);
    if (server.exitCode === null) server.kill();
    else if (
      path.dirname(dir) === path.resolve(os.tmpdir()) &&
      path.basename(dir).startsWith("clinic-test-")
    )
      fs.rmSync(dir, { recursive: true, force: true });
  }
}
run().catch((err) => {
  console.error(err);
  process.exitCode = 1;
});
