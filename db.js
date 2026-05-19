// ============================================
// Database Connection - PostgreSQL using `pg`
// ============================================

const { Pool } = require("pg");
require("dotenv").config();

// Create a connection pool to PostgreSQL
const pool = new Pool({
  host: process.env.DB_HOST || "localhost",
  port: process.env.DB_PORT || 5432,
  user: process.env.DB_USER || "postgres",
  password: process.env.DB_PASSWORD || "postgres",
  database: process.env.DB_NAME || "app_db",
  // Limit connections to avoid overwhelming the database
  max: 20,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 2000,
});

// Test the database connection
pool.query("SELECT NOW()", (err, res) => {
  if (err) {
    console.error("❌ Database connection failed:", err.message);
  } else {
    console.log("✅ Database connected at:", res.rows[0].now);
  }
});

// Export a query helper for cleaner code
// Usage: const result = await query('SELECT * FROM users WHERE id = $1', [userId]);
const query = (text, params) => pool.query(text, params);

module.exports = { pool, query };
