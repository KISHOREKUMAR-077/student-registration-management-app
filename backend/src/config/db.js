const mysql = require('mysql2/promise');

/**
 * Builds the mysql2 pool configuration from DATABASE_URL (cloud) or local DB_* env vars.
 */
const createPoolConfig = () => {
  const baseOptions = {
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
  };

  const databaseUrl = process.env.DATABASE_URL && process.env.DATABASE_URL.trim();
  if (databaseUrl) {
    const dbUrl = new URL(databaseUrl);
    return {
      host: dbUrl.hostname,
      port: Number(dbUrl.port) || 3306,
      user: decodeURIComponent(dbUrl.username),
      password: decodeURIComponent(dbUrl.password),
      database: decodeURIComponent(dbUrl.pathname.replace(/^\//, '')),
      ssl: {},
      ...baseOptions,
    };
  }

  return {
    host: process.env.DB_HOST || 'localhost',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'student_management',
    allowPublicKeyRetrieval: true,
    ...baseOptions,
  };
};

// Create a MySQL connection pool using environment variables
const pool = mysql.createPool(createPoolConfig());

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
