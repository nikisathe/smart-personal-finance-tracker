// db.js
import mysql from "mysql2";
import dotenv from "dotenv";

dotenv.config();

const db = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASS,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT,
  ssl: { rejectUnauthorized: false }, // Needed for FreeDB/PlanetScale
  connectionLimit: 10,
});

// Test connection once
db.getConnection((err, connection) => {
  if (err) {
    console.error("❌ DB connection error:", err.message);
  } else {
    console.log("✅ Connected to MySQL!");
    connection.release();
  }
});

// Export promise-based pool
export default db.promise();
