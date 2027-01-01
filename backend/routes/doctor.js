const express = require("express");
const router = express.Router();
const db = require("../db");

// GET: http://localhost:4000/doctor/details
router.get("/details", async (req, res) => {
  try {
    const [rows] = await db
      .promise()
      .query(
        "SELECT dr_id, dr_name, email, mobile, gender, category, description, image  FROM doctor WHERE isactive=1 LIMIT 1",
      );

    if (rows.length === 0) {
      return res.sendStatus(204);
    }

    res.json(rows[0]);
  } catch (err) {
    console.error("Database error", err.code);
    res.status(500).json({ error: "Database error" });
  }
});

// PUT: http://localhost:4000/doctor/update
router.put("/update", async (req, res) => {
  try {
    const { dr_id, dr_name, email, mobile, gender, category, description } =
      req.body;

    const query = `
      UPDATE doctor
      SET dr_name = ?, email = ?, mobile = ?, gender = ?, category = ?, description = ?
      WHERE dr_id = ?;
    `;

    const [result] = await db
      .promise()
      .query(query, [
        dr_name,
        email,
        mobile,
        gender,
        category,
        description,
        dr_id,
      ]);

    if (result.affectedRows === 0) {
      return res
        .status(404)
        .json({ message: "Doctor not found or not updated" });
    }

    res.json({ message: "Doctor information updated successfully" });
  } catch (err) {
    console.error("Database error", err.code);
    res.status(500).json({ error: "Database error" });
  }
});

module.exports = router;
