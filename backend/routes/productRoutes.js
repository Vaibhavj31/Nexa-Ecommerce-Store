
const express = require("express");
const router = express.Router();
const db = require("../config/db");

router.get("/", async (req, res) => {
  try {
    const [products] = await db.query(
      `SELECT p.*,
        COALESCE(AVG(r.rating),0) AS average_rating,
        COUNT(r.id) AS review_count
       FROM products p
       LEFT JOIN reviews r ON p.id = r.product_id
       GROUP BY p.id
       ORDER BY p.id DESC`
    );

    res.json(products);
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Failed to fetch products" });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const [products] = await db.query(
      `SELECT p.*,
        COALESCE(AVG(r.rating),0) AS average_rating,
        COUNT(r.id) AS review_count
       FROM products p
       LEFT JOIN reviews r ON p.id = r.product_id
       WHERE p.id = ?
       GROUP BY p.id`,
      [req.params.id]
    );

    if (!products.length) {
      return res.status(404).json({ message: "Product not found" });
    }

    const [reviews] = await db.query(
      `SELECT r.id,r.rating,r.comment,r.created_at,u.name
       FROM reviews r
       JOIN users u ON r.user_id = u.id
       WHERE r.product_id = ?
       ORDER BY r.created_at DESC`,
      [req.params.id]
    );

    res.json({ product: products[0], reviews });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Failed to fetch product details" });
  }
});

module.exports = router;
