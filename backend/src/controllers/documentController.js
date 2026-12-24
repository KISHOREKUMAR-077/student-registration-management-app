const { pool } = require('../config/db');
const {
  VALID_CATEGORY_KEYS,
  VALID_DOCUMENT_STATUSES,
  isValidCategory,
  isValidDocumentTypeForCategory,
} = require('../constants/documentCategories');
const { sanitizeFilename } = require('../middleware/uploadDocument');

// Explicitly exclude file_data LONGBLOB from all metadata/list queries
const SAFE_DOC_FIELDS = `
  d.id,
  d.student_id,
  d.document_category,
  d.document_type,
  d.document_title,
  d.description,
  d.document_status,
  d.original_filename,
  d.mime_type,
  d.file_size,
  d.uploaded_by,
  d.uploaded_at,
  d.updated_at
`;

const cleanString = (value) => (typeof value === 'string' ? value.trim() : '');

const parsePositiveInt = (value) => {
  if (!/^\d+$/.test(String(value || ''))) return null;
  const num = Number(value);
  return Number.isInteger(num) && num > 0 ? num : null;
};

const canReadDocument = (user, studentRecordId) => {
  if (!user) return false;
  if (user.role === 'admin') return true;
  return (
    user.role === 'student' &&
    user.studentRecordId &&
    Number(user.studentRecordId) === Number(studentRecordId)
  );
};

const buildStudentDocumentSummary = (docs) => {
  const counts = {
    totalDocuments: docs.length,
    personalProofs: 0,
    certificates: 0,
    marksheets: 0,
    pendingDocuments: 0,
  };

  for (const doc of docs) {
    if (doc.document_category === 'personal_proofs') counts.personalProofs += 1;
    if (doc.document_category === 'certificates') counts.certificates += 1;
    if (doc.document_category === 'academic_marksheets') counts.marksheets += 1;
    if (doc.document_status === 'Pending') counts.pendingDocuments += 1;
  }

  const missingCategories = [];
  if (counts.personalProofs === 0) missingCategories.push('personal_proofs');
  if (counts.certificates === 0) missingCategories.push('certificates');
  if (counts.marksheets === 0) missingCategories.push('academic_marksheets');

  return {
    ...counts,
    missingCategories,
    missingCount: missingCategories.length,
  };
};

/**
 * Shared binary streaming helper for view (inline) and download (attachment).
 */
const streamDocumentBinary = async (req, res, next, disposition) => {
  try {
    const documentId = parsePositiveInt(req.params.documentId);
    if (!documentId) {
      return res.status(400).json({
        success: false,
        message: 'Invalid documentId parameter. It must be a positive integer.',
      });
    }

    const [rows] = await pool.query(
      `SELECT id, student_id, original_filename, mime_type, file_size, file_data
       FROM student_documents
       WHERE id = ?`,
      [documentId]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Document not found.',
      });
    }

    const doc = rows[0];
    if (!canReadDocument(req.user, doc.student_id)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You are not authorized to access this document.',
      });
    }

    if (!doc.file_data || !Buffer.isBuffer(doc.file_data)) {
      return res.status(404).json({
        success: false,
        message: 'Document file content is not available.',
      });
    }

    const safeName = sanitizeFilename(doc.original_filename);
    res.setHeader('Content-Type', doc.mime_type);
    res.setHeader('Content-Length', doc.file_data.length);
    res.setHeader('Content-Disposition', `${disposition}; filename="${safeName}"`);
    res.setHeader('Cache-Control', 'private, no-store');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Access-Control-Expose-Headers', 'Content-Disposition');

    return res.status(200).send(doc.file_data);
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Upload one or more documents for a student into MySQL LONGBLOB
 * @route   POST /api/students/:id/documents
 * @access  Private (Admin)
 */
