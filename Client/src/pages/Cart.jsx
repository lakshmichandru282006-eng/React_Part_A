import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { apiRequest, authHeaders } from "../api";

const money = (value) => `₹${Number(value || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;

export default function Cart() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [busy, setBusy] = useState("");

  async function loadCart() {
    try {
      setError("");
      const data = await apiRequest("/cart", { headers: authHeaders() });
      setItems(Array.isArray(data.items) ? data.items : []);
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  }

  useEffect(() => { loadCart(); }, []);

  const summary = useMemo(() => {
    const itemCount = items.reduce((sum, item) => sum + Number(item.quantity || 0), 0);
    const total = items.reduce((sum, item) => sum + Number(item.product?.price || 0) * Number(item.quantity || 0), 0);
    return { itemCount, total };
  }, [items]);

  async function updateQuantity(productId, quantity) {
    if (quantity < 1 || quantity > 99) return;
    setBusy(productId); setError(""); setNotice("");
    try {
      const data = await apiRequest(`/cart/${productId}`, {
        method: "PATCH", headers: authHeaders(), body: JSON.stringify({ quantity })
      });
      setItems(Array.isArray(data.items) ? data.items : []);
      setNotice("Cart quantity updated.");
    } catch (err) { setError(err.message); }
    finally { setBusy(""); }
  }

  async function removeItem(productId) {
    setBusy(productId); setError(""); setNotice("");
    try {
      const data = await apiRequest(`/cart/${productId}`, { method: "DELETE", headers: authHeaders() });
      setItems(Array.isArray(data.items) ? data.items : []);
      setNotice("Product removed from your cart.");
    } catch (err) { setError(err.message); }
    finally { setBusy(""); }
  }

  return (
    <section className="content-wrap">
      <div className="page-kicker">YOUR SELECTION</div>
      <h1 className="page-title">Shopping cart</h1>
      <p className="page-subtitle">Your cart is saved to your account. Review your items and update quantities whenever you like.</p>
      {error && <div className="notice error" role="alert">{error}</div>}
      {notice && <div className="notice success" role="status">{notice}</div>}

      {loading ? <div className="loading-state">Loading your cart…</div> : items.length === 0 ? (
        <div className="empty-state">
          <div className="empty-cart-icon">🛒</div>
          <strong>Your cart is waiting for something lovely.</strong>
          <p>Explore the LUX SPACE collection and add products you love.</p>
          <Link className="secondary-button" to="/products">Browse products →</Link>
        </div>
      ) : (
        <div className="cart-layout">
          <div className="cart-main">
            <div className="cart-heading-row"><strong>Your items</strong><span>{summary.itemCount} {summary.itemCount === 1 ? "item" : "items"}</span></div>
            <div className="cart-list">
              {items.map((item) => {
                if (!item.product) return null;
                const product = item.product;
                const id = product._id;
                return (
                  <article className="cart-row" key={id}>
                    <Link to={`/products/${id}`} className="cart-thumb">
                      {product.imageUrl ? <img src={product.imageUrl} alt={product.name} onError={(event) => { event.currentTarget.style.display = "none"; }} /> : <span>✧</span>}
                    </Link>
                    <div className="cart-product-info">
                      <Link to={`/products/${id}`}><strong>{product.name}</strong></Link>
                      <small>{product.category || "General"}</small>
                      <b>{money(product.price)}</b>
                      <span className="cart-line-subtotal">Item total: {money(Number(product.price || 0) * item.quantity)}</span>
                    </div>
                    <div className="cart-actions">
                      <div className="quantity-control" aria-label={`Quantity for ${product.name}`}>
                        <button aria-label="Decrease quantity" disabled={busy === id || item.quantity <= 1} onClick={() => updateQuantity(id, item.quantity - 1)}>−</button>
                        <span>{item.quantity}</span>
                        <button aria-label="Increase quantity" disabled={busy === id || item.quantity >= 99} onClick={() => updateQuantity(id, item.quantity + 1)}>＋</button>
                      </div>
                      <button className="remove-button" disabled={busy === id} onClick={() => removeItem(id)}>{busy === id ? "Updating…" : "Remove"}</button>
                    </div>
                  </article>
                );
              })}
            </div>
            <Link className="continue-shopping-link" to="/products">← Continue shopping</Link>
          </div>

          <aside className="cart-summary">
            <div className="page-kicker">ORDER OVERVIEW</div>
            <h2>Cart summary</h2>
            <div className="summary-line"><span>Products</span><strong>{summary.itemCount}</strong></div>
            <div className="summary-line"><span>Subtotal</span><strong>{money(summary.total)}</strong></div>
            <div className="summary-line"><span>Delivery</span><strong>Calculated later</strong></div>
            <div className="summary-total"><span>Total amount</span><strong>{money(summary.total)}</strong></div>
            <Link className="primary-button checkout-button" to="/checkout">Continue to checkout →</Link><p className="summary-note">Review your delivery details before placing your order. No online payment is collected in this demo.</p>
          </aside>
        </div>
      )}
    </section>
  );
}
