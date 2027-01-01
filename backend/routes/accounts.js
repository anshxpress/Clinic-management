const router = require("express").Router();
const jwt = require("jsonwebtoken");
const bcrypt = require("bcryptjs");
const { randomBytes, randomInt, createHash } = require("crypto");
const admin = require("../middleware/adminAuth");
const {
  pool,
  check,
  field,
  route,
  transaction,
  audit,
} = require("../lib/clinic");
const roles = ["doctor", "reception", "accounts", "lab", "pharmacy"];
const digest = (s) => createHash("sha256").update(s).digest("hex");
const limit=require("express-rate-limit").rateLimit({windowMs:600000,limit:20,skipSuccessfulRequests:true,legacyHeaders:false,message:{message:"Please retry later"}});
const mfa=require("../lib/mfa");
router.use("/mfa",admin.staff,limit,mfa.router);
function passwordHash(value) {
  check(
    typeof value === "string" &&
      value.length >= 10 &&
      Buffer.byteLength(value) <= 72,
    "Use at least 10 characters and at most 72 bytes",
  );
  return bcrypt.hash(value, 12);
}
async function change(c, key, hash) {
  await c.query("UPDATE users SET password=? WHERE userid=?", [hash, key]);
  await c.query(
    "INSERT INTO clinic_accounts(userid,version) VALUES(?,1) ON DUPLICATE KEY UPDATE version=version+1,reset_hash=NULL,expires=NULL",
    [key],
  );
}
router.get("/login-options", (req, res) => {
  res.json({
    emailReset: Boolean(process.env.EMAIL_USER && process.env.EMAIL_PASS),
  });
});
router.post(
  "/login",
  limit,
  route(async (req, res) => {
    const login = field(req.body.usernameOrEmail, 255, true);
    const password = req.body.password;
    check(
      typeof password === "string" &&
        password.length > 0 &&
        Buffer.byteLength(password) <= 72,
    );
    const [[user]] = await pool.query(
      "SELECT u.userid,u.name,u.password,COALESCE(a.role,u.usertype) AS role,COALESCE(a.version,0) version FROM users u LEFT JOIN clinic_accounts a ON u.userid=a.userid WHERE u.isactive IN(1,4) AND (u.username=? OR u.email=? OR u.mobile=?)",
      [login, login, login],
    );
    const invalid = "Incorrect username or password";
    check(user && ["admin", ...roles].includes(user.role), invalid, 401);
    const hashed = /^\$2[aby]\$/.test(user.password);
    check(
      hashed
        ? await bcrypt.compare(password, user.password)
        : user.password === password,
      invalid,
      401,
    );
    if (!hashed)
      await pool.query(
        "UPDATE users SET password=? WHERE userid=? AND password=?",
        [await bcrypt.hash(password, 12), user.userid, user.password],
      );
    if(!(await mfa.authorize(user.userid,req.body.otp))) return res.status(403).json({otpRequired:true,message:"Enter the current authenticator code"});
    await audit(pool,{admin:{userid:user.userid}},"Signed in",user.userid);
    const token = jwt.sign(
      { userid: user.userid, usertype: user.role, version: user.version },
      process.env.JWT_SECRET,
      { expiresIn: "8h" },
    );
    res.status(202).json({
      token,
      userId: user.userid,
      userType: user.role,
      name: user.name,
      loginStatus: true,
    });
  }),
);
router.put(
  "/changepassword",
  admin.staff,
  route(async (req, res) => {
    const hash = await passwordHash(req.body.newPassword);
    await transaction(async (c) => {
      const key = req.admin.userid;
      const [[user]] = await c.query(
        "SELECT password FROM users WHERE userid=? FOR UPDATE",
        [key],
      );
      check(
        await bcrypt.compare(
          String(req.body.current_password || ""),
          user.password,
        ),
        "Current password incorrect",
      );
      await change(c, key, hash);
 await audit(c,req,"Password changed",key);
    });
    res.json({ success: true });
  }),
);
router.post(
  "/forget-password",
  limit,
  route(async (req, res) => {
    const email = field(req.body.identifier, 255, true);
    const [[user]] = await pool.query(
      "SELECT userid,email FROM users WHERE email=? AND isactive IN(1,4)",
      [email],
    );
    if (user && process.env.EMAIL_USER && process.env.EMAIL_PASS) {
      const token = randomBytes(24).toString("hex");
      await pool.query(
        "INSERT INTO clinic_accounts(userid,reset_hash,expires) VALUES(?,?,DATE_ADD(NOW(),INTERVAL 15 MINUTE)) ON DUPLICATE KEY UPDATE reset_hash=VALUES(reset_hash),expires=VALUES(expires)",
        [user.userid, digest(token)],
      );
      require("./sendMail")(
        user.email,
        "Clinic password reset",
        "Enter this one-time code within 15 minutes to reset your password: " +
          token,
      ).catch(() => console.error("Reset delivery failed"));
    }
    res.json({
      success: true,
      msg: "If your email is registered, check your inbox for a reset code.",
    });
  }),
);
router.post(
  "/reset-password",
  limit,
  route(async (req, res) => {
    await transaction(async (c) => {
      const [[user]] = await c.query(
        "SELECT userid FROM clinic_accounts WHERE reset_hash=? AND expires>NOW() FOR UPDATE",
        [digest(field(req.body.code, 64, true))],
      );
      check(user, "Invalid or expired code");
      await change(c, user.userid, await passwordHash(req.body.password));
 await audit(c,req,"Password reset",user.userid);
    });
    res.json({ success: true });
  }),
);
router.get(
  "/staff",
  admin,
  route(async (req, res) => {
    const [rows] = await pool.query(
      "SELECT u.userid,u.name,u.email,u.isactive,a.role FROM users u JOIN clinic_accounts a ON a.userid=u.userid WHERE a.role IS NOT NULL",
    );
    res.json(rows);
  }),
);
router.post(
  "/staff",
  admin,
  route(async (req, res) => {
    const { role, email, password, name } = req.body;
    check(
      roles.includes(role) && /^\S+@\S+\.\S+$/.test(email),
      "Invalid email or role",
    );
    const key = String(randomInt(100000000, 1000000000)),
      hash = await passwordHash(password);
    await transaction(async (c) => {
      await c.query(
        "INSERT INTO users(userid,username,name,email,password,usertype,isactive) VALUES(?,?,?,?,?,'user',1)",
        [key, field(email, 120, true), field(name, 120, true), email, hash],
      );
      await c.query("INSERT INTO clinic_accounts(userid,role) VALUES(?,?)", [
        key,
        role,
      ]);
      await audit(c, req, "Staff added", key);
    });
    res.status(201).json({ userid: key });
  }),
);
router.patch(
  "/staff/:key",
  admin,
  route(async (req, res) => {
    await transaction(async (c) => {
      const [r] = await c.query(
        "UPDATE users u JOIN clinic_accounts a ON u.userid=a.userid SET u.isactive=?,a.version=a.version+1 WHERE u.userid=? AND a.role IS NOT NULL",
        [req.body.active === true ? 1 : 0, req.params.key],
      );
      check(r.affectedRows, "Staff member not found", 404);
      await audit(c, req, "Staff access changed", req.params.key);
    });
    res.json({ success: true });
  }),
);
module.exports = router;
