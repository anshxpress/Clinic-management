import { useEffect, useState } from "react";
import api from "../utils/axiosInstace";
import {isAxiosError} from "axios";
export default function Security(){
 const [enabled,state]=useState<boolean>();
 const [secret,setup]=useState("");
 const [otp,code]=useState("");
 const [password,change]=useState("");
 const [busy,lock]=useState(false);
 const [error,report]=useState("");
 useEffect(()=>{api.get("users/mfa").then(({data})=>state(data.enabled)).catch(()=>report("Unable to load security settings"))},[]);
 const action=enabled?"disable":secret?"enable":"setup";
 return <article><h2>Two-step verification</h2><p>Use an authenticator app to protect your account. Changing this setting signs out all sessions.</p>
 {error&&<p role="alert">{error}</p>}
 {enabled!==undefined&&<form className="account-password" onSubmit={async e=>{
 e.preventDefault();lock(true);report("");
 try{
 const {data}=await api.post("users/mfa/"+action,{otp,password});
 if(data.secret)setup(data.secret);
 else{sessionStorage.clear();window.location.assign("/login")}
 }catch(err){report(isAxiosError(err)?err.response?.data?.message||"Unable to update verification":"Request failed")}
 finally{lock(false)}
 }}>
 <label>Confirm password<input required type="password" autoComplete="current-password" value={password} onChange={e=>change(e.target.value)}/></label>
 {secret&&<p>Enter this private setup key in your authenticator as a time-based key within ten minutes. Store a secure backup. <code style={{overflowWrap:"anywhere"}}>{secret}</code></p>}
 {(enabled||secret)&&<label>New six-digit code<input required autoComplete="one-time-code" inputMode="numeric" pattern="[0-9]{6}" value={otp} onChange={e=>code(e.target.value)}/></label>}
 <button disabled={busy}>{enabled?"Disable verification":secret?"Enable verification":"Set up authenticator"}</button>
 </form>}</article>
}
