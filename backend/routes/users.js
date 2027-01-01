const router = require("express").Router();
const bcrypt = require("bcryptjs");
const { randomInt } = require("crypto");
const admin = require("../middleware/adminAuth");
const {
  pool,
  check,
  route,
  id,
  field,
  transaction,
  audit,
} = require("../lib/clinic");

router.use(require("./accounts"));
// Compatibility routes for the original administrator directory.
router.use(admin);
const columns = "userid,username,name,email,mobile,usertype,isactive";
router.get(
  "/allusers",
  route(async (req, res) => {
    const page = id(req.query.page || 1),
      limit = Math.min(100, id(req.query.limit || 50));
    const where = " FROM users WHERE isactive<>0 AND usertype<>'admin'";
    const [[{ total }]] = await pool.query("SELECT COUNT(*) total" + where);
    const [users] = await pool.query(
      "SELECT " + columns + where + " ORDER BY userid DESC LIMIT ? OFFSET ?",
      [limit, (page - 1) * limit],
    );
    res.json({
      users,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(total / limit),
        totalUsers: total,
        usersPerPage: limit,
      },
    });
  }),
);
router.get(
  "/providers",
  route(async (req, res) => {
    res.json(
      (
        await pool.query(
          "SELECT " +
            columns +
            ",provider_id,profile_url FROM users WHERE usertype='provider' AND isactive<>0",
        )
      )[0],
    );
  }),
);
router.get(
  "/searchuserbyuseridmobile/:number",
  route(async (req, res) => {
    res.json(
      (
        await pool.query(
          "SELECT " + columns + " FROM users WHERE userid=? OR mobile=?",
          [req.params.number, req.params.number],
        )
      )[0],
    );
  }),
);
const find = route(async (req, res) =>
  res.json(
    (
      await pool.query("SELECT " + columns + " FROM users WHERE userid=?", [
        req.params.userid,
      ])
    )[0],
  ),
);
router.get("/getuserbyid/:userid", find);
router.delete("/getuserbyid/:userid", find);
router.get(
  "/verify-user/:id",
  route(async (req, res) => {
    const [users] = await pool.query(
      "SELECT userid FROM users WHERE userid=? AND isactive IN(1,4)",
      [req.params.id],
    );
    check(users.length, "User not found", 404);
    res.json({ message: "User valid" });
  }),
);
async function update(req, key, values, password) {
  await transaction(async (c) => {
    const [[user]] = await c.query(
      "SELECT userid,password FROM users WHERE userid=? FOR UPDATE",
      [key],
    );
    check(user, "User not found", 404);
    if (password !== undefined)
      check(
        await bcrypt.compare(String(password), user.password),
        "Incorrect password",
        403,
      );
    check(
      !("isactive" in values) || String(key) !== String(req.admin.userid),
      "Cannot disable your own account",
    );
    await c.query("UPDATE users SET ? WHERE userid=?", [values, key]);
    await c.query(
      "INSERT INTO clinic_accounts(userid,version) VALUES(?,1) ON DUPLICATE KEY UPDATE version=version+1,reset_hash=NULL,expires=NULL",
      [key],
    );
    await audit(c, req, "Account updated", key);
  });
}
for (const [path, active] of [
  ["removeuser", 0],
  ["activateuser", 1],
  ["deactivateuser", 2],
]) {
  router[active === 0 ? "delete" : "put"](
    "/" + path + "/:userid",
    route(async (req, res) => {
      await update(req, req.params.userid, { isactive: active });
      res.json({ success: true });
    }),
  );
}
router.delete(
  "/deleteUser",
  route(async (req, res) => {
    const q = field(req.body.userData, 255, true);
    const [users] = await pool.query(
      "SELECT userid FROM users WHERE email=? OR username=? OR mobile=?",
      [q, q, q],
    );
    check(users.length === 1, "Cannot identify user");
    await update(
      req,
      users[0].userid,
      { isactive: 0 },
      req.body.password || "",
    );
    res.json({ success: true });
  }),
);
for (const key of ["name", "email", "mobile"]) {
  router.put(
    "/updateuser" + key,
    route(async (req, res) => {
      await update(
        req,
        String(req.body.userid),
        { [key]: field(req.body[key], 160, true) },
        req.body.password || "",
      );
      res.json({ success: true });
    }),
  );
}
async function hash(password) {
  check(
    typeof password === "string" &&
      password.length >= 10 &&
      Buffer.byteLength(password) <= 72,
    "Use a password of at least 10 characters and up to 72 bytes",
  );
  return bcrypt.hash(password, 12);
}
router.put(
  "/updateusers",
  route(async (req, res) => {
    const b = req.body,
      values = {
        name: field(b.name, 160, true),
        mobile: field(b.mobile, 30),
        email: field(b.email, 255, true),
      };
    if (b.password) values.password = await hash(b.password);
    await update(req, String(b.userid), values);
    res.json({ success: true });
  }),
);
for (const [path, type] of [
  ["adduser", "user"],
  ["add-provider", "provider"],
  ["add-service-partner", "technician"],
]) {
  router.post(
    "/" + path,
    route(async (req, res) => {
      const b = req.body,
        key = randomInt(100000000, 1000000000);
      const values = {
        userid: key,
        username: "user" + key,
        name: field(b.name, 160, true),
        email: field(b.email, 255, true),
        mobile: field(b.mobile, 30),
        password: await hash(b.password),
        usertype: type,
        isactive: 1,
      };
      if (type === "provider") values.provider_id = String(key);
      if (type === "technician") {
        values.technician_id = String(key);
        values.provider_id = field(b.provider_id, 80, true);
      }
      await pool.query("INSERT INTO users SET ?", values);
      res.status(201).json({ userid: key, username: values.username });
    }),
  );
}
module.exports = router;