const uploadStudentDocuments = async (req, res, next) => {
  try {
    const studentId = parsePositiveInt(req.params.id);
    if (!studentId) {
      return res.status(400).json({
        success: false,
        message: 'Invalid student ID parameter. It must be a positive integer.',
      });
    }

    const [studentRows] = await pool.query(
      'SELECT id, student_id, full_name FROM students WHERE id = ?',
      [studentId]
    );
    if (studentRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Student not found.',
      });
    }

    const files = req.uploadedFiles || [];
    if (files.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please attach at least one PDF, JPG, JPEG, or PNG file.',
      });
    }

    const documentCategory = cleanString(req.body?.document_category);
    const documentType = cleanString(req.body?.document_type);
    const documentTitle = cleanString(req.body?.document_title);
    const description = cleanString(req.body?.description) || null;
    const requestedStatus = cleanString(req.body?.document_status) || 'Uploaded';

    if (!isValidCategory(documentCategory)) {
      return res.status(400).json({
        success: false,
        message: `Invalid document_category. Expected one of: ${VALID_CATEGORY_KEYS.join(', ')}.`,
      });
    }

    if (!isValidDocumentTypeForCategory(documentCategory, documentType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid document_type for the selected document_category.',
      });
    }

    if (!documentTitle || documentTitle.length < 2 || documentTitle.length > 150) {
      return res.status(400).json({
        success: false,
        message: 'document_title is required and must be between 2 and 150 characters.',
      });
    }

    if (description && description.length > 1000) {
      return res.status(400).json({
        success: false,
        message: 'description must not exceed 1000 characters.',
      });
    }

    if (!VALID_DOCUMENT_STATUSES.includes(requestedStatus)) {
      return res.status(400).json({
        success: false,
        message: `Invalid document_status. Expected one of: ${VALID_DOCUMENT_STATUSES.join(', ')}.`,
      });
    }

    const createdDocs = [];

    for (let index = 0; index < files.length; index += 1) {
      const file = files[index];
      const safeOriginalFilename = sanitizeFilename(file.originalname);
      const titleForFile =
        files.length > 1 ? `${documentTitle} (${index + 1})`.slice(0, 150) : documentTitle;

      const [insertResult] = await pool.query(
        `INSERT INTO student_documents (
          student_id,
          document_category,
          document_type,
          document_title,
          description,
          document_status,
          original_filename,
          mime_type,
          file_size,
          file_data,
          uploaded_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          studentId,
          documentCategory,
          documentType,
          titleForFile,
          description,
          requestedStatus,
          safeOriginalFilename,
          file.mimetype.toLowerCase(),
          file.size,
          file.buffer,
          req.user.id,
        ]
      );

      const [rows] = await pool.query(
        `SELECT ${SAFE_DOC_FIELDS} FROM student_documents d WHERE d.id = ?`,
        [insertResult.insertId]
      );
      createdDocs.push(rows[0]);
    }

    return res.status(201).json({
      success: true,
      message:
        createdDocs.length === 1
          ? 'Document uploaded successfully.'
          : `${createdDocs.length} documents uploaded successfully.`,
      data: createdDocs.length === 1 ? createdDocs[0] : createdDocs,
      items: createdDocs,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Retrieve documents metadata for a single student with summary stats and filtering
 * @route   GET /api/students/:id/documents
 * @access  Private (Admin or owning Student)
 */
const getStudentDocuments = async (req, res, next) => {
  try {
    const studentId = parsePositiveInt(req.params.id);
    if (!studentId) {
      return res.status(400).json({
        success: false,
        message: 'Invalid student ID parameter. It must be a positive integer.',
      });
    }

    const [studentRows] = await pool.query(
      `SELECT id, student_id, full_name, email, phone, gender, department, academic_year, address, created_at
       FROM students
       WHERE id = ?`,
      [studentId]
    );
    if (studentRows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Student not found.',
      });
    }

    const [allStudentDocs] = await pool.query(
      `SELECT ${SAFE_DOC_FIELDS}
       FROM student_documents d
       WHERE d.student_id = ?
       ORDER BY d.uploaded_at DESC, d.id DESC`,
      [studentId]
    );

    const summary = buildStudentDocumentSummary(allStudentDocs);

    const categoryFilter = cleanString(req.query?.category);
    const statusFilter = cleanString(req.query?.status);
    const searchFilter = cleanString(req.query?.search).toLowerCase();

    const filteredDocs = allStudentDocs.filter((doc) => {
      if (categoryFilter && doc.document_category !== categoryFilter) {
        return false;
      }
      if (statusFilter && doc.document_status !== statusFilter) {
        return false;
      }
      if (searchFilter) {
        const haystack = [
          doc.document_title,
          doc.document_type,
          doc.original_filename,
          doc.description,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(searchFilter)) {
          return false;
        }
      }
      return true;
    });

    return res.status(200).json({
      success: true,
      student: studentRows[0],
      summary,
      count: filteredDocs.length,
      data: filteredDocs,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Retrieve all document metadata across students (never selects file_data)
 * @route   GET /api/documents
 * @access  Private (Admin)
 */
const getAllDocuments = async (req, res, next) => {
  try {
    const categoryFilter = cleanString(req.query?.category);
    const statusFilter = cleanString(req.query?.status);
    const studentIdFilter = req.query?.studentId ? parsePositiveInt(req.query.studentId) : null;
    const searchFilter = cleanString(req.query?.search);

    const conditions = [];
    const params = [];

    if (categoryFilter && isValidCategory(categoryFilter)) {
      conditions.push('d.document_category = ?');
      params.push(categoryFilter);
    }
    if (statusFilter && VALID_DOCUMENT_STATUSES.includes(statusFilter)) {
      conditions.push('d.document_status = ?');
      params.push(statusFilter);
    }
    if (studentIdFilter) {
      conditions.push('d.student_id = ?');
      params.push(studentIdFilter);
    }
    if (searchFilter) {
      const likeTerm = `%${searchFilter}%`;
      conditions.push(
        '(d.document_title LIKE ? OR d.document_type LIKE ? OR d.original_filename LIKE ? OR s.full_name LIKE ? OR s.student_id LIKE ?)'
      );
      params.push(likeTerm, likeTerm, likeTerm, likeTerm, likeTerm);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const [rows] = await pool.query(
      `SELECT ${SAFE_DOC_FIELDS},
              s.student_id AS student_code,
              s.full_name AS student_name,
              s.department AS student_department
       FROM student_documents d
       INNER JOIN students s ON s.id = d.student_id
       ${whereClause}
       ORDER BY d.uploaded_at DESC, d.id DESC`,
      params
    );

    return res.status(200).json({
      success: true,
      count: rows.length,
      data: rows,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Retrieve global document statistics from MySQL (never selects file_data)
 * @route   GET /api/documents/stats
 * @access  Private (Admin)
 */
const getDocumentStats = async (req, res, next) => {
  try {
    const [[studentCountRow]] = await pool.query(
      'SELECT COUNT(*) AS totalStudents FROM students'
    );

    const [[docStatsRow]] = await pool.query(`
      SELECT
        COUNT(*) AS totalDocuments,
        COALESCE(SUM(CASE WHEN document_category = 'personal_proofs' THEN 1 ELSE 0 END), 0) AS personalProofsCount,
        COALESCE(SUM(CASE WHEN document_category = 'certificates' THEN 1 ELSE 0 END), 0) AS certificatesCount,
        COALESCE(SUM(CASE WHEN document_category = 'academic_marksheets' THEN 1 ELSE 0 END), 0) AS marksheetsCount,
        COALESCE(SUM(CASE WHEN document_status = 'Pending' THEN 1 ELSE 0 END), 0) AS pendingDocumentsCount
      FROM student_documents
    `);

    const [[missingRow]] = await pool.query(`
      SELECT COUNT(*) AS studentsWithMissingDocs
      FROM (
        SELECT s.id
        FROM students s
        LEFT JOIN student_documents d ON d.student_id = s.id
        GROUP BY s.id
        HAVING COUNT(DISTINCT d.document_category) < 3
      ) AS incomplete_students
    `);

    return res.status(200).json({
      success: true,
      data: {
        totalStudents: Number(studentCountRow.totalStudents) || 0,
        totalDocuments: Number(docStatsRow.totalDocuments) || 0,
        personalProofsCount: Number(docStatsRow.personalProofsCount) || 0,
        certificatesCount: Number(docStatsRow.certificatesCount) || 0,
        marksheetsCount: Number(docStatsRow.marksheetsCount) || 0,
        pendingDocumentsCount: Number(docStatsRow.pendingDocumentsCount) || 0,
        studentsWithMissingDocs: Number(missingRow.studentsWithMissingDocs) || 0,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Retrieve document metadata (without file_data)
 * @route   GET /api/documents/:documentId
 * @access  Private (Admin or owning Student)
 */
const getDocumentDetails = async (req, res, next) => {
  try {
    const documentId = parsePositiveInt(req.params.documentId);
    if (!documentId) {
      return res.status(400).json({
        success: false,
        message: 'Invalid documentId parameter. It must be a positive integer.',
      });
    }

    const [rows] = await pool.query(
      `SELECT ${SAFE_DOC_FIELDS},
              s.student_id AS student_code,
              s.full_name AS student_name
       FROM student_documents d
       INNER JOIN students s ON s.id = d.student_id
       WHERE d.id = ?`,
      [documentId]
    );

    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Document not found.',
      });
    }

    const doc = rows[0];
    if (!canReadDocument(req.user, doc.student_id)) {
      return res.status(403).json({
        success: false,
        message: 'Forbidden. You are not authorized to access this document.',
      });
    }

    return res.status(200).json({
      success: true,
      data: doc,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Stream document binary inline for authorized preview
 * @route   GET /api/documents/:documentId/view
 * @access  Private (Admin or owning Student)
 */
const streamDocumentView = (req, res, next) =>
  streamDocumentBinary(req, res, next, 'inline');

/**
 * @desc    Stream document binary as attachment for authorized download
 * @route   GET /api/documents/:documentId/download
 * @access  Private (Admin or owning Student)
 */
const streamDocumentDownload = (req, res, next) =>
  streamDocumentBinary(req, res, next, 'attachment');

/**
 * @desc    Replace an existing document file in MySQL and/or update its metadata
 * @route   PUT /api/documents/:documentId
 * @access  Private (Admin)
 */
const updateDocument = async (req, res, next) => {
  try {
    const documentId = parsePositiveInt(req.params.documentId);
    if (!documentId) {
      return res.status(400).json({
        success: false,
        message: 'Invalid documentId parameter. It must be a positive integer.',
      });
    }

    const [rows] = await pool.query(
      `SELECT ${SAFE_DOC_FIELDS} FROM student_documents d WHERE d.id = ?`,
      [documentId]
    );
    if (rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Document not found.',
      });
    }

    const existing = rows[0];
    const nextCategory =
      cleanString(req.body?.document_category) || existing.document_category;
    const nextType = cleanString(req.body?.document_type) || existing.document_type;
    const nextTitle = cleanString(req.body?.document_title) || existing.document_title;
    const nextDescription =
      req.body?.description !== undefined
        ? cleanString(req.body.description) || null
        : existing.description;
    const nextStatus = cleanString(req.body?.document_status) || existing.document_status;

    if (!isValidCategory(nextCategory)) {
      return res.status(400).json({
        success: false,
        message: `Invalid document_category. Expected one of: ${VALID_CATEGORY_KEYS.join(', ')}.`,
      });
    }

    if (!isValidDocumentTypeForCategory(nextCategory, nextType)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid document_type for the selected document_category.',
      });
    }

    if (!nextTitle || nextTitle.length < 2 || nextTitle.length > 150) {
      return res.status(400).json({
        success: false,
        message: 'document_title must be between 2 and 150 characters.',
      });
    }

    if (nextDescription && nextDescription.length > 1000) {
      return res.status(400).json({
        success: false,
        message: 'description must not exceed 1000 characters.',
      });
    }

    if (!VALID_DOCUMENT_STATUSES.includes(nextStatus)) {
      return res.status(400).json({
        success: false,
        message: `Invalid document_status. Expected one of: ${VALID_DOCUMENT_STATUSES.join(', ')}.`,
      });
    }

    const replacementFile = (req.uploadedFiles && req.uploadedFiles[0]) || null;

    if (replacementFile) {
      const safeOriginalFilename = sanitizeFilename(replacementFile.originalname);
      const nextMimeType = replacementFile.mimetype.toLowerCase();
      const nextFileSize = replacementFile.size;

      await pool.query(
        `UPDATE student_documents
         SET document_category = ?,
             document_type = ?,
             document_title = ?,
             description = ?,
             document_status = ?,
             original_filename = ?,
             mime_type = ?,
             file_size = ?,
             file_data = ?
         WHERE id = ?`,
        [
          nextCategory,
          nextType,
          nextTitle,
          nextDescription,
          nextStatus,
          safeOriginalFilename,
          nextMimeType,
          nextFileSize,
          replacementFile.buffer,
          documentId,
        ]
      );
    } else {
      await pool.query(
        `UPDATE student_documents
         SET document_category = ?,
             document_type = ?,
             document_title = ?,
             description = ?,
             document_status = ?
         WHERE id = ?`,
        [nextCategory, nextType, nextTitle, nextDescription, nextStatus, documentId]
      );
    }

    const [updatedRows] = await pool.query(
      `SELECT ${SAFE_DOC_FIELDS} FROM student_documents d WHERE d.id = ?`,
      [documentId]
    );

    return res.status(200).json({
      success: true,
      message: replacementFile
        ? 'Document replaced successfully.'
        : 'Document details updated successfully.',
      data: updatedRows[0],
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * @desc    Delete a document row (metadata and file_data) from MySQL
 * @route   DELETE /api/documents/:documentId
 * @access  Private (Admin)
 */
const deleteDocument = async (req, res, next) => {
  try {
    const documentId = parsePositiveInt(req.params.documentId);
    if (!documentId) {
      return res.status(400).json({
        success: false,
        message: 'Invalid documentId parameter. It must be a positive integer.',
      });
    }

    const [result] = await pool.query(
      'DELETE FROM student_documents WHERE id = ?',
      [documentId]
    );
    if (result.affectedRows === 0) {
      return res.status(404).json({
        success: false,
        message: 'Document not found.',
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Document deleted successfully.',
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  uploadStudentDocuments,
  getStudentDocuments,
  getAllDocuments,
  getDocumentStats,
  getDocumentDetails,
  streamDocumentView,
  streamDocumentDownload,
  updateDocument,
  deleteDocument,
};
