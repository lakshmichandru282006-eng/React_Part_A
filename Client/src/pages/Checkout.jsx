import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiRequest, authHeaders } from "../api";
const money = v => `₹${Number(v || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
const initial = { name:"", email:"", phone:"", line1:"", line2:"", city:"", state:"", postalCode:"", country:"India" };
export default function Checkout() {
  const [form,setForm]=useState(initial), [items,setItems]=useState([]), [loading,setLoading]=useState(true);
  const [busy,setBusy]=useState(false), [error,setError]=useState("");
  const nav=useNavigate();
  useEffect(()=>{(async()=>{try{
    const [cart,profile]=await Promise.all([apiRequest("/cart",{headers:authHeaders()}),apiRequest("/auth/me",{headers:authHeaders()})]);
    setItems(cart.items||[]); setForm(f=>({...f,name:profile.user?.name||"",email:profile.user?.email||""}));
  }catch(e){setError(e.message)}finally{setLoading(false)}})()},[]);
  const subtotal=useMemo(()=>items.reduce((s,i)=>s+Number(i.product?.price||0)*i.quantity,0),[items]);
  function change(e){setForm(f=>({...f,[e.target.name]:e.target.value}))}
  async function place(e){e.preventDefault();setError("");setBusy(true);
    try{
      const data=await apiRequest("/orders",{method:"POST",headers:authHeaders(),body:JSON.stringify({
        customer:{name:form.name,email:form.email,phone:form.phone},
        deliveryAddress:{line1:form.line1,line2:form.line2,city:form.city,state:form.state,postalCode:form.postalCode,country:form.country}
      })});
      nav(`/orders?confirmed=${encodeURIComponent(data.order.orderNumber)}`);
    }catch(err){setError(err.message)}finally{setBusy(false)}
  }
  if(loading)return <section className="content-wrap"><div className="loading-state">Preparing secure checkout…</div></section>;
  if(!items.length)return <section className="content-wrap"><h1 className="page-title">Your cart is empty</h1><Link className="secondary-button" to="/products">Browse products →</Link></section>;
  return <section className="content-wrap">
    <div className="page-kicker">LUX SPACE · CHECKOUT</div><h1 className="page-title">Delivery details</h1>
    <p className="page-subtitle">Enter your contact information and where you'd like your order delivered.</p>
    {error&&<div className="notice error" role="alert">{error}</div>}
    <div className="checkout-layout">
      <form className="checkout-form settings-card" onSubmit={place}>
        <h2>Customer information</h2>
        <label>Full name *</label><input name="name" required value={form.name} onChange={change}/>
        <div className="form-two-col"><div><label>Email address *</label><input type="email" name="email" required value={form.email} onChange={change}/></div><div><label>Phone number *</label><input name="phone" required type="tel" pattern="[0-9+() -]{8,18}" value={form.phone} onChange={change} placeholder="10-digit mobile number"/></div></div>
        <h2 className="checkout-section-title">Delivery address</h2>
        <label>Address line 1 *</label><input name="line1" required value={form.line1} onChange={change} placeholder="House / flat, street"/>
        <label>Address line 2</label><input name="line2" value={form.line2} onChange={change} placeholder="Landmark, area (optional)"/>
        <div className="form-two-col"><div><label>City *</label><input name="city" required value={form.city} onChange={change}/></div><div><label>State *</label><input name="state" required value={form.state} onChange={change}/></div></div>
        <div className="form-two-col"><div><label>PIN code *</label><input name="postalCode" required inputMode="numeric" pattern="[0-9]{6}" value={form.postalCode} onChange={change}/></div><div><label>Country *</label><input name="country" required value={form.country} onChange={change}/></div></div>
        <button className="primary-button" disabled={busy}>{busy?"Placing order…":"Place order · "+money(subtotal)}</button>
        <p className="checkout-hint">This academic demo records orders; no online payment is collected.</p>
      </form>
      <aside className="cart-summary checkout-summary"><div className="page-kicker">REVIEW BEFORE CONFIRMING</div><h2>Order summary</h2>
        {items.map(i=><div className="summary-line" key={i.product._id}><span>{i.product.name} × {i.quantity}</span><strong>{money(i.product.price*i.quantity)}</strong></div>)}
        <div className="summary-line"><span>Subtotal</span><strong>{money(subtotal)}</strong></div><div className="summary-line"><span>Delivery</span><strong>Free</strong></div>
        <div className="summary-total"><span>Total amount</span><strong>{money(subtotal)}</strong></div>
        <Link className="continue-shopping-link" to="/cart">← Back to cart</Link>
      </aside>
    </div>
  </section>;
}
