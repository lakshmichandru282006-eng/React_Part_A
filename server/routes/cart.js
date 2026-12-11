const express = require("express");
const mongoose = require("mongoose");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const { authenticateToken } = require("../middleware/auth");
const router = express.Router();

router.use(authenticateToken);
router.use((req, res, next) => req.user.role === "user"
  ? next()
  : res.status(403).json({ message: "Shopping cart is available to customer accounts only" }));

function formatCart(cart) {
  const items = (cart?.items || []).filter((item) => item.product).map((item) => ({
    product: item.product,
    quantity: item.quantity,
    subtotal: Number(item.product.price || 0) * item.quantity
  }));
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const total = items.reduce((sum, item) => sum + item.subtotal, 0);
  return { items, summary: { itemCount, total, currency: "INR" } };
}

async function getPopulatedCart(userId) {
  const cart = await Cart.findOne({ user: userId }).populate("items.product");
  return formatCart(cart);
}

router.get("/", async (req, res) => {
  try { res.json(await getPopulatedCart(req.user.id)); }
  catch (error) { console.error("Cart fetch:", error); res.status(500).json({ message: "Could not load your cart" }); }
});

router.post("/", async (req, res) => {
  try {
    const { productId } = req.body;
    if (!mongoose.isValidObjectId(productId)) return res.status(400).json({ message: "Choose a valid product" });
    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: "Product no longer exists" });

    let cart = await Cart.findOne({ user: req.user.id });
    if (!cart) cart = new Cart({ user: req.user.id, items: [] });
    const existing = cart.items.find((item) => item.product.toString() === productId);
    if (existing) {
      if (existing.quantity >= 99) return res.status(400).json({ message: "Maximum quantity per product is 99" });
      existing.quantity += 1;
    } else cart.items.push({ product: productId, quantity: 1 });
    await cart.save();
    res.status(200).json({ message: "Added to cart", ...(await getPopulatedCart(req.user.id)) });
  } catch (error) { console.error("Add to cart:", error); res.status(500).json({ message: "Could not add this product to your cart" }); }
});

router.patch("/:productId", async (req, res) => {
  try {
    const { productId } = req.params;
    const { quantity } = req.body;
    if (!mongoose.isValidObjectId(productId)) return res.status(400).json({ message: "Invalid product" });
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 99) return res.status(400).json({ message: "Quantity must be between 1 and 99" });
    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) return res.status(404).json({ message: "Cart is empty" });
    const item = cart.items.find((entry) => entry.product.toString() === productId);
    if (!item) return res.status(404).json({ message: "Item not found in your cart" });
    item.quantity = quantity;
    await cart.save();
    res.json(await getPopulatedCart(req.user.id));
  } catch (error) { console.error("Cart update:", error); res.status(500).json({ message: "Could not update cart" }); }
});

router.delete("/:productId", async (req, res) => {
  try {
    const { productId } = req.params;
    if (!mongoose.isValidObjectId(productId)) return res.status(400).json({ message: "Invalid product" });
    const cart = await Cart.findOne({ user: req.user.id });
    if (!cart) return res.json({ items: [], summary: { itemCount: 0, total: 0, currency: "INR" } });
    cart.items = cart.items.filter((item) => item.product.toString() !== productId);
    await cart.save();
    res.json(await getPopulatedCart(req.user.id));
  } catch (error) { console.error("Cart remove:", error); res.status(500).json({ message: "Could not remove item" }); }
});

module.exports = router;
