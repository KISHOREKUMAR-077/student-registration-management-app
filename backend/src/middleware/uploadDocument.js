const path = require('path');
const multer = require('multer');

const MAX_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

const ALLOWED_FILE_TYPES = {
  'application/pdf': ['.pdf'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
};

/**
 * Sanitizes an uploaded filename to prevent path traversal or unsafe characters.
 */
const sanitizeFilename = (filename) => {
  const base = path.basename(String(filename || 'document')).trim();
  const ext = path.extname(base).toLowerCase().replace(/[^a-z0-9.]/g, '');
  const stem = path
    .basename(base, path.extname(base))
    .replace(/[^a-zA-Z0-9_-]+/g, '_')
    .replace(/^_+|_+$/g, '')
    .slice(0, 80);

  return `${stem || 'document'}${ext}`;
};

const hasValidMagicBytes = (buffer, mimeType) => {
  if (!Buffer.isBuffer(buffer) || buffer.length < 4) {
    return false;
  }

  if (mimeType === 'application/pdf') {
    return buffer.subarray(0, 5).toString('ascii') === '%PDF-';
  }

  if (mimeType === 'image/jpeg') {
    return buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff;
  }

  if (mimeType === 'image/png') {
    const pngSig = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
    return buffer.length >= 8 && pngSig.every((byte, index) => buffer[index] === byte);
  }

  return false;
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE_BYTES,
    files: 10,
  },
  fileFilter: (req, file, cb) => {
    const mimeType = (file.mimetype || '').toLowerCase();
    const ext = path.extname(file.originalname || '').toLowerCase();
    const allowedExts = ALLOWED_FILE_TYPES[mimeType];

    if (!allowedExts || !allowedExts.includes(ext)) {
      const error = new Error(
        'Unsupported file type. Only PDF, JPG, JPEG, and PNG files are allowed.'
      );
      error.statusCode = 400;
      return cb(error);
    }

    return cb(null, true);
  },
});

const handleMulterUpload = (uploadMiddleware) => (req, res, next) => {
  uploadMiddleware(req, res, (err) => {
    if (err) {
      if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
          return res.status(413).json({
            success: false,
            message: 'File size exceeds the 10 MB maximum limit.',
          });
        }
        return res.status(400).json({
          success: false,
          message: err.message || 'File upload failed.',
        });
      }

      return res.status(err.statusCode || 400).json({
        success: false,
        message: err.message || 'Invalid file upload.',
      });
    }

    const uploadedFiles = [];
    if (req.file) {
      uploadedFiles.push(req.file);
    }
    if (req.files && Array.isArray(req.files.file)) {
      uploadedFiles.push(...req.files.file);
    }
    if (req.files && Array.isArray(req.files.files)) {
      uploadedFiles.push(...req.files.files);
    }
    if (Array.isArray(req.files)) {
      uploadedFiles.push(...req.files);
    }

    for (const file of uploadedFiles) {
      const mimeType = (file.mimetype || '').toLowerCase();
      if (!hasValidMagicBytes(file.buffer, mimeType)) {
        return res.status(400).json({
          success: false,
          message:
            'File content does not match the declared PDF, JPG, JPEG, or PNG format.',
        });
      }
    }

    req.uploadedFiles = uploadedFiles;
    return next();
  });
};

const uploadDocumentFiles = handleMulterUpload(
  upload.fields([
    { name: 'file', maxCount: 1 },
    { name: 'files', maxCount: 10 },
  ])
);

const uploadOptionalSingleDocument = handleMulterUpload(upload.single('file'));

module.exports = {
  MAX_FILE_SIZE_BYTES,
  sanitizeFilename,
  uploadDocumentFiles,
  uploadOptionalSingleDocument,
  hasValidMagicBytes,
};
