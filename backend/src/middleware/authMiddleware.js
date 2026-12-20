const jwt = require('jsonwebtoken');

const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET && process.env.JWT_SECRET.trim();
  if (!secret) {
    const error = new Error(
      'Authentication is not configured. JWT_SECRET environment variable is missing.'
    );
    error.statusCode = 503;
    throw error;
  }
  return secret;
};

/**
 * Verifies the Bearer JWT token and attaches req.user.
 */
const authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || '';
    if (!authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required. Please sign in to continue.',
      });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Authentication token is missing.',
      });
    }

    const secret = getJwtSecret();
    const decoded = jwt.verify(token, secret);

    req.user = {
      id: decoded.sub,
      name: decoded.name,
      email: decoded.email,
      role: decoded.role,
      studentRecordId: decoded.studentRecordId ?? null,
    };

    return next();
  } catch (error) {
    if (error.statusCode === 503) {
      return next(error);
    }
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired authentication token.',
    });
  }
};

/**
 * Restricts route access to specified user roles.
 */
const authorizeRoles = (...allowedRoles) => (req, res, next) => {
  if (!req.user || !allowedRoles.includes(req.user.role)) {
    return res.status(403).json({
      success: false,
      message: 'Forbidden. You do not have permission to perform this action.',
    });
  }
  return next();
};

/**
 * Ensures admins can access any student's documents, while student accounts
 * can only read their own student record's documents.
 */
const authorizeStudentDocumentRead = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required.',
    });
  }

  if (req.user.role === 'admin') {
    return next();
  }

  const targetStudentId = Number(req.params.id);
  if (
    req.user.role === 'student' &&
    req.user.studentRecordId &&
    Number(req.user.studentRecordId) === targetStudentId
  ) {
    return next();
  }

  return res.status(403).json({
    success: false,
    message: 'Forbidden. You are not authorized to access another student’s documents.',
  });
};

module.exports = {
  getJwtSecret,
  authenticate,
  authorizeRoles,
  authorizeStudentDocumentRead,
};
