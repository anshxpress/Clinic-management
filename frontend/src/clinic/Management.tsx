import {useEffect} from "react";
import api from "../utils/axiosInstace";
import {currency,useAction,useResource,today} from "./hooks";

type Profile={name:string;address:string;phone:string;registration:string;rate:string};
type Review={kind:string;id:number;author:string;rating:number;message:string;created_on:string};
export default function Management(){
 const profile=useResource<Profile>("manage/profile");
 const reviews=useResource<Review[]>("manage/reviews");
 const {busy,run}=useAction();
 return <>
 <article><h2>Invoice details</h2>
 <p>Changes apply to new invoices. Enter a single tax rate only if it applies to all charges after discounts. Leave it at zero otherwise.</p>
 {profile.error&&<p role="alert">{profile.error}</p>}
 {profile.data&&<form className="account-password" onSubmit={e=>{
 e.preventDefault();const body=Object.fromEntries(new FormData(e.currentTarget));
 run(async()=>{await api.put("manage/profile",body);profile.reload()});
 }}>
 <label>Clinic name<input required name="name" maxLength={120} defaultValue={profile.data.name}/></label>
 <label>Address<input name="address" maxLength={250} defaultValue={profile.data.address}/></label>
 <label>Phone<input name="phone" maxLength={30} defaultValue={profile.data.phone}/></label>
 <label>Tax registration number<input name="registration" maxLength={60} defaultValue={profile.data.registration}/></label>
 <label>Tax rate (%)<input name="rate" type="number" defaultValue={profile.data.rate} min="0" max="100" step="0.01"/></label>
 <button disabled={busy}>Save invoice details</button>
 </form>}
 </article>
 <article><h2>Pending reviews</h2>
 <p>Only publish with consent. Remove anything that identifies a patient or reveals medical information. Approving a testimonial also publishes the submitted photo.</p>
 {reviews.error&&<p role="alert">{reviews.error}</p>}
 {reviews.data?.length===0&&<p>No reviews awaiting approval.</p>}
 {reviews.data?.map(r=><section key={r.kind+r.id}>
 <strong>{r.author||"Anonymous"} · {r.rating}/5 · {r.created_on}</strong>
 <p style={{overflowWrap:"anywhere"}}>{r.message}</p>
 {[true,false].map(approve=><button disabled={busy} key={String(approve)} className={approve?"":"secondary"} onClick={()=>{
 if(approve&&!confirm("Confirm publication consent and content review?"))return;
 run(async()=>{await api.post("manage/reviews/"+r.kind+"/"+r.id,{approve});reviews.reload()});
 }}>{approve?"Publish":"Decline"}</button>)}
 </section>)}
 </article></>;
}
type Batch={id:number;name:string;stock:number;batch:string;expiry:string};
type Entry={id:number;movement:string;name:string;batch:string;qty:number;unit_cost:string|null;reference:string;supplier:string;created_at:string};
export function StockLedger(){
 const {data,reload,error}=useResource<Entry[]>("clinic/stock-log");
 const batches=useResource<Batch[]>("clinic/batches");
 const {busy,run}=useAction();
 const refresh=batches.reload;
 useEffect(()=>{const update=()=>{refresh();reload()};window.addEventListener("stock-change",update);return()=>window.removeEventListener("stock-change",update)},[refresh,reload]);
 const cutoff=new Date(Date.parse(today())+30*86400000).toISOString().slice(0,10);
 const warnings=batches.data?.filter(b=>b.stock>0&&b.expiry<=cutoff);
 return <article><h2>Supplier returns and write-offs</h2>
 {warnings?.map(b=><p className="warning" key={b.id}>{b.name} · {b.batch} · {b.stock} units · {b.expiry<today()?"Expired":"Expires"} {b.expiry}</p>)}
 {(error||batches.error)&&<p role="alert">{error||batches.error}</p>}
 <form className="account-password" onSubmit={e=>{
 e.preventDefault();const form=e.currentTarget;const body=Object.fromEntries(new FormData(form));
 if(!confirm("Remove these units from available stock?"))return;
 run(async()=>{await api.post("clinic/stock-log",body);form.reset();window.dispatchEvent(new Event("stock-change"))});
 }}>
 <label>Batch<select required name="batch_id" defaultValue=""><option value="">Select stock</option>{batches.data?.filter(b=>b.stock>0).map(b=><option key={b.id} value={b.id}>{b.name} · {b.batch} · {b.stock} available</option>)}</select></label>
 <label>Movement<select name="movement"><option>Supplier return</option><option>Write-off</option></select></label>
 <label>Units<input type="number" name="qty" min="1" required/></label>
 <label>Reference or reason<input name="reference" maxLength={100} required/></label>
 <button disabled={busy}>Record movement</button></form>
 <h2>Stock receipts and adjustments</h2><div className="scroll"><table data-records=""><thead><tr>{["Date","Supplier","Batch","Movement","Units","Value","Reference"].map(label=><th key={label}>{label}</th>)}</tr></thead>
 <tbody>{data?.map(r=><tr key={r.id}><td data-label="Date">{r.created_at}</td><td data-label="Supplier">{r.supplier}</td><td data-label="Batch">{r.name} · {r.batch}</td><td data-label="Movement">{r.movement}</td><td data-label="Units">{r.qty}</td><td data-label="Value">{r.unit_cost===null?"Unknown":currency(Number(r.unit_cost)*r.qty)}</td><td data-label="Reference">{r.reference}</td></tr>)}</tbody></table></div></article>;
}
