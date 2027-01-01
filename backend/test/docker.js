// Run after building clinic-online-app:local. No published ports or real secrets.
const { spawnSync } = require("node:child_process");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { randomBytes } = require("node:crypto");
const secret = () => randomBytes(24).toString("hex");
const project = "cliniccheck" + secret().slice(0, 16);
const dir = fs.mkdtempSync(path.join(os.tmpdir(), project));
const source = path.resolve(__dirname, "../../deploy");
const password = secret();
function compose(args, input) {
  const result = spawnSync(
    "docker",
    ["compose", "-p", project, "-f", path.join(dir, "compose.yaml"), ...args],
    {
      env: {
        ...process.env,
        CLINIC_DOMAIN: "clinic.example.test",
        COMPOSE_PROGRESS: "quiet",
      },
      stdio: ["pipe", "inherit", "inherit"],
      windowsHide: true,
      input,
      timeout: 360000,
    },
  );
  if (result.status !== 0) throw Error("Failed Docker test step " + args[0]);
}
const verify = `
const fs=require("node:fs");
const check=require("node:assert/strict");
const web="http://127.0.0.1:4000";
(async()=>{
  check(!fs.existsSync("/run/secrets/mysql_root"));
  check(!fs.existsSync("/app/.env"));
  check(!fs.existsSync("/app/uploads/prescriptions"));
  check.equal((await fetch(web+"/login")).status,200);
  const password=fs.readFileSync(0,"utf8");
  const r=await fetch(web+"/api/users/login",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({usernameOrEmail:process.env.CLINIC_OWNER,password})});
  check.equal(r.status,202);
  const account=await r.json();
  check.equal(account.userType,"admin");
  const headers={authorization:"Bearer "+account.token};
  check.equal((await (await fetch(web+"/api/appointment/dashboardsummary",{headers})).json()).total,0);
  check.deepEqual(await (await fetch(web+"/api/patients/show-patients",{headers})).json(),[]);
  console.log("Container owner login and empty clinic verified");
})().catch(err=>{console.error(err.name,err.code);process.exitCode=1});
`;
try {
  for (const file of ["compose.yaml", "Caddyfile"])
    fs.copyFileSync(path.join(source, file), path.join(dir, file));
  fs.mkdirSync(path.join(dir, "private"), { mode: 0o700 });
  const root = path.join(dir, "private/mysql-root");
  fs.writeFileSync(root, secret() + "\n");
  fs.chmodSync(root, 0o444);
  console.log("Checking Caddy configuration");
  compose([
    "run",
    "--rm",
    "--no-deps",
    "-T",
    "--entrypoint",
    "caddy",
    "edge",
    "validate",
    "--config",
    "/etc/caddy/Caddyfile",
  ]);
  console.log("Starting disposable MySQL 8.4");
  compose(["up", "--no-build", "--wait", "--wait-timeout", "180", "mysql"]);
  console.log("Running initial setup");
  compose(
    [
      "run",
      "--rm",
      "--no-deps",
      "-T",
      "install",
      "node",
      "online/start.js",
      "install",
      "fresh",
    ],
    password,
  );
  for (let index = 0; index < 2; index++) {
    if (index) {
      console.log("Checking upgrade and restart");
      compose(["stop", "app"]);
      compose(["run", "--rm", "--no-deps", "-T", "install"]);
    }
    compose(["up", "--no-build", "--wait", "--wait-timeout", "140", "app"]);
    compose(["exec", "-T", "app", "node", "-e", verify], password);
  }
} finally {
  if (fs.existsSync(path.join(dir, "compose.yaml")))
    compose(["down", "--volumes"]);
  if (
    path.dirname(dir) === path.resolve(os.tmpdir()) &&
    path.basename(dir).startsWith(project)
  ) {
    const root = path.join(dir, "private/mysql-root");
    if (fs.existsSync(root)) fs.chmodSync(root, 0o600);
    fs.rmSync(dir, { recursive: true, force: true });
  }
}
