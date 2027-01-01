// Check only a managed profile. Never print passwords, tokens or patient records.
const fs = require("node:fs");
const { loadConfig } = require("./profile");
const { start } = require("./server");
function check(value, message) {
  if (!value) throw Object.assign(new Error(message), { check: message });
}
async function verify() {
  const p = loadConfig();
  check(p, "No managed local profile selected");
  const db = require("../db");
  const app = require("../app");
  const first = process.argv.includes("--first-login");
  const close = await start(app, db, first);
  try {
    const pool = db.promise();
    const [[row]] = await pool.query(
      "SELECT DATABASE() db, CURRENT_USER() account, @@GLOBAL.skip_networking networkingOff",
    );
    check(
      row.db === p.name &&
        row.account === process.env.DB_USER + "@localhost" &&
        row.networkingOff === 1,
      "Unexpected MySQL instance or TCP enabled",
    );
    const [grants] = await pool.query("SHOW GRANTS");
    const permissions = grants.map((g) =>
      Object.values(g)[0].split(" TO ")[0].replaceAll("`", ""),
    );
    check(
      permissions.length === 2 &&
        permissions.includes("GRANT USAGE ON *.*") &&
        permissions.includes(
          "GRANT SELECT, INSERT, UPDATE, DELETE ON " + p.name + ".*",
        ),
      "Unexpected service account grants",
    );
    console.log("Verified local database, TCP disabled and restricted account");
    if (!first) return;
    const [[counts]] =
      await pool.query(`SELECT (SELECT COUNT(*) FROM users) users,
      (SELECT COUNT(*) FROM patients) patients,(SELECT COUNT(*) FROM appointments) visits,
      (SELECT COUNT(*) FROM doctor) doctors,(SELECT COUNT(*) FROM clinic_catalog) items,
      (SELECT COUNT(*) FROM clinic_payments) payments,(SELECT COUNT(*) FROM clinic_documents) documents`);
    const { users, ...records } = counts;
    check(
      users === 1 && Object.values(records).every((v) => v === 0),
      "Expected an unused clinic",
    );
    console.log("Verified first use", counts);
    const api = "http://localhost:" + (process.env.PORT || 4000);
    const password = fs
      .readFileSync(p.login, "utf8")
      .match(/^Password (\S+)/m)?.[1];
    check(password, "First login file unavailable");
    const response = await fetch(api + "/users/login", {
      method: "POST",
      redirect: "error",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ usernameOrEmail: "clinic_owner", password }),
    });
    check(response.status === 202, "Owner login failed");
    const { token, userType } = await response.json();
    check(token && userType === "admin", "Incorrect owner role");
    for (const endpoint of [
      "/appointment/dashboardsummary",
      "/patients/show-patients",
      "/billing/catalog",
      "/users/staff",
    ]) {
      const r = await fetch(api + endpoint, {
        headers: { Authorization: "Bearer " + token },
        redirect: "error",
      });
      check(r.status === 200, endpoint + " failed");
      await r.arrayBuffer();
    }
    check(
      (await fetch(api + "/patients/show-patients")).status === 401,
      "Patients require login",
    );
    check(
      (await fetch(api + "/doctor/details")).status === 204,
      "Expected no doctor",
    );
    check(
      (await fetch("http://localhost:5173/login")).status === 200,
      "Login page failed",
    );
    console.log(
      "Verified owner login, dashboard, access controls, patients, prices and staff",
    );
  } finally {
    await close();
  }
}
verify().catch((e) => {
  console.error("Local verification failed", e.check || e.code || e.name);
  process.exitCode = 1;
});
