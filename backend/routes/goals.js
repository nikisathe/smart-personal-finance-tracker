import express from "express";
import db from "../db.js";

const router = express.Router();

// Create a new goal
router.post("/add", async (req, res) => {
  const { userId, title, target, targetDate } = req.body;
  if (!userId || !title || !target || !targetDate) {
    return res.status(400).json({ error: "Missing fields" });
  }

  try {
    const [result] = await db.query(
      "INSERT INTO goals (user_id, title, target, target_date) VALUES (?, ?, ?, ?)",
      [userId, title, target, targetDate]
    );
    res.status(201).json({ message: "Goal created successfully", id: result.insertId });
  } catch (err) {
    console.error("❌ Error adding goal:", err.message);
    res.status(500).json({ error: "Server error", details: err.message });
  }
});

// Get all goals with progress and achieved status
router.get("/:userId", async (req, res) => {
  const { userId } = req.params;

  try {
    const updateQuery = `
      UPDATE goals g
      LEFT JOIN (
        SELECT category AS title, SUM(amount) AS saved
        FROM transactions
        WHERE user_id = ? AND type='income'
        GROUP BY category
      ) t ON g.title = t.title
      SET g.saved = COALESCE(t.saved, 0),
          g.achieved = CASE WHEN COALESCE(t.saved, 0) >= g.target THEN TRUE ELSE FALSE END
      WHERE g.user_id = ?`;

    await db.query(updateQuery, [userId, userId]);

    const [goals] = await db.query(
      "SELECT * FROM goals WHERE user_id = ? ORDER BY target_date ASC",
      [userId]
    );

    res.json(goals);
  } catch (err) {
    console.error("❌ Error fetching goals:", err.message);
    res.status(500).json({ error: "Server error", details: err.message });
  }
});

// Delete a goal
router.delete("/delete/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const [result] = await db.query("DELETE FROM goals WHERE id = ?", [id]);
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Goal not found" });
    }
    res.json({ message: "Goal deleted successfully" });
  } catch (err) {
    console.error("❌ Error deleting goal:", err.message);
    res.status(500).json({ error: "Server error", details: err.message });
  }
});

export default router;
