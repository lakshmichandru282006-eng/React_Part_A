const express = require("express");
const mongoose = require("mongoose");
const Cart = require("../models/Cart");
const Order = require("../models/Order");
const { authenticateToken, requireAdmin } = require("../middleware/auth");
const router = express.Router();
router.use(authenticateToken);

const statuses = ["Placed", "Processing", "Shipped", "Delivered", "Cancelled"];
const clean = (v) => String(v || "").trim();

router.post("/", async (req, res) => {
  try {
    if (req.user.role !== "user") return res.status(403).json({ message: "Only customer accounts can place orders" });
    const customer = {
      name: clean(req.body.customer?.name),
      email: clean(req.body.customer?.email).toLowerCase(),
      phone: clean(req.body.customer?.phone)
    };
    const a = req.body.deliveryAddress || {};
    const deliveryAddress = {
      line1: clean(a.line1), line2: clean(a.line2), city: clean(a.city),
      state: clean(a.state), postalCode: clean(a.postalCode), country: clean(a.country) || "India"
    };
    if (!customer.name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customer.email) || !customer.phone)
      return res.status(400).json({ message: "Enter a valid name, email and phone number" });
    if (!deliveryAddress.line1 || !deliveryAddress.city || !deliveryAddress.state || !deliveryAddress.postalCode || !deliveryAddress.country)
      return res.status(400).json({ message: "Complete all required delivery address fields" });

    const cart = await Cart.findOne({ user: req.user.id }).populate("items.product");
    const validItems = (cart?.items || []).filter(i => i.product);
    if (!validItems.length) return res.status(400).json({ message: "Your cart is empty" });
    const items = validItems.map(i => ({
      product: i.product._id, name: i.product.name, imageUrl: i.product.imageUrl || "",
      price: Number(i.product.price), quantity: i.quantity,
      subtotal: Number(i.product.price) * i.quantity
    }));
    const itemCount = items.reduce((s, i) => s + i.quantity, 0);
    const subtotal = items.reduce((s, i) => s + i.subtotal, 0);
    const deliveryFee = 0;
    const orderNumber = `LUX-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2,6).toUpperCase()}`;
    const order = await Order.create({
      orderNumber, user: req.user.id, customer, deliveryAddress, items,
      itemCount, subtotal, deliveryFee, total: subtotal, status: "Placed"
    });
    await Cart.updateOne({ user: req.user.id }, { $set: { items: [] } });
    res.status(201).json({ message: "Order placed successfully", order });
  } catch (e) { console.error("Place order:", e); res.status(500).json({ message: "Could not place your order" }); }
});

router.get("/", async (req, res) => {
  try {
    const query = req.user.role === "admin" ? {} : { user: req.user.id };
    const orders = await Order.find(query).populate("user", "name email").sort({ createdAt: -1 });
    res.json(orders);
  } catch (e) { res.status(500).json({ message: "Could not load orders" }); }
});

router.get("/:id", async (req, res) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid order ID" });
    const order = await Order.findById(req.params.id).populate("user", "name email");
    if (!order) return res.status(404).json({ message: "Order not found" });
    if (req.user.role !== "admin" && order.user._id.toString() !== req.user.id)
      return res.status(403).json({ message: "You cannot access this order" });
    res.json(order);
  } catch (e) { res.status(500).json({ message: "Could not load order" }); }
});

router.patch("/:id/status", requireAdmin, async (req, res) => {
  try {
    const status = clean(req.body.status);
    if (!statuses.includes(status)) return res.status(400).json({ message: "Choose a valid order status" });
    const order = await Order.findByIdAndUpdate(req.params.id, { status }, { new: true, runValidators: true }).populate("user", "name email");
    if (!order) return res.status(404).json({ message: "Order not found" });
    res.json({ message: "Order status updated", order });
  } catch (e) { res.status(500).json({ message: "Could not update order status" }); }
});
module.exports = router;
