import { useRef, useState } from 'react';
import { FileUp, Paperclip, Trash2, UploadCloud } from 'lucide-react';
import {
  ACCEPTED_DOCUMENT_EXTENSIONS,
  ACCEPTED_DOCUMENT_MIME_TYPES,
  DOCUMENT_CATEGORIES,
  DOCUMENT_STATUS_OPTIONS,
  MAX_DOCUMENT_SIZE_BYTES,
  formatFileSize,
  getDocumentTypesForCategory,
} from '../../constants/documentOptions';
import {
  replaceOrUpdateDocument,
  uploadStudentDocuments,
} from '../../services/documentApi';
import { Alert, Button, Input, Modal, Select, Textarea } from '../common';
import './DocumentUploadModal.css';

function validateSelectedFile(file) {
  const mime = (file.type || '').toLowerCase();
  const ext = (file.name || '').toLowerCase();
  const validExt =
    ext.endsWith('.pdf') ||
    ext.endsWith('.jpg') ||
    ext.endsWith('.jpeg') ||
    ext.endsWith('.png');

  if (!ACCEPTED_DOCUMENT_MIME_TYPES.includes(mime) || !validExt) {
    return `"${file.name}" is not supported. Only PDF, JPG, JPEG, and PNG files are allowed.`;
  }

  if (file.size > MAX_DOCUMENT_SIZE_BYTES) {
    return `"${file.name}" (${formatFileSize(file.size)}) exceeds the 10 MB size limit.`;
  }

  if (file.size === 0) {
    return `"${file.name}" is empty.`;
  }

  return null;
}

