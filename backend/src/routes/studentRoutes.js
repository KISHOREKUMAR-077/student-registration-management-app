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

module.exports = router;
