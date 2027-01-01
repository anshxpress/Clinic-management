const router=require("express").Router();
const {pool,check,id,field,route,transaction,money,rupees,audit}=require("../lib/clinic");
const {profile}=require("../lib/profile");
router.get("/profile",route(async(req,res)=>res.json(await profile(pool))));
router.put("/profile",route(async(req,res)=>{
 const b=req.body;
 const config={name:field(b.name,120,true),address:field(b.address,250),phone:field(b.phone,30),registration:field(b.registration,60),rate:rupees(money(b.rate||0))};
 check(Number(config.rate)<=100 && (!Number(config.rate)||config.registration),"Check tax rate and registration");
 await transaction(async c=>{
 await c.query("INSERT INTO clinic_profile VALUES(1,?) ON DUPLICATE KEY UPDATE config=VALUES(config)",[JSON.stringify(config)]);
 await audit(c,req,"Clinic invoice settings changed",1);
 });
 res.json(config);
}));
router.get("/reviews",route(async(req,res)=>{
 const [rows]=await pool.query("SELECT 'feedback' kind,fId id,message,rating,created_on,NULL author FROM feedbacks WHERE isActive=2 UNION ALL SELECT 'testimonial',testimonial_Id,testimonial_text,rating,created_on,author_name FROM testimonials WHERE is_active=2 ORDER BY created_on LIMIT 100");
 res.json(rows);
}));
router.post("/reviews/:kind/:id",route(async(req,res)=>{
 const feedback=req.params.kind==="feedback";
 const approve=req.body.approve;
 check((feedback||req.params.kind==="testimonial")&&typeof approve==="boolean");
 const key=id(req.params.id);
 await transaction(async c=>{
 const [result]=await c.query(feedback?"UPDATE feedbacks SET isActive=? WHERE fId=? AND isActive=2":"UPDATE testimonials SET is_active=? WHERE testimonial_Id=? AND is_active=2",[approve?(feedback?3:1):0,key]);
 check(result.affectedRows,"Review already processed",409);
 await audit(c,req,req.params.kind+(approve?" approved":" declined"),key);
 });
 res.json({success:true});
}));
module.exports=router;
