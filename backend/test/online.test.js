const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { randomUUID } = require("node:crypto");
const { transport } = require("../local/profile");
const install = require("../online/install");

test(
  "new online clinic on disposable MySQL",
  {
    skip: process.env.DB_NAME !== "clinic_test" || !process.env.DB_SOCKET,
  },
  async (t) => {
    const storage = process.env.CLINIC_DOCUMENTS;
    fs.mkdirSync(storage);
    const password = randomUUID();
    const username = "anshulgupta@admin";
    const connection = {
      database: "clinic_test",
      ...transport(process.env.DB_SOCKET),
    };
    const administrator = { user: "root", password: "" };
    const passwordHash = await require("bcryptjs").hash(password, 12);
    const options = {
      storage,
      connection,
      username,
      administrator,
      passwordHash,
    };
    const root = await require("mysql2/promise").createConnection({
      ...connection,
      ...administrator,
    });
    t.after(() => root.end());
    await root.query("CREATE TABLE unrelated (id INT)");
    await assert.rejects(install(options), { code: "ER_NO_SUCH_TABLE" });
    assert.equal((await root.query("SHOW TABLES"))[0].length, 1);
    await root.query("DROP TABLE unrelated");
    const state = await install(options);
    const other = path.join(storage, "other");
    fs.mkdirSync(other);
    await assert.rejects(
      install({ ...options, storage: other }),
      /do not match/,
    );
    await install({ ...options, passwordHash: undefined });
    const live = await install({ storage, connection, username });
    assert.equal(live.id, state.id);
    Object.assign(process.env, {
      DB_USER: live.user,
      DB_PASSWORD: live.password,
      JWT_SECRET: live.signingKey,
    });
    const db = require("../db");
    t.after(() => db.promise().end());
    const [[counts]] = await db
      .promise()
      .query(
        "SELECT (SELECT COUNT(*) FROM users) owners,(SELECT COUNT(*) FROM patients) patients,(SELECT COUNT(*) FROM appointments) visits,(SELECT COUNT(*) FROM doctor) doctors,(SELECT COUNT(*) FROM clinic_catalog) prices",
      );
    assert.deepEqual(
      { ...counts },
      { owners: 1, patients: 0, visits: 0, doctors: 0, prices: 0 },
    );
    await assert.rejects(
      db.promise().query("CREATE TABLE unexpected(id INT)"),
      { code: "ER_TABLEACCESS_DENIED_ERROR" },
    );
    const site = require("../online/site")(
      require("../app"),
      db,
      path.resolve(__dirname, "../../frontend/dist-online"),
    );
    const server = site.listen(0, "127.0.0.1");
    await new Promise((r) => server.once("listening", r));
    t.after(() => server.close());
    const origin = "http://127.0.0.1:" + server.address().port;
    assert.equal((await fetch(origin + "/healthz")).status, 200);
    assert.equal(
      (await fetch(origin + "/api/patients/show-patients")).status,
      401,
    );
    assert.equal(
      (await fetch(origin + "/api/uploads/.clinic.json")).status,
      404,
    );
    const login = await fetch(origin + "/api/users/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ usernameOrEmail: username, password }),
    });
    assert.equal(login.status, 202);
    assert.equal((await login.json()).userType, "admin");
    if (process.env.TEST_UI === "1") {
      const browser = await require("playwright-core").chromium.launch({
        channel: "chrome",
        headless: true,
      });
      t.after(() => browser.close());
      const page = await browser.newPage();
      page.setDefaultTimeout(10000);
      await page.route("**/*", (r) =>
        new URL(r.request().url()).origin === origin ? r.continue() : r.abort(),
      );
      await page.goto(origin + "/login");
      await page.getByPlaceholder("Enter email or username").fill(username);
      await page.getByPlaceholder("Enter password").fill(password);
      await page.locator('.sign_up_form button[type="submit"]').click();
      await page.getByText("Set up your clinic", { exact: true }).waitFor();
      await page.getByText("Net collections", { exact: true }).waitFor();
      await page.goto(origin + "/clinic/catalog");
      await page
        .getByRole("button", { name: "Diagnostic tests", exact: true })
        .waitFor();
    }
  },
);
