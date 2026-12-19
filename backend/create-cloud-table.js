require('dotenv').config({ path: require('path').join(__dirname, '.env') });

if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL is missing. Cloud setup cancelled.');
  process.exit(1);
}

const { pool } = require('./src/config/db');

const createTable = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS students (
        id INT AUTO_INCREMENT PRIMARY KEY,
        student_id VARCHAR(50) NOT NULL UNIQUE,
        full_name VARCHAR(100) NOT NULL,
        email VARCHAR(150) NOT NULL UNIQUE,
        phone VARCHAR(20) NOT NULL,
        gender VARCHAR(20),
        department VARCHAR(100),
        academic_year VARCHAR(50),
        address TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
          ON UPDATE CURRENT_TIMESTAMP
      )
    `);

    console.log('Cloud students table created or already exists.');

    const [columns] = await pool.query('DESCRIBE students');
    console.table(columns);
  } catch (error) {
    console.error('Cloud table setup failed:', error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
};

createTable();
