const jwt = require("jsonwebtoken");
const { pool, route, check } = require("../lib/clinic");

const authenticate = route(async (req, res, next) => {
  let claims;
  try {
    claims = jwt.verify(
      (req.headers.authorization || "").replace(/^Bearer /, ""),
      process.env.JWT_SECRET,
      { algorithms: ["HS256"] },
    );
  } catch {
    return res.status(401).json({ message: "Please sign in again" });
  }
  const [[user]] = await pool.query(
    "SELECT u.userid,u.usertype,COALESCE(s.version,0) AS version,s.role FROM users u LEFT JOIN clinic_accounts s ON u.userid=s.userid WHERE u.userid=? AND u.isactive IN (1,4)",
    [claims.userid],
  );
  check(
    user &&
      user.version === claims.version &&
      (user.role || user.usertype) == claims.usertype,
    "Session expired",
    401,
  );
  req.admin = { userid: user.userid, usertype: claims.usertype };
  next();
});
function allow(...roles) {
  return (req, res, next) => {
    const proceed = () =>
      req.admin.usertype === "admin" || roles.includes(req.admin.usertype)
        ? next()
        : res.status(403).json({ message: "Insufficient permission" });
    if (req.admin) return proceed();
    authenticate(req, res, (err) => (err ? next(err) : proceed()));
  };
}
module.exports = allow();
module.exports.allow = allow;
module.exports.staff = allow(
  "doctor",
  "reception",
  "accounts",
  "lab",
  "pharmacy",
);
