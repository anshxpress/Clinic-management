const express = require('express');
const router = express.Router();
const db = require('../db');
const upload = require("../lib/images")("team");
router.get('/allourteam', async (req, res) => {
        try {
                const query =
                        'SELECT id, name, designation, department, image, description, sequence, linkedin, portfolio, twitter FROM team WHERE isactive = 1';
                const [response] = await db.promise().query(query);
                res.status(200).json(response);
        } catch (error) {
                res.status(400).json({message:"Unable to process request"});
        }
});

//http://localhost:4000/ourteam/ourteambyid/:id
router.get('/ourteambyid/:id', async (req, res) => {
        try {
                const { id } = req.params;
                const query = 'SELECT * FROM team WHERE id=? AND isactive=1';
                const [response] = await db.promise().query(query, [id]);
                res.status(200).json(response);
        } catch (error) {
                res.status(400).json({message:"Unable to process request"});
        }
});

//http://localhost:4000/ourteam/addteammate

router.post('/addteammate', upload.single('image'), async (req, res) => {
        try {
                const { name, designation, department, description, sequence, linkedin, portfolio, twitter } = req.body;
                let image = req.file ? req.file.path : null;

                if (image) {
                        image = image.replace(/\\/g, '/');
                }

                const id = parseInt(Math.random() * 10000000000);

                const response = await db
                        .promise()
                        .query(
                                'INSERT INTO team (id, name, designation, department, image, description, sequence, linkedin, portfolio, twitter) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)',
                                [id, name, designation, department, image, description, sequence, linkedin, portfolio, twitter]
                        );

                res.status(200).json(response);
        } catch (error) {
                console.error("Request failed", error.code || error.name);
                res.status(400).json({message:"Unable to process request"});
        }
});

//http://localhost:4000/ourteam/removeteammate/:id

router.put('/removeteammate/:id', async (req, res) => {
        try {
                const id = req.params.id;

                const [rows] = await db
                        .promise()
                        .query('SELECT image FROM team WHERE id = ? AND isactive = 1', [id]);

                if (!rows.length) {
                        return res.status(404).json({ message: 'Team member not found.' });
                }

                
                const [result] = await db
                        .promise()
                        .query('UPDATE team SET isactive = 0, image = NULL WHERE id = ?', [id]);

                if (result.affectedRows > 0) {
                        res
                                .status(200)
                                .json({ message: 'Team member deactivated successfully.' });
                } else {
                        res.status(404).json({ message: 'Team member not found.' });
                }
        } catch (error) {
                res.status(500).json({message:"Unable to process request"});
        }
});

//http://localhost:4000/ourteam/updateteammate/:id

router.put('/updateteammate/:id', upload.single('image'), async (req, res) => {
        try {
                const { name, designation, department, description, sequence, linkedin, portfolio, twitter } = req.body;
                const { id } = req.params;

                const image = req.file?.path || null;
 const query = `
      UPDATE team 
      SET name = ?, designation = ?, department = ?, image = COALESCE(?, image), description = ?, sequence = ?, linkedin = ?, portfolio = ?, twitter = ?
      WHERE id = ? AND isactive = 1
    `;

                const response = await db
                        .promise()
                        .query(query, [
                                name,
                                designation,
                                department,
                                image,
                                description,
                                sequence,
                                linkedin,
                                portfolio,
                                twitter,
                                id,
                        ]);

                res.status(200).json(response);
        } catch (error) {
                console.error("Request failed", error.code || error.name);
                res.status(400).json({ message: "Unable to process request" });
        }
});

module.exports = router;