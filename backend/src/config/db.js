const mysql = require('mysql2/promise');

// Create a MySQL connection pool using environment variables
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'student_management',
  allowPublicKeyRetrieval: true,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

/**
 * Verifies connectivity to the MySQL database.
 * Logs a clear status message without crashing the server during initial setup.
 */
const testConnection = async () => {
  try {
    const connection = await pool.getConnection();
    console.log('MySQL database connected successfully.');
    connection.release();
    return true;
  } catch (error) {
    const details = error.message || error.code || String(error);
    console.warn(`MySQL connection check failed: ${details}`);
    return false;
  }
};

module.exports = {
  pool,
  testConnection,
};
