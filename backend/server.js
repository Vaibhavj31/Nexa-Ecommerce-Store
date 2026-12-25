
const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./config/db");
const productRoutes = require("./routes/productRoutes");
const authRoutes = require("./routes/authRoutes");
const orderRoutes = require("./routes/orderRoutes");
const adminRoutes = require("./routes/adminRoutes");
const reviewRoutes = require("./routes/reviewRoutes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "Nexa E-commerce Backend is Running!" });
});

app.get("/api/health/db", async (req, res) => {
  try {
    await db.query("SELECT 1");
    res.json({ message: "MySQL Database Connected Successfully!" });
  } catch (error) {
    console.log(error);
    res.status(500).json({ message: "Database Connection Failed" });
  }
});

app.use("/api/products", productRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/reviews", reviewRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Nexa server running on port ${PORT}`);
});
