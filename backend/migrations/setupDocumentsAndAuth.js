const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const bcrypt = require('bcryptjs');
const { pool } = require('../src/config/db');

/**
 * Safely creates or upgrades the users and student_documents tables without
 * deleting existing student records or document metadata.
 * Optionally bootstraps the initial admin user if ADMIN_EMAIL and ADMIN_PASSWORD are set.
 */
const setupDocumentsAndAuth = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(150) NOT NULL UNIQUE,
        password_hash VARCHAR(255) NOT NULL,
        role ENUM('admin', 'student') NOT NULL DEFAULT 'student',
        student_record_id INT NULL UNIQUE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT fk_users_student_record
          FOREIGN KEY (student_record_id) REFERENCES students(id)
          ON DELETE SET NULL
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS student_documents (
        id INT AUTO_INCREMENT PRIMARY KEY,
        student_id INT NOT NULL,
        document_category ENUM('personal_proofs', 'certificates', 'academic_marksheets') NOT NULL,
        document_type VARCHAR(100) NOT NULL,
        document_title VARCHAR(150) NOT NULL,
        description TEXT NULL,
        document_status ENUM('Uploaded', 'Verified', 'Pending', 'Rejected') NOT NULL DEFAULT 'Uploaded',
        original_filename VARCHAR(255) NOT NULL,
        mime_type VARCHAR(100) NOT NULL,
        file_size INT UNSIGNED NOT NULL,
        file_data LONGBLOB NOT NULL,
        uploaded_by INT NULL,
        uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_student_documents_student_id (student_id),
        INDEX idx_student_documents_category (document_category),
        INDEX idx_student_documents_status (document_status),
        INDEX idx_student_documents_uploaded_at (uploaded_at),
        CONSTRAINT fk_student_documents_student
          FOREIGN KEY (student_id) REFERENCES students(id)
          ON DELETE CASCADE,
        CONSTRAINT fk_student_documents_uploaded_by
          FOREIGN KEY (uploaded_by) REFERENCES users(id)
          ON DELETE SET NULL
      )
    `);

    // Safely upgrade pre-existing student_documents tables without losing rows
    const [fileDataCols] = await pool.query(
      "SHOW COLUMNS FROM student_documents LIKE 'file_data'"
    );
    if (fileDataCols.length === 0) {
      await pool.query(
        'ALTER TABLE student_documents ADD COLUMN file_data LONGBLOB NOT NULL AFTER file_size'
      );
      console.log('Added file_data LONGBLOB column to existing student_documents table.');
    }

    const [storageKeyCols] = await pool.query(
      "SHOW COLUMNS FROM student_documents LIKE 'storage_key'"
    );
    if (storageKeyCols.length > 0 && storageKeyCols[0].Null === 'NO') {
      await pool.query(
        'ALTER TABLE student_documents MODIFY COLUMN storage_key VARCHAR(500) NULL'
      );
      console.log('Updated legacy storage_key column to nullable for backwards compatibility.');
    }

    console.log('Database tables users and student_documents are ready.');

    const adminEmail = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD;
    const adminName = process.env.ADMIN_NAME?.trim() || 'System Administrator';

    if (adminEmail && adminPassword) {
      if (adminPassword.length < 8) {
        console.warn('Skipping admin bootstrap: ADMIN_PASSWORD must be at least 8 characters.');
      } else {
        const [existing] = await pool.query('SELECT id FROM users WHERE email = ?', [adminEmail]);
        if (existing.length === 0) {
          const passwordHash = await bcrypt.hash(adminPassword, 12);
          await pool.query(
            `INSERT INTO users (name, email, password_hash, role)
             VALUES (?, ?, ?, 'admin')`,
            [adminName, adminEmail, passwordHash]
          );
          console.log('Initial administrator account created.');
        } else {
          console.log('Administrator account already exists.');
        }
      }
    } else {
      console.log('ADMIN_EMAIL or ADMIN_PASSWORD not set; skipping admin bootstrap.');
    }
  } catch (error) {
    console.error('Migration failed:', error.message || error.code || String(error));
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
};

if (require.main === module) {
  setupDocumentsAndAuth();
}

module.exports = { setupDocumentsAndAuth };
