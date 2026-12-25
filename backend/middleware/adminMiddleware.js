
const authMiddleware = require("./authMiddleware");
const db = require("../config/db");

const adminMiddleware = [
  authMiddleware,
  async (req, res, next) => {
    try {
      const [users] = await db.query(
        "SELECT role FROM users WHERE id = ?",
        [req.user.userId]
      );

      if (!users.length || users[0].role !== "admin") {
        return res.status(403).json({ message: "Admin access required" });
      }

      next();
    } catch (error) {
      res.status(500).json({ message: "Unable to verify admin access" });
    }
  }
];

module.exports = adminMiddleware;