export function DocumentUploadModal({
  isOpen,
  onClose,
  students = [],
  lockedStudent = null,
  editingDocument = null,
  onCompleted,
}) {
  const isReplaceMode = Boolean(editingDocument);
  const fileInputRef = useRef(null);

  const defaultStudentId =
    editingDocument?.studentId ||
    lockedStudent?.id ||
    (students[0]?.id ? String(students[0].id) : '');

  const defaultCategory = editingDocument?.category || DOCUMENT_CATEGORIES[0].key;
  const defaultTypes = getDocumentTypesForCategory(defaultCategory);

  const [selectedStudentId, setSelectedStudentId] = useState(String(defaultStudentId));
  const [category, setCategory] = useState(defaultCategory);
  const [documentType, setDocumentType] = useState(
    editingDocument?.type || defaultTypes[0] || ''
  );
  const [title, setTitle] = useState(editingDocument?.title || '');
  const [description, setDescription] = useState(editingDocument?.description || '');
  const [status, setStatus] = useState(editingDocument?.status || 'Uploaded');
  const [files, setFiles] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  const typeOptions = getDocumentTypesForCategory(category);

  const handleCategoryChange = (event) => {
    const nextCategory = event.target.value;
    setCategory(nextCategory);
    const nextTypes = getDocumentTypesForCategory(nextCategory);
    setDocumentType(nextTypes[0] || '');
  };

  const addFiles = (fileList) => {
    setError(null);
    setSuccessMessage(null);
    const incoming = Array.from(fileList || []);
    if (!incoming.length) return;

    for (const file of incoming) {
      const validationError = validateSelectedFile(file);
      if (validationError) {
        setError(validationError);
        return;
      }
    }

    if (isReplaceMode) {
      setFiles([incoming[0]]);
    } else {
      setFiles((prev) => [...prev, ...incoming].slice(0, 10));
    }

    if (!title.trim() && incoming[0]) {
      const baseName = incoming[0].name.replace(/\.[^.]+$/, '').replace(/[_-]+/g, ' ');
      setTitle(baseName.slice(0, 150));
    }
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    addFiles(event.dataTransfer?.files);
  };

  const removeFileAt = (index) => {
    setFiles((prev) => prev.filter((_, idx) => idx !== index));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);
    setSuccessMessage(null);

    const targetStudentId = lockedStudent?.id || Number(selectedStudentId);
    if (!isReplaceMode && (!targetStudentId || Number.isNaN(targetStudentId))) {
      setError('Please select a student.');
      return;
    }

    if (!category || !documentType) {
      setError('Please select both a document category and document type.');
      return;
    }

    const trimmedTitle = title.trim();
    if (trimmedTitle.length < 2 || trimmedTitle.length > 150) {
      setError('Document title must be between 2 and 150 characters.');
      return;
    }

    if (!isReplaceMode && files.length === 0) {
      setError('Please select or drop at least one PDF, JPG, JPEG, or PNG file.');
      return;
    }

    setIsSubmitting(true);
    setUploadProgress(0);

    try {
      if (isReplaceMode) {
        const result = await replaceOrUpdateDocument(
          editingDocument.id,
          {
            file: files[0] || null,
            category,
            type: documentType,
            title: trimmedTitle,
            description: description.trim(),
            status,
          },
          setUploadProgress
        );
        setSuccessMessage(result.message || 'Document updated successfully.');
        await onCompleted?.(result.message);
        onClose?.();
      } else {
        const result = await uploadStudentDocuments(
          targetStudentId,
          {
            files,
            category,
            type: documentType,
            title: trimmedTitle,
            description: description.trim(),
            status,
          },
          setUploadProgress
        );
        setSuccessMessage(result.message || 'Documents uploaded successfully.');
        setFiles([]);
        setTitle('');
        setDescription('');
        await onCompleted?.(result.message);
        onClose?.();
      }
    } catch (err) {
      setError(err.message || 'Document upload failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      title={isReplaceMode ? 'Replace / Update Document' : 'Upload Student Documents'}
      onClose={() => !isSubmitting && onClose?.()}
      wide
    >
      <form className="doc-upload-form" onSubmit={handleSubmit} noValidate>
        {error && (
          <Alert
            variant="error"
            title="Upload Error"
            message={error}
            onClose={() => setError(null)}
          />
        )}

        {successMessage && (
          <Alert
            variant="success"
            title="Success"
            message={successMessage}
          />
        )}

        <div className="doc-upload-form__grid">
          {!lockedStudent && !isReplaceMode && (
            <div className="doc-upload-form__full">
              <Select
                name="studentId"
                label="Student"
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                options={students.map((s) => ({
                  value: String(s.id),
                  label: `${s.name} (${s.studentId || s.id})`,
                }))}
                placeholder="Select a student"
                required
              />
            </div>
          )}

          {lockedStudent && (
            <div className="doc-upload-form__full doc-upload-student-banner">
              <span>Uploading for:</span>
              <strong>
                {lockedStudent.name} ({lockedStudent.studentId || lockedStudent.id})
              </strong>
            </div>
          )}

          <Select
            name="category"
            label="Document Category"
            value={category}
            onChange={handleCategoryChange}
            options={DOCUMENT_CATEGORIES.map((c) => ({
              value: c.key,
              label: c.label,
            }))}
            required
          />

          <Select
            name="documentType"
            label="Document Type"
            value={documentType}
            onChange={(e) => setDocumentType(e.target.value)}
            options={typeOptions}
            required
          />

          <Input
            name="title"
            label="Document Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g., Semester 4 Marksheet"
            required
          />

          <Select
            name="status"
            label="Document Status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            options={DOCUMENT_STATUS_OPTIONS}
          />

          <div className="doc-upload-form__full">
            <Textarea
              name="description"
              label="Description (Optional)"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Optional notes about verification, semester, or issuing authority"
            />
          </div>
        </div>

        <div
          className={`doc-dropzone ${isDragging ? 'doc-dropzone--dragging' : ''}`.trim()}
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDrop}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept={ACCEPTED_DOCUMENT_EXTENSIONS}
            multiple={!isReplaceMode}
            className="doc-dropzone__input"
            onChange={(e) => addFiles(e.target.files)}
          />
          <UploadCloud size={28} className="doc-dropzone__icon" aria-hidden="true" />
          <p className="doc-dropzone__title">
            {isReplaceMode
              ? 'Drag & drop a replacement file (optional) or browse'
              : 'Drag & drop PDF, JPG, JPEG, or PNG files here'}
          </p>
          <p className="doc-dropzone__hint">
            Maximum 10 MB per file{!isReplaceMode ? ' • You can attach multiple files' : ''}
          </p>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            disabled={isSubmitting}
          >
            <FileUp size={15} />
            <span>Browse Files</span>
          </Button>
        </div>

        {files.length > 0 && (
          <ul className="doc-file-list" aria-label="Selected files">
            {files.map((file, index) => (
              <li key={`${file.name}-${index}`} className="doc-file-list__item">
                <div className="doc-file-list__meta">
                  <Paperclip size={15} aria-hidden="true" />
                  <span className="doc-file-list__name">{file.name}</span>
                  <span className="doc-file-list__size">{formatFileSize(file.size)}</span>
                </div>
                <button
                  type="button"
                  className="doc-file-list__remove"
                  onClick={() => removeFileAt(index)}
                  disabled={isSubmitting}
                  aria-label={`Remove ${file.name}`}
                >
                  <Trash2 size={14} />
                </button>
              </li>
            ))}
          </ul>
        )}

        {isSubmitting && (
          <div className="doc-progress" aria-live="polite">
            <div className="doc-progress__header">
              <span>Uploading securely to MySQL...</span>
              <strong>{uploadProgress}%</strong>
            </div>
            <div className="doc-progress__track">
              <div
                className="doc-progress__bar"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
          </div>
        )}

        <div className="doc-upload-form__actions">
          <Button
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button type="submit" variant="primary" disabled={isSubmitting}>
            <UploadCloud size={16} />
            <span>
              {isSubmitting
                ? `Uploading (${uploadProgress}%)`
                : isReplaceMode
                  ? 'Save / Replace Document'
                  : 'Upload Document'}
            </span>
          </Button>
        </div>
      </form>
    </Modal>
  );
}
