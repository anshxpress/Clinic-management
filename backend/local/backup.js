const fs=require("node:fs");
const path=require("node:path");
const {spawnSync}=require("node:child_process");
const {loadConfig,startDatabase}=require("./profile");

async function backup(){
 const p=loadConfig();
 if(!p)throw Error("Missing profile");
 const stop=await startDatabase(p);
 const folder=path.join(p.dir,"backups",new Date().toISOString().replace(/[:.]/g,"-"));
 const options=path.join(folder,"dump.cnf");
 try{
  fs.mkdirSync(folder,{recursive:true});
  const dump=path.join(folder,"database.sql");
  // This directory inherits the local profile's owner-only ACL.
  fs.writeFileSync(options,"[client]\nuser="+process.env.DB_USER+"\npassword="+process.env.DB_PASSWORD+"\n",{flag:"wx"});
  try{
   const job=spawnSync("mysqldump",["--defaults-file="+options,"--protocol=PIPE","--socket="+p.name,"--single-transaction","--quick","--no-tablespaces","--skip-triggers","--set-gtid-purged=OFF","--hex-blob","--result-file="+dump,p.name],{windowsHide:true});
   if(job.status!==0)throw Error("Dump failed");
  }finally{fs.unlinkSync(options)}
  for(const [source,name] of [[path.join(p.dir,"documents"),"documents"],[path.join(__dirname,"../uploads"),"uploads"],[p.secret,"app.json"]]){
   if(fs.existsSync(source))fs.cpSync(source,path.join(folder,name),{recursive:true,errorOnExist:true,force:false});
  }
  const job=spawnSync(process.execPath,[path.join(__dirname,"../test/sandbox.js"),"--verify-backup",dump],{windowsHide:true,timeout:300000});
  if(job.status!==0)throw Error("Restore verification failed");
  fs.writeFileSync(path.join(folder,"verified.txt"),"Verified database restore for "+p.name+" at "+new Date().toISOString());
  console.log("Private backup and isolated database restore verified",folder);
 }finally{await stop()}
}
backup().catch(err=>{console.error("Backup failed",err.code||err.message);process.exitCode=1});
