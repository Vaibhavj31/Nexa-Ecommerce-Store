
const express = require("express");
const router = express.Router();
const db = require("../config/db");
const adminMiddleware = require("../middleware/adminMiddleware");

router.use(adminMiddleware);

router.get("/stats", async (req, res) => {
  try {
    const [[products]] = await db.query(
      "SELECT COUNT(*) AS total FROM products"
    );
    const [[customers]] = await db.query(
      "SELECT COUNT(*) AS total FROM users WHERE role='customer'"
    );
    const [[orders]] = await db.query(
      "SELECT COUNT(*) AS total FROM orders"
    );
    const [[sales]] = await db.query(
      "SELECT COALESCE(SUM(total_amount),0) AS total FROM orders WHERE status != 'cancelled'"
    );

    res.json({
      products: products.total,
      customers: customers.total,
      orders: orders.total,
      sales: Number(sales.total)
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Unable to load dashboard" });
  }
});

router.get("/orders", async (req, res) => {
  try {
    const [orders] = await db.query(
      `SELECT o.*,u.name AS customer_name,u.email
       FROM orders o
       JOIN users u ON o.user_id=u.id
       ORDER BY o.created_at DESC`
    );

    res.json(orders);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Unable to load orders" });
  }
});

router.patch("/orders/:id", async (req, res) => {
  try {
    const allowed = ["pending", "processing", "shipped", "delivered", "cancelled"];
    const status = String(req.body.status || "").toLowerCase();

    if (!allowed.includes(status)) {
      return res.status(400).json({ message: "Invalid order status" });
    }

    const [result] = await db.query(
      "UPDATE orders SET status=? WHERE id=?",
      [status, req.params.id]
    );

    if (!result.affectedRows) {
      return res.status(404).json({ message: "Order not found" });
    }

    res.json({ message: "Order status updated", status });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Unable to update order" });
  }
});

router.post("/products", async (req, res) => {
  try {
    const { name, description, price, stock, image_url } = req.body;

    if (!name || !Number.isFinite(Number(price)) || Number(price) < 0 ||
        !Number.isInteger(Number(stock)) || Number(stock) < 0) {
      return res.status(400).json({ message: "Provide valid product details" });
    }

    const [result] = await db.query(
      `INSERT INTO products (name,description,price,stock,image_url)
       VALUES (?,?,?,?,?)`,
      [name.trim(), description || "", Number(price), Number(stock), image_url || null]
    );

    res.status(201).json({ message: "Product added", id: result.insertId });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Unable to add product" });
  }
});

router.put("/products/:id", async (req, res) => {
  try {
    const { name, description, price, stock, image_url } = req.body;

    if (!name || !Number.isFinite(Number(price)) || Number(price) < 0 ||
        !Number.isInteger(Number(stock)) || Number(stock) < 0) {
      return res.status(400).json({ message: "Provide valid product details" });
    }

    const [result] = await db.query(
      `UPDATE products
       SET name=?,description=?,price=?,stock=?,image_url=?
       WHERE id=?`,
      [name.trim(), description || "", Number(price), Number(stock), image_url || null, req.params.id]
    );

    if (!result.affectedRows) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json({ message: "Product updated successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Unable to update product" });
  }
});

router.delete("/products/:id", async (req, res) => {
  try {
    const [result] = await db.query(
      "DELETE FROM products WHERE id=?",
      [req.params.id]
    );

    if (!result.affectedRows) {
      return res.status(404).json({ message: "Product not found" });
    }

    res.json({ message: "Product deleted successfully" });
  } catch (error) {
    console.log(error);
    res.status(400).json({
      message: "Product cannot be deleted if it appears in an existing order or review."
    });
  }
});

module.exports = router;
