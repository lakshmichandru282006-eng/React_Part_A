import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { apiRequest, authHeaders, getStoredUser } from "../api";
const money=v=>`₹${Number(v||0).toLocaleString("en-IN",{maximumFractionDigits:2})}`;
const statuses=["Placed","Processing","Shipped","Delivered","Cancelled"];
export default function Orders(){
 const [orders,setOrders]=useState([]),[loading,setLoading]=useState(true),[error,setError]=useState(""),[busy,setBusy]=useState("");
 const [params]=useSearchParams(), user=getStoredUser(), admin=user?.role==="admin";
 async function load(){try{setError("");const d=await apiRequest("/orders",{headers:authHeaders()});setOrders(Array.isArray(d)?d:[])}catch(e){setError(e.message)}finally{setLoading(false)}}
 useEffect(()=>{load()},[]);
 async function update(id,status){setBusy(id);setError("");try{await apiRequest(`/orders/${id}/status`,{method:"PATCH",headers:authHeaders(),body:JSON.stringify({status})});await load()}catch(e){setError(e.message)}finally{setBusy("")}}
 const confirmed=params.get("confirmed");
 return <section className="content-wrap">
  <div className="page-kicker">{admin?"ORDER MANAGEMENT":"YOUR PURCHASES"}</div><h1 className="page-title">{admin?"Manage orders":"Order history"}</h1>
  <p className="page-subtitle">{admin?"Review customer orders and update their delivery progress.":"Your confirmed orders and their latest delivery status are saved here."}</p>
  {confirmed&&<div className="confirmation-banner"><span className="confirmation-check">✓</span><div><strong>Order placed successfully!</strong><p>Your confirmation number is <b>{confirmed}</b>. You can track its progress below.</p></div></div>}
  {error&&<div className="notice error" role="alert">{error}</div>}
  {loading?<div className="loading-state">Loading orders…</div>:orders.length===0?<div className="empty-state"><strong>No orders yet</strong><p>Once you place an order, its confirmation and tracking details will appear here.</p></div>:
   <div className="orders-list">{orders.map(o=><article className="order-card" key={o._id}>
    <div className="order-card-head"><div><span className="order-label">ORDER CONFIRMATION</span><h2>{o.orderNumber}</h2><small>{new Date(o.createdAt).toLocaleString("en-IN")}</small></div><span className={`status-pill status-${o.status.toLowerCase()}`}>{o.status}</span></div>
    {admin&&<p className="order-customer">Customer: <b>{o.customer.name}</b> · {o.customer.email} · {o.customer.phone}</p>}
    <div className="order-items">{o.items.map((i,idx)=><div className="order-item" key={`${o._id}-${idx}`}><span>{i.name} <small>× {i.quantity}</small></span><strong>{money(i.subtotal)}</strong></div>)}</div>
    <div className="order-address"><b>Delivery to</b><span>{o.deliveryAddress.line1}{o.deliveryAddress.line2?`, ${o.deliveryAddress.line2}`:""}, {o.deliveryAddress.city}, {o.deliveryAddress.state} – {o.deliveryAddress.postalCode}, {o.deliveryAddress.country}</span></div>
    <div className="order-card-foot"><span>{o.itemCount} items · Total</span><strong>{money(o.total)}</strong></div>
    {admin&&<div className="admin-status-control"><label htmlFor={`status-${o._id}`}>Update status</label><select id={`status-${o._id}`} value={o.status} disabled={busy===o._id} onChange={e=>update(o._id,e.target.value)}>{statuses.map(s=><option key={s}>{s}</option>)}</select></div>}
    {!admin&&<div className="tracking-steps">{["Placed","Processing","Shipped","Delivered"].map((s,i)=><div key={s} className={`tracking-step ${(o.status!=="Cancelled"&&statuses.indexOf(o.status)>=i)?"done":""}`}><span>{i+1}</span><small>{s}</small></div>)}</div>}
   </article>)}</div>}
 </section>;
}
