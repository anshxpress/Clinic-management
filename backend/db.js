const mysql = require("mysql2");
const { loadConfig, transport } = require("./local/profile");
loadConfig();
const env = process.env;
if (!env.DB_HOST || !env.DB_NAME || !env.DB_USER)
  throw new Error("Set DB_HOST, DB_NAME and DB_USER");
const pool = mysql.createPool({
  host: env.DB_HOST,
  port: Number(env.DB_PORT || 3306),
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.DB_NAME,
  ...transport(env.DB_SOCKET),
  ...(env.DB_TLS === "true" ? { ssl: { rejectUnauthorized: true } } : {}),
  dateStrings: true,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 100,
});

// Appointment calendar dates and financial reporting use India Standard Time.
pool.on("connection", (connection) =>
  connection.query("SET time_zone='+05:30'"),
);
module.exports = pool;
