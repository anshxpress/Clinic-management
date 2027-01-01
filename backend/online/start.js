const fs = require("node:fs");
const path = require("node:path");
const bcrypt = require("bcryptjs");
const install = require("./install");

async function start() {
  const storage = path.resolve(__dirname, "../uploads");
  const setup = process.argv[2] === "install";
  const bootstrap = setup && process.argv[3] === "fresh";
  const connection = { host: "mysql", database: "clinic", port: 3306 };
  const username = process.env.CLINIC_OWNER;
  if (!username || username.length > 120 || !/^[\w.@+-]+$/.test(username))
    throw Error("Invalid owner login");
  let passwordHash;
  if (bootstrap) {
    const password = fs.readFileSync(0, "utf8");
    if (password.length < 12 || Buffer.byteLength(password) > 72)
      throw Error("Invalid password length");
    passwordHash = await bcrypt.hash(password, 12);
  }
  const state = await install({
    storage,
    connection,
    username,
    passwordHash,
    administrator: setup
      ? {
          user: "root",
          password: fs.readFileSync("/run/secrets/mysql_root", "utf8").trim(),
        }
      : null,
  });
  if (setup) {
    console.log("Clinic schema and installation verified");
    return;
  }
  Object.assign(process.env, {
    NODE_ENV: "production",
    CLINIC_LOCAL_PROFILE: "",
    DB_HOST: connection.host,
    DB_PORT: "3306",
    DB_NAME: connection.database,
    DB_SOCKET: "",
    DB_TLS: "false",
    DB_USER: state.user,
    DB_PASSWORD: state.password,
    JWT_SECRET: state.signingKey,
    CLINIC_DOCUMENTS: path.join(storage, "private"),
    CLINIC_ORIGINS: "https://" + process.env.CLINIC_DOMAIN,
  });
  const db = require("../db");
  const site = require("./site")(
    require("../app"),
    db,
    path.resolve(__dirname, "../dist"),
  );
  const server = site.listen(4000, "0.0.0.0", () =>
    console.log("Online clinic ready"),
  );
  for (const signal of ["SIGTERM", "SIGINT"])
    process.once(signal, () => {
      server.close(() => db.promise().end());
    });
}
start().catch((err) => {
  console.error("Clinic startup failed", err.code || err.name);
  process.exitCode = 1;
});
