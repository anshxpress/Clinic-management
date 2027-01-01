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
const edgeName = project + "-edge";
function compose(args, input, opts = {}) {
  const result = spawnSync(
    "docker",
    ["compose", "-p", project, "-f", path.join(dir, "compose.yaml"), ...args],
    {
      env: {
        ...process.env,
        CLINIC_DOMAIN: "clinic.example.test",
        COMPOSE_PROGRESS: "quiet",
      },
      stdio: ["pipe", opts.capture ? "pipe" : "inherit", opts.capture ? "pipe" : "inherit"],
      encoding: opts.capture ? "utf8" : undefined,
      windowsHide: true,
      input,
      timeout: 360000,
    },
  );
  if (result.status !== 0) {
    if (opts.capture) {
      if (result.stdout) process.stdout.write(result.stdout);
      if (result.stderr) process.stderr.write(result.stderr);
    }
    throw Error("Failed Docker test step " + args[0]);
  }
  return result;
}
function runDocker(args) {
  return spawnSync("docker", args, {
    stdio: "inherit",
    windowsHide: true,
    timeout: 60000,
  });
}
const verifyFirst = `
const fs=require("node:fs");
const path=require("node:path");
const check=require("node:assert/strict");
const {TOTP}=require("otpauth");
const web="http://127.0.0.1:4000";
const png1x1=Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==","base64");
(async()=>{
  check(!fs.existsSync("/run/secrets/mysql_root"));
  check(!fs.existsSync("/app/.env"));
  check(!fs.existsSync("/app/uploads/prescriptions"));
  check.equal((await fetch(web+"/healthz")).status,200);
  check.equal((await fetch(web+"/login")).status,200);
  check.equal((await fetch(web+"/api/uploads/.clinic.json")).status,404);
  const password=fs.readFileSync(0,"utf8");
  const r=await fetch(web+"/api/users/login",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({usernameOrEmail:process.env.CLINIC_OWNER,password})});
  check.equal(r.status,202);
  const account=await r.json();
  check.equal(account.userType,"admin");
  const headers={authorization:"Bearer "+account.token};
  const jsonHeaders={...headers,"content-type":"application/json"};
  check.equal((await (await fetch(web+"/api/appointment/dashboardsummary",{headers})).json()).total,0);
  check.deepEqual(await (await fetch(web+"/api/patients/show-patients",{headers})).json(),[]);
  const stockLog=await fetch(web+"/api/clinic/stock-log",{headers});
  check.equal(stockLog.status,200);
  check.deepEqual(await stockLog.json(),[]);

  // Verify /manage/profile validation and persistence
  check.equal((await fetch(web+"/api/manage/profile",{headers})).status,200);
  check.equal((await fetch(web+"/api/manage/profile",{method:"PUT",headers:jsonHeaders,body:JSON.stringify({name:"Test Clinic",rate:5})})).status,400);
  const savedProfile=await fetch(web+"/api/manage/profile",{method:"PUT",headers:jsonHeaders,body:JSON.stringify({name:"Test Clinic",rate:5,registration:"REG-123"})});
  check.equal(savedProfile.status,200);
  check.equal((await savedProfile.json()).registration,"REG-123");

  // Verify sharp image conversion, testimonial moderation, and visibility gate
  const form=new FormData();
  form.append("author_name","Docker Test");
  form.append("author_designation","Patient");
  form.append("testimonial_text","Verified image upload in container");
  form.append("rating","5");
  form.append("author_image",new Blob([png1x1],{type:"image/png"}),"tiny.png");
  const add=await fetch(web+"/api/testimonials/add-inactive",{method:"POST",body:form});
  check.equal(add.status,201);
  const uploaded=fs.readdirSync("/app/uploads/testimonials").filter(f=>f.endsWith(".webp"));
  check.equal(uploaded.length,1);
  const webpFile=uploaded[0];
  check.equal((await fetch(web+"/api/uploads/testimonials/"+webpFile)).status,404);
  const reviews=await (await fetch(web+"/api/manage/reviews",{headers})).json();
  check.equal(reviews.length,1);
  check.equal((await fetch(web+"/api/manage/reviews/testimonial/"+reviews[0].id,{method:"POST",headers:jsonHeaders,body:JSON.stringify({approve:true})})).status,200);
  const img=await fetch(web+"/api/uploads/testimonials/"+webpFile);
  check.equal(img.status,200);
  check.match(img.headers.get("content-type")||"",/image\\/webp/);

  // Verify MFA setup, enforcement, login, and disable via otpauth
  const setup=await fetch(web+"/api/users/mfa/setup",{method:"POST",headers:jsonHeaders,body:JSON.stringify({password})});
  check.equal(setup.status,200);
  const {secret}=await setup.json();
  const totp=new TOTP({secret});
  const now=Date.now();
  check.equal((await fetch(web+"/api/users/mfa/enable",{method:"POST",headers:jsonHeaders,body:JSON.stringify({password,otp:totp.generate({timestamp:now-30000})})})).status,200);
  const blocked=await fetch(web+"/api/users/login",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({usernameOrEmail:process.env.CLINIC_OWNER,password})});
  check.equal(blocked.status,403);
  check.equal((await blocked.json()).otpRequired,true);
  const mfaLogin=await fetch(web+"/api/users/login",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({usernameOrEmail:process.env.CLINIC_OWNER,password,otp:totp.generate({timestamp:now})})});
  check.equal(mfaLogin.status,202);
  const mfaHeaders={authorization:"Bearer "+(await mfaLogin.json()).token,"content-type":"application/json"};
  check.equal((await fetch(web+"/api/users/mfa/disable",{method:"POST",headers:mfaHeaders,body:JSON.stringify({password,otp:totp.generate({timestamp:now+30000})})})).status,200);

  fs.writeFileSync("/tmp/test-webp-name",webpFile);
  console.log("Container owner login, sharp webp, moderation, profile, and MFA verified");
})().catch(err=>{console.error(err.name,err.code,err.message);process.exitCode=1});
`;
const verifyRestart = `
const fs=require("node:fs");
const check=require("node:assert/strict");
const web="http://127.0.0.1:4000";
(async()=>{
  const password=fs.readFileSync(0,"utf8");
  const r=await fetch(web+"/api/users/login",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({usernameOrEmail:process.env.CLINIC_OWNER,password})});
  check.equal(r.status,202);
  const account=await r.json();
  const headers={authorization:"Bearer "+account.token};
  const profile=await (await fetch(web+"/api/manage/profile",{headers})).json();
  check.equal(profile.registration,"REG-123");
  const uploaded=fs.readdirSync("/app/uploads/testimonials").filter(f=>f.endsWith(".webp"));
  check.equal(uploaded.length,1);
  check.equal((await fetch(web+"/api/uploads/testimonials/"+uploaded[0])).status,200);
  check.equal((await fetch(web+"/api/clinic/stock-log",{headers})).status,200);
  console.log("Upgrade, restart, MFA disable, profile, and files volume persistence verified");
})().catch(err=>{console.error(err.name,err.code,err.message);process.exitCode=1});
`;
const verifyProxy = `
const http=require("node:http");
const check=require("node:assert/strict");
function req(method,p,headers={},body){
  return new Promise((resolve,reject)=>{
    const r=http.request({host:"${edgeName}",port:80,method,path:p,headers:{host:"clinic.example.test",...headers}},res=>{
      const chunks=[];
      res.on("data",c=>chunks.push(c));
      res.on("end",()=>resolve({status:res.statusCode,headers:res.headers,body:Buffer.concat(chunks).toString()}));
    });
    r.on("error",reject);
    if(body)r.write(body);
    r.end();
  });
}
(async()=>{
  let ready=false;
  for(let i=0;i<30;i++){
    try{
      const r=await req("GET","/healthz");
      if(r.status===200){ready=true;break;}
    }catch{}
    await new Promise(r=>setTimeout(r,250));
  }
  check(ready,"Caddy did not reach app /healthz");
  const loginPage=await req("GET","/login",{"accept-encoding":"gzip"});
  check.equal(loginPage.status,200);
  const password=require("node:fs").readFileSync(0,"utf8");
  const payload=JSON.stringify({usernameOrEmail:process.env.CLINIC_OWNER,password});
  const api=await req("POST","/api/users/login",{
    "content-type":"application/json",
    "content-length":Buffer.byteLength(payload),
    "x-forwarded-for":"203.0.113.10",
  },payload);
  check.equal(api.status,202);
  console.log("Caddy reverse proxy and forwarded client IP login verified");
})().catch(err=>{console.error(err.name,err.code,err.message);process.exitCode=1});
`;
try {
  for (const file of ["compose.yaml", "Caddyfile"])
    fs.copyFileSync(path.join(source, file), path.join(dir, file));
  fs.mkdirSync(path.join(dir, "private"), { mode: 0o700 });
  const root = path.join(dir, "private/mysql-root");
  fs.writeFileSync(root, secret() + "\n");
  fs.chmodSync(root, 0o444);
  console.log("Checking Compose config and Caddy configuration");
  compose(["--profile", "setup", "config", "--quiet"]);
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
  console.log("Verifying fresh container and new features");
  compose(["up", "--no-build", "--wait", "--wait-timeout", "140", "app"]);
  compose(["exec", "-T", "app", "node", "-e", verifyFirst], password);

  console.log("Checking upgrade and restart");
  compose(["stop", "app"]);
  compose(["run", "--rm", "--no-deps", "-T", "install"]);
  compose(["up", "--no-build", "--wait", "--wait-timeout", "140", "app"]);
  compose(["exec", "-T", "app", "node", "-e", verifyRestart], password);

  console.log("Checking Caddy reverse proxy and rate-limit proxy handling");
  const proxyFile = path.join(dir, "Caddyfile.proxy");
  fs.writeFileSync(
    proxyFile,
    "http://clinic.example.test:80 {\n  encode gzip\n  request_body {\n    max_size 12MB\n  }\n  reverse_proxy app:4000\n}\n",
  );
  const proxyStart = runDocker([
    "run",
    "-d",
    "--name",
    edgeName,
    "--network",
    project + "_web",
    "-v",
    proxyFile + ":/etc/caddy/Caddyfile:ro",
    "caddy:2-alpine",
  ]);
  if (proxyStart.status !== 0) throw Error("Failed to start proxy edge");
  compose(["exec", "-T", "app", "node", "-e", verifyProxy], password);
  const logs = compose(["logs", "app"], undefined, { capture: true });
  if (/ERR_ERL_/.test(logs.stdout + logs.stderr))
    throw Error("express-rate-limit validation error detected behind proxy");

  console.log("Checking backup archive read path (mysqldump + files volume)");
  const dumpRes = compose(
    [
      "exec",
      "-T",
      "mysql",
      "sh",
      "-eu",
      "-c",
      'cnf="$(mktemp)"; trap "rm -f \\"$cnf\\"" EXIT; chmod 600 "$cnf"; printf "[client]\\nuser=root\\npassword=%s\\n" "$(cat /run/secrets/mysql_root)" > "$cnf"; mysqldump --defaults-extra-file="$cnf" --single-transaction --quick --no-tablespaces --skip-triggers --set-gtid-purged=OFF --hex-blob clinic',
    ],
    undefined,
    { capture: true },
  );
  if (!dumpRes.stdout.includes("clinic_installation"))
    throw Error("mysqldump output missing clinic_installation marker");
  const archiveCheck = compose(
    [
      "run",
      "--rm",
      "--no-deps",
      "-T",
      "--user",
      "0",
      "--entrypoint",
      "sh",
      "app",
      "-eu",
      "-c",
      "tar -C /app/uploads -czf - . | tar -tzf -",
    ],
    undefined,
    { capture: true },
  );
  if (!/(^|\n)(\.\/)?\.clinic\.json(\r?\n|$)/.test(archiveCheck.stdout))
    throw Error("Backup uploads archive missing .clinic.json");
  if (!/testimonials\/.+\.webp/.test(archiveCheck.stdout))
    throw Error("Backup uploads archive missing converted .webp file");
  console.log("Backup dump and uploads archive checks passed");
} finally {
  runDocker(["rm", "-f", edgeName]);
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
