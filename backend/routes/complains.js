const express = require('express');
const router = express.Router();
const app = express();
app.use(express.json());
const db = require('../db');
const adminAuth = require('../middleware/adminAuth');

// http://localhost:4000/complains/create-complaint
router.post('/create-complaint', async (req, res) => {
        try {

                const { name, email, mobile, subject, message, complaintType } = req.body;
                const query = `
    INSERT INTO complains (name, email, mobile, subject, message, complaintType, isactive)
    VALUES (?, ?, ?, ?, ?, ?, 1)
  `;

                const [response] = await db.promise().query(query, [

                        name,
                        email,
                        mobile,
                        subject,
                        message,
                        complaintType,
                        1
                ]);
                res.status(201).json({
                        success: true,
                        message: "Complaint created successfully",
                        ComplaintID: response.insertId,
                        data: response,
                });
        } catch (err) {
                res.status(400).json({message:"Unable to process request"});
        }
});

router.put('/update-complaint/:id', adminAuth, async (req,res)=>{
        const {id} = req.params;
        try {
        const { name, email, mobile, subject, message, complaintType } = req.body;
        const query = 'UPDATE complains SET name=?, email=?, mobile=?, subject=?, message=?, complaintType=? WHERE complainid=?'
        const [response] = await db.promise().query(query,[name,email,mobile,subject,message,complaintType,id]);
                        res.status(201).json({
                        success: true,
                        message: "Complaint Updated successfully",
                        ComplaintID: response.insertId,
                        data: response,
                });
                
        } catch (err) {
            res.status(400).json({message:"Unable to process request"});    
        }
})

// http://localhost:4000/complains/getcomplains
router.get('/getcomplaints', adminAuth, async (req, res) => {
        try {
                const [rows] = await db.promise().query('SELECT * FROM complains where isactive in(1,2)');
                res.status(200).json(rows);
        } catch (err) {
                res.status(400).json({message:"Unable to process request"});
        }
});

//desc of complaints
router.get("/desc", adminAuth, async (req, res)=>{
        try{
                const response = await db.promise().query('desc complains');
                res.status(200).json(response[0]);
        }
        catch(err){
        res.status(400).json({message:"Unable to process request"});
        }
})

// deleting complaint
router.put('/delete/:id', adminAuth, async (req, res)=>{
  try {
    const id = req.params.id;

    const [result] = await db.promise().query(' UPDATE complains SET isactive = 0 WHERE complainid = ?', [id]);

    if (result.affectedRows === 0) {
      res.status(404).json({ message: 'Complaint not found' });
    } else {
      res.status(200).json({ message: 'Complaint deleted successfully' });
    }
  } catch (err) {
    res.status(400).json({message:"Unable to process request"});
  }
        
})

//change the status
router.put('/status/:id', adminAuth, async (req,res)=>{
  try {
    const id = req.params.id;
    const { status } = req.body;

    if (!status) {
      return res.status(400).json({ message: 'Status is required' });
    }

    const query = `
      UPDATE complains
      SET status = ?
      WHERE complainid = ?
    `;

    const [result] = await db.promise().query(query, [status, id]);

    if (result.affectedRows === 0) {
      res.status(404).json({ message: 'Complaint not found' });
    } else {
      res.status(200).json({ message: 'Complaint status updated successfully' });
    }
  } catch (err) {
    res.status(400).json({message:"Unable to process request"});
  }
})


module.exports = router;