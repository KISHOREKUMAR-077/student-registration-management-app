const express = require('express');
const {
  createStudent,
  getAllStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
} = require('../controllers/studentController');
const {
  validateStudentIdParam,
  validateStudentBody,
} = require('../middleware/validateStudent');
const {
  uploadStudentDocuments,
  getStudentDocuments,
} = require('../controllers/documentController');
const {
  authenticate,
  authorizeRoles,
  authorizeStudentDocumentRead,
} = require('../middleware/authMiddleware');
const { uploadDocumentFiles } = require('../middleware/uploadDocument');

const router = express.Router();

// POST /api/students - Register a new student
router.post('/', validateStudentBody, createStudent);

// GET /api/students - Retrieve all registered students
router.get('/', getAllStudents);

// GET /api/students/:id - Retrieve a single student
router.get('/:id', validateStudentIdParam, getStudentById);

// PUT /api/students/:id - Update existing student information
router.put('/:id', validateStudentIdParam, validateStudentBody, updateStudent);

// DELETE /api/students/:id - Delete a student
router.delete('/:id', validateStudentIdParam, deleteStudent);

// POST /api/students/:id/documents - Upload one or more student documents (Admin only)
router.post(
  '/:id/documents',
  authenticate,
  authorizeRoles('admin'),
  uploadDocumentFiles,
  uploadStudentDocuments
);

// GET /api/students/:id/documents - List documents for a student (Admin or owning Student)
router.get(
  '/:id/documents',
  authenticate,
  authorizeStudentDocumentRead,
  getStudentDocuments
);

module.exports = router;
