
const express = require("express");
const router = express.Router();
const db = require("../config/db");
const authMiddleware = require("../middleware/authMiddleware");

router.post("/:productId", authMiddleware, async (req, res) => {
  try {
    const rating = Number(req.body.rating);
    const comment = String(req.body.comment || "").trim();
    const productId = Number(req.params.productId);

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ message: "Rating must be between 1 and 5" });
    }

    if (!comment) {
      return res.status(400).json({ message: "Please write a review" });
    }

    const [products] = await db.query(
      "SELECT id FROM products WHERE id = ?",
      [productId]
    );

    if (!products.length) {
      return res.status(404).json({ message: "Product not found" });
    }

    await db.query(
      `INSERT INTO reviews (user_id,product_id,rating,comment)
       VALUES (?,?,?,?)
       ON DUPLICATE KEY UPDATE rating=VALUES(rating),comment=VALUES(comment)`,
      [req.user.userId, productId, rating, comment]
    );

    res.status(201).json({ message: "Review saved successfully" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Unable to save review" });
  }
});

module.exports = router;
