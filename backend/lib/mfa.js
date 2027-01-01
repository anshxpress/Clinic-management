const {TOTP,Secret}=require("otpauth");
const crypto=require("node:crypto");
const router=require("express").Router();
const {check,route,transaction,pool,audit}=require("./clinic");
const key=crypto.hkdfSync("sha256",process.env.JWT_SECRET,"clinic","authenticator-v1",32);
function seal(secret){
 const iv=crypto.randomBytes(12);
 const cipher=crypto.createCipheriv("aes-256-gcm",key,iv);
 const data=Buffer.concat([cipher.update(secret,"utf8"),cipher.final()]);
 return Buffer.concat([iv,cipher.getAuthTag(),data]).toString("base64");
}
function step(record,code){
 if(typeof code!=="string"||!/^\d{6}$/.test(code))return 0;
 const data=Buffer.from(record.secret,"base64");
 const cipher=crypto.createDecipheriv("aes-256-gcm",key,data.subarray(0,12));
 cipher.setAuthTag(data.subarray(12,28));
 const secret=Buffer.concat([cipher.update(data.subarray(28)),cipher.final()]).toString();
 const timestamp=Date.now();
 const delta=new TOTP({secret}).validate({token:code,timestamp,window:1});
 if(delta===null)return 0;
 const counter=Math.floor(timestamp/30000)+delta;
 return counter>record.last_step?counter:0;
}
async function authorize(user,code){
 return transaction(async c=>{
  const [[record]]=await c.query("SELECT * FROM clinic_mfa WHERE userid=? FOR UPDATE",[user]);
  if(!record?.enabled)return true;
  const counter=step(record,code);
  if(!counter)return false;
  await c.query("UPDATE clinic_mfa SET last_step=? WHERE userid=?",[counter,user]);
  return true;
 });
}
router.get("/",route(async(req,res)=>{
 const [[row]]=await pool.query("SELECT enabled FROM clinic_mfa WHERE userid=?",[req.admin.userid]);
 res.json({enabled:Boolean(row?.enabled)});
}));
router.post("/:action",route(async(req,res)=>{
 const id=req.admin.userid;
 const action=req.params.action;
 const result=await transaction(async c=>{
 const [[user]]=await c.query("SELECT password FROM users WHERE userid=? FOR UPDATE",[id]);
 const password=req.body.password;
 check(typeof password==="string"&&Buffer.byteLength(password)<=72&&await require("bcryptjs").compare(password,user.password),"Current password incorrect",403);
 const [[row]]=await c.query("SELECT *, created_at>DATE_SUB(NOW(),INTERVAL 10 MINUTE) valid FROM clinic_mfa WHERE userid=? FOR UPDATE",[id]);
 if(action==="setup"){
  check(!row?.enabled,"Already enabled",409);
  const secret=new Secret({size:20}).base32;
  await c.query("REPLACE INTO clinic_mfa(userid,secret) VALUES(?,?)",[id,seal(secret)]);
  return {secret};
 }
 check(action==="disable"?row?.enabled:action==="enable"&&row?.valid&&!row.enabled,"Restart setup",409);
 const counter=step(row,req.body.otp);
 check(counter,"Use a new authenticator code",403);
 if(action==="disable")await c.query("DELETE FROM clinic_mfa WHERE userid=?",[id]);
 else await c.query("UPDATE clinic_mfa SET enabled=1,last_step=? WHERE userid=?",[counter,id]);
 await c.query("INSERT INTO clinic_accounts(userid,version) VALUES(?,1) ON DUPLICATE KEY UPDATE version=version+1",[id]);
 await audit(c,req,"Two-step verification "+action+"d",id);
 return {success:true};
 });
 res.json(result);
}));
module.exports={router,authorize};
