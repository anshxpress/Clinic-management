const {money,rupees}=require("./clinic");
async function profile(db){
 const [[row]]=await db.query("SELECT config FROM clinic_profile WHERE id=1");
 return row?(typeof row.config==="string"?JSON.parse(row.config):row.config):{name:"Clinic",rate:"0.00"};
}
function tax(net,clinic){
 return rupees(Math.round(net*money(clinic?.rate||0)/10000));
}
module.exports={profile,tax};
