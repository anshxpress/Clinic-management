const { randomUUID, randomBytes } = require("node:crypto");
const fs = require("node:fs");
const path = require("node:path");
const mysql = require("mysql2/promise");

// A volume is paired with one fresh database. Never adopt an existing clinic.
async function install({
  storage,
  connection,
  username,
  passwordHash,
  administrator,
}) {
  const file = path.join(storage, ".clinic.json");
  const database = connection.database;
  if (!/^[a-zA-Z0-9_]{1,64}$/.test(database))
    throw Error("Invalid database name");
  if (!fs.existsSync(file)) {
    if (!administrator || !passwordHash)
      throw Error("Missing first deployment secrets");
    const random = () => randomBytes(32).toString("base64url");
    fs.writeFileSync(
      file,
      JSON.stringify({
        id: randomUUID(),
        user: "clinic" + randomBytes(8).toString("hex"),
        password: random(),
        signingKey: random(),
      }),
      { flag: "wx", mode: 0o600 },
    );
  }
  const state = JSON.parse(fs.readFileSync(file, "utf8"));
  const admin = Boolean(administrator);
  const c = await mysql.createConnection({
    ...connection,
    ...(administrator || { user: state.user, password: state.password }),
  });
  try {
    const [tables] = await c.query("SHOW TABLES");
    if (!tables.length) {
      if (!admin || !passwordHash)
        throw Error("New database requires setup credentials");
      await c.query(
        "CREATE TABLE clinic_installation (id CHAR(36) PRIMARY KEY, ready BOOLEAN NOT NULL DEFAULT 0)",
      );
      await c.query("INSERT INTO clinic_installation (id) VALUES (?)", [
        state.id,
      ]);
    }
    const [[marker]] = await c.query(
      "SELECT id,ready FROM clinic_installation",
    );
    if (marker?.id !== state.id)
      throw Error("Storage and database do not match");
    if (
      !marker.ready &&
      (!admin || !/^\$2[ab]\$12\$[./A-Za-z0-9]{53}$/.test(passwordHash || ""))
    )
      throw Error("Invalid first deployment credentials");
    if (admin) {
      await c.query("SET time_zone='+05:30'");
      await require("../migrate")(c, { seed: false });
    }
    if (!marker.ready) {
      await c.query("CREATE USER IF NOT EXISTS ?@'%' IDENTIFIED BY ?", [
        state.user,
        state.password,
      ]);
      // MySQL database grants interpret underscores as single-character wildcards.
      await c.query("GRANT SELECT, INSERT, UPDATE, DELETE ON ??.* TO ?@'%'", [
        database.replaceAll("_", "\\_"),
        state.user,
      ]);
      await c.beginTransaction();
      const [[locked]] = await c.query(
        "SELECT ready FROM clinic_installation WHERE id=? FOR UPDATE",
        [state.id],
      );
      if (!locked.ready) {
        const [[existing]] = await c.query("SELECT COUNT(*) n FROM users");
        if (existing.n) throw Error("Cannot initialize a populated clinic");
        await c.query(
          "INSERT INTO users(userid,username,name,password,usertype,isactive) VALUES(?,?,?,?,'admin',1)",
          [randomUUID(), username, "Clinic owner", passwordHash],
        );
        await c.query("UPDATE clinic_installation SET ready=1 WHERE id=?", [
          state.id,
        ]);
      }
      await c.commit();
    }
    return state;
  } finally {
    await c.end();
  }
}
module.exports = install;
