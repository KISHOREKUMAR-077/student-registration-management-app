const express = require('express');
const { login, getMe, createUser } = require('../controllers/authController');
const { authenticate, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

// POST /api/auth/login - Sign in and receive JWT
router.post('/login', login);

// GET /api/auth/me - Retrieve current authenticated user
router.get('/me', authenticate, getMe);

// POST /api/auth/users - Create admin or student user account (Admin only)
router.post('/users', authenticate, authorizeRoles('admin'), createUser);

module.exports = router;
