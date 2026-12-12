const { pool } = require('../config/db');

const STUDENT_COLUMNS = `
  id,
  student_id,
  full_name,
  email,
  phone,
  gender,
  department,
  academic_year,
  address,
  created_at,
  updated_at
`;

/**
 * Checks whether student_id or email is already used by another record.
 * Returns a conflict message if a duplicate exists, otherwise null.
 */
const findDuplicateConflict = async ({ student_id, email, excludeId = null }) => {
  const query = excludeId
    ? 'SELECT id, student_id, email FROM students WHERE (student_id = ? OR email = ?) AND id <> ?'
    : 'SELECT id, student_id, email FROM students WHERE student_id = ? OR email = ?';

  const params = excludeId ? [student_id, email, excludeId] : [student_id, email];
  const [rows] = await pool.query(query, params);

  if (rows.length === 0) {
    return null;
  }

  const duplicateStudentId = rows.some((row) => row.student_id === student_id);
  const duplicateEmail = rows.some((row) => row.email.toLowerCase() === email.toLowerCase());

  if (duplicateStudentId && duplicateEmail) {
    return 'A student with this student_id and email already exists.';
  }
  if (duplicateStudentId) {
    return 'A student with this student_id already exists.';
  }
  return 'A student with this email already exists.';
};

/**
 * @desc    Register a new student
 * @route   POST /api/students
 * @access  Public
 */
const createStudent = async (req, res, next) => {
  try {
    const {
      student_id,
      full_name,
      email,
      phone,
      gender,
      department,
      academic_year,
      address,
    } = req.validatedStudent;

    const conflictMessage = await findDuplicateConflict({ student_id, email });
    if (conflictMessage) {
      return res.status(409).json({
        success: false,
        message: conflictMessage,
      });
    }

    const [result] = await pool.query(
      `INSERT INTO students (
        student_id, full_name, email, phone, gender, department, academic_year, address
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [student_id, full_name, email, phone, gender, department, academic_year, address]
    );

    const [rows] = await pool.query(
      `SELECT ${STUDENT_COLUMNS} FROM students WHERE id = ?`,
      [result.insertId]
    );

    res.status(201).json({
      success: true,
      message: 'Student registered successfully.',
      data: rows[0],
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        message: 'A student with this student_id or email already exists.',
      });
    }
    next(error);
  }
};

/**
 * @desc    Retrieve all registered students
 * @route   GET /api/students
 * @access  Public
 */
const getAllStudents = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT ${STUDENT_COLUMNS} FROM students ORDER BY id DESC`
    );

    res.status(200).json({
      success: true,
      count: rows.length,
      data: rows,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Retrieve a single student by numeric ID
 * @route   GET /api/students/:id
 * @access  Public
 */
const getStudentById = async (req, res, next) => {
  try {
    const [rows] = await pool.query(
      `SELECT ${STUDENT_COLUMNS} FROM students WHERE id = ?`,
      [req.studentRecordId]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Student not found.',
      });
    }

    res.status(200).json({
      success: true,
      data: rows[0],
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update existing student information
 * @route   PUT /api/students/:id
 * @access  Public
 */
const updateStudent = async (req, res, next) => {
  try {
    const id = req.studentRecordId;
    const {
      student_id,
      full_name,
      email,
      phone,
      gender,
      department,
      academic_year,
      address,
    } = req.validatedStudent;

    const [existingRows] = await pool.query(
      'SELECT id FROM students WHERE id = ?',
      [id]
    );

    if (existingRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Student not found.',
      });
    }

    const conflictMessage = await findDuplicateConflict({
      student_id,
      email,
      excludeId: id,
    });

    if (conflictMessage) {
      return res.status(409).json({
        success: false,
        message: conflictMessage,
      });
    }

    await pool.query(
      `UPDATE students
       SET student_id = ?,
           full_name = ?,
           email = ?,
           phone = ?,
           gender = ?,
           department = ?,
           academic_year = ?,
           address = ?
       WHERE id = ?`,
      [student_id, full_name, email, phone, gender, department, academic_year, address, id]
    );

    const [updatedRows] = await pool.query(
      `SELECT ${STUDENT_COLUMNS} FROM students WHERE id = ?`,
      [id]
    );

    res.status(200).json({
      success: true,
      message: 'Student updated successfully.',
      data: updatedRows[0],
    });
  } catch (error) {
    if (error.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({
        success: false,
        message: 'A student with this student_id or email already exists.',
      });
    }
    next(error);
  }
};

/**
 * @desc    Delete a student by numeric ID
 * @route   DELETE /api/students/:id
 * @access  Public
 */
const deleteStudent = async (req, res, next) => {
  try {
    const [result] = await pool.query(
      'DELETE FROM students WHERE id = ?',
      [req.studentRecordId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Student not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Student deleted successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createStudent,
  getAllStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
};
