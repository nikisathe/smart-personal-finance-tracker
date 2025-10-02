import express from "express";
import db from "../db.js";

const router = express.Router();

// Add a transaction
router.post("/add", async (req, res) => {
  const { userId, type, amount, category, description, date } = req.body;

  if (!userId || !type || !amount || !category || !date) {
    return res.status(400).json({ error: "Missing fields" });
  }

  try {
    const [result] = await db.query(
      `INSERT INTO transactions 
       (user_id, type, amount, category, description, date) 
       VALUES (?, ?, ?, ?, ?, ?)`,
      [userId, type, amount, category, description || "", date]
    );

    res.status(201).json({ message: "Transaction added", id: result.insertId });
  } catch (err) {
    console.error("❌ Error adding transaction:", err.message);
    res.status(500).json({ error: "Server error", details: err.message });
  }
});

// Get all transactions for a user
router.get("/:userId", async (req, res) => {
  const { userId } = req.params;
  try {
    const [rows] = await db.query(
      "SELECT * FROM transactions WHERE user_id = ? ORDER BY date DESC",
      [userId]
    );
    res.json(rows);
  } catch (err) {
    console.error("❌ Error fetching transactions:", err.message);
    res.status(500).json({ error: "Server error", details: err.message });
  }
});

// Delete a transaction
router.delete("/delete/:id", async (req, res) => {
  const { id } = req.params;

  try {
    const [result] = await db.query("DELETE FROM transactions WHERE id = ?", [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Transaction not found" });
    }

    res.json({ message: "Deleted successfully" });
  } catch (err) {
    console.error("❌ Error deleting transaction:", err.message);
    res.status(500).json({ error: "Server error", details: err.message });
  }
});

// Update a transaction
router.put("/edit/:id", async (req, res) => {
  const { id } = req.params;
  const { amount, category, description, date } = req.body;

  try {
    const [result] = await db.query(
      `UPDATE transactions 
       SET amount = ?, category = ?, description = ?, date = ? 
       WHERE id = ?`,
      [amount, category, description, date, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Transaction not found" });
    }

    res.json({ message: "Updated successfully" });
  } catch (err) {
    console.error("❌ Error updating transaction:", err.message);
    res.status(500).json({ error: "Server error", details: err.message });
  }
});

export default router;
