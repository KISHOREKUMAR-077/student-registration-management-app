const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');
const { getJwtSecret } = require('../middleware/authMiddleware');

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const VALID_ROLES = ['admin', 'student'];

const formatUserResponse = (user) => ({
  id: user.id,
  name: user.name,
  email: user.email,
  role: user.role,
  studentRecordId: user.student_record_id ?? null,
});

/**
 * @desc    Authenticate user (admin or student) and issue JWT
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = async (req, res, next) => {
  try {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email and password are required.',
      });
    }

    const [rows] = await pool.query(
      'SELECT id, name, email, password_hash, role, student_record_id FROM users WHERE email = ?',
      [email]
    );

    if (rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const user = rows[0];
    const passwordMatches = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatches) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.',
      });
    }

    const secret = getJwtSecret();
    const token = jwt.sign(
      {
        sub: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        studentRecordId: user.student_record_id ?? null,
      },
      secret,
      { expiresIn: process.env.JWT_EXPIRES_IN || '8h' }
    );

    return res.status(200).json({
      success: true,
      message: 'Signed in successfully.',
      token,
      user: formatUserResponse(user),
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Get current authenticated user profile
 * @route   GET /api/auth/me
 * @access  Private
 */
const getMe = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, email, role, student_record_id FROM users WHERE id = ?',
      [req.user.id]
    );

    if (rows.length === 0) {
      return res.status(401).json({
        success: false,
        message: 'Authenticated user account no longer exists.',
      });
    }

    return res.status(200).json({
      success: true,
      user: formatUserResponse(rows[0]),
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Create a user account (admin or student linked to a student record)
 * @route   POST /api/auth/users
 * @access  Private (Admin only)
 */
const createUser = async (req, res, next) => {
  try {
    const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim().toLowerCase() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';
    const role = typeof req.body?.role === 'string' ? req.body.role.trim().toLowerCase() : 'student';
    const studentRecordId = req.body?.studentRecordId ? Number(req.body.studentRecordId) : null;

    if (!name || !email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Name, email, and password are required.',
      });
    }

    if (!EMAIL_REGEX.test(email)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid email address format.',
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 8 characters long.',
      });
    }

    if (!VALID_ROLES.includes(role)) {
      return res.status(400).json({
        success: false,
        message: 'Role must be either admin or student.',
      });
    }

    if (role === 'student') {
      if (!Number.isInteger(studentRecordId) || studentRecordId <= 0) {
        return res.status(400).json({
          success: false,
          message: 'A valid numeric studentRecordId is required for student accounts.',
        });
      }

      const [studentRows] = await pool.query('SELECT id FROM students WHERE id = ?', [
        studentRecordId,
      ]);
      if (studentRows.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'Referenced student record was not found.',
        });
      }
    }

    const passwordHash = await bcrypt.hash(password, 12);

    const [result] = await pool.query(
      `INSERT INTO users (name, email, password_hash, role, student_record_id)
       VALUES (?, ?, ?, ?, ?)`,
      [name, email, passwordHash, role, role === 'student' ? studentRecordId : null]
    );

    const [createdRows] = await pool.query(
      'SELECT id, name, email, role, student_record_id FROM users WHERE id = ?',
      [result.insertId]
    );

    return res.status(201).json({
      success: true,
      message: 'User account created successfully.',
      user: formatUserResponse(createdRows[0]),
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        message: 'An account with this email or linked student record already exists.',
      });
    }
    return next(error);
  }
};

module.exports = {
  login,
  getMe,
  createUser,
};
