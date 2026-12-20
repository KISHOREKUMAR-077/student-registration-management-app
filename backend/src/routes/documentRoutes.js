const express = require('express');
const {
  getAllDocuments,
  getDocumentStats,
  getDocumentDetails,
  streamDocumentView,
  streamDocumentDownload,
  updateDocument,
  deleteDocument,
} = require('../controllers/documentController');
const { authenticate, authorizeRoles } = require('../middleware/authMiddleware');
const { uploadOptionalSingleDocument } = require('../middleware/uploadDocument');

const router = express.Router();

// GET /api/documents/stats - Global document statistics (Admin only)
router.get('/stats', authenticate, authorizeRoles('admin'), getDocumentStats);

// GET /api/documents - List all student document metadata across students (Admin only)
router.get('/', authenticate, authorizeRoles('admin'), getAllDocuments);

// GET /api/documents/:documentId - Metadata only (no binary file_data)
router.get('/:documentId', authenticate, getDocumentDetails);

// GET /api/documents/:documentId/view - Stream file inline for authorized preview
router.get('/:documentId/view', authenticate, streamDocumentView);

// GET /api/documents/:documentId/download - Stream file as attachment for download
router.get('/:documentId/download', authenticate, streamDocumentDownload);

// PUT /api/documents/:documentId - Replace file and/or update metadata (Admin only)
router.put(
  '/:documentId',
  authenticate,
  authorizeRoles('admin'),
  uploadOptionalSingleDocument,
  updateDocument
);

// DELETE /api/documents/:documentId - Delete document from MySQL (Admin only)
router.delete('/:documentId', authenticate, authorizeRoles('admin'), deleteDocument);

module.exports = router;
