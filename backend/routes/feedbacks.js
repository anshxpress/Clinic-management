const express = require('express');
const router = express.Router();
const app = express()
app.use(express.json())
const db = require('../db');


//http://localhost:4000/feedback/createFeedback
router.post('/createFeedback', async (req, res) => {
        const { message, rating } = req.body;

        if (typeof message !== "string" || !message.trim() || message.length>2000 || !Number.isInteger(rating) || rating<1 || rating>5) {
                return res.status(400).json({ error: 'message and rating are required' });
        }

        const sql = 'INSERT INTO feedbacks (message, rating, isActive) VALUES (?, ?, ?)';
        const values = [message, Number(rating), 2];

        try {
                const [result] = await db.promise().query(sql, values);
                res.status(201).json({
                        message: 'Feedback created successfully',
                        feedbackId: result.insertId
                });
        } catch (err) {
                console.error("Request failed", error.code || error.name);
                res.status(500).json({ error: 'Failed to create feedback' });
        }
});

//http://localhost:4000/feedback/getFeedbacks
router.get('/getfeedbacks', async (req, res) => {
        try {
                const query = `
            SELECT 
                f.fId,
                f.message,
                f.rating
            FROM 
                feedbacks f
            WHERE 
                f.isActive = 3
            ORDER BY f.fId DESC LIMIT 100
        `;

                const [rows] = await db.promise().query(query);
                res.status(200).json(rows);
        } catch (err) {
                console.error("Request failed", error.code || error.name);
                // res.status(400).json({message:"Unable to process request"});
                res.status(500).json({ error: "Failed to fetch feedbacks" });
        }
});

module.exports = router;