import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Download,
  Eye,
  FileText,
  FolderOpen,
  Loader2,
  RefreshCw,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  DOCUMENT_CATEGORIES,
  DOCUMENT_STATUS_VARIANTS,
  formatFileSize,
  formatFileTypeLabel,
  getCategoryLabel,
} from '../../constants/documentOptions';
import {
  deleteDocumentRecord,
  downloadDocumentFile,
  fetchStudentDocuments,
} from '../../services/documentApi';
import { Alert, Badge, Button, ConfirmDialog } from '../common';
import { AuthGateCard } from '../auth/LoginModal';
import { DocumentPreviewModal } from './DocumentPreviewModal';
import { DocumentUploadModal } from './DocumentUploadModal';
import './StudentDocumentsTab.css';

function formatShortDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function StudentDocumentsTab({
  student,
  currentUser,
  onLoginSuccess,
  onDocumentsMutated,
}) {
  const [documents, setDocuments] = useState([]);
  const [summary, setSummary] = useState({
    totalDocuments: 0,
    personalProofs: 0,
    certificates: 0,
    marksheets: 0,
    missingCategories: ['personal_proofs', 'certificates', 'academic_marksheets'],
    missingCount: 3,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [banner, setBanner] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [editingDocument, setEditingDocument] = useState(null);
  const [previewDocument, setPreviewDocument] = useState(null);
  const [deletingDocument, setDeletingDocument] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const isAdmin = currentUser?.role === 'admin';

  const studentId = student?.id;

  const loadDocuments = useCallback(async () => {
    if (!studentId || !currentUser) return;
    setIsLoading(true);
    setError(null);
    try {
      const result = await fetchStudentDocuments(studentId);
      setDocuments(result.documents);
      if (result.summary) {
        setSummary(result.summary);
      }
    } catch (err) {
      setError(err.message || 'Unable to load student documents.');
    } finally {
      setIsLoading(false);
    }
  }, [studentId, currentUser]);

  useEffect(() => {
    if (!studentId || !currentUser) return undefined;

    let isActive = true;
    fetchStudentDocuments(studentId)
      .then((result) => {
        if (isActive) {
          setDocuments(result.documents);
          if (result.summary) {
            setSummary(result.summary);
          }
          setError(null);
        }
      })
      .catch((err) => {
        if (isActive) {
          setError(err.message || 'Unable to load student documents.');
        }
      })
      .finally(() => {
        if (isActive) {
          setIsLoading(false);
        }
      });

    return () => {
      isActive = false;
    };
  }, [studentId, currentUser]);

  const filteredDocuments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return documents.filter((doc) => {
      if (categoryFilter && doc.category !== categoryFilter) return false;
      if (q) {
        const text = [doc.title, doc.type, doc.originalFilename, doc.description]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [documents, categoryFilter, searchQuery]);

  if (!currentUser) {
    return (
      <AuthGateCard
        title="Sign In to View Documents"
        subtitle={`Authenticate to access ${student.name}'s protected document vault.`}
        onLoginSuccess={onLoginSuccess}
      />
    );
  }

  const handleDownload = async (doc) => {
    try {
      await downloadDocumentFile(doc.id, doc.originalFilename || doc.title);
    } catch (err) {
      setError(err.message || 'Unable to download document.');
    }
  };

  const handleConfirmDelete = async () => {
    if (!deletingDocument || isDeleting) return;
    setIsDeleting(true);
    try {
      await deleteDocumentRecord(deletingDocument.id);
      setBanner({
        variant: 'success',
        title: 'Document deleted',
        message: `"${deletingDocument.title}" was deleted from MySQL.`,
      });
      await loadDocuments();
      onDocumentsMutated?.();
    } catch (err) {
      setError(err.message || 'Failed to delete document.');
    } finally {
      setIsDeleting(false);
      setDeletingDocument(null);
    }
  };

  return (
    <div className="student-docs-tab">
      <div className="student-docs-tab__header">
        <div>
          <p className="student-docs-tab__student-name">{student.name}</p>
          <p className="student-docs-tab__student-id">
            Student ID: {student.studentId || student.id}
          </p>
        </div>
        {isAdmin && (
          <Button
            size="sm"
            onClick={() => {
              setEditingDocument(null);
              setUploadModalOpen(true);
            }}
          >
            <Upload size={15} />
            <span>Upload Document</span>
          </Button>
        )}
      </div>

      <div className="student-docs-stats">
        <div className="student-docs-stat">
          <span className="student-docs-stat__label">Total Documents</span>
          <strong className="student-docs-stat__value">{summary.totalDocuments}</strong>
        </div>
        <div className="student-docs-stat">
          <span className="student-docs-stat__label">Personal Proofs</span>
          <strong className="student-docs-stat__value">{summary.personalProofs}</strong>
        </div>
        <div className="student-docs-stat">
          <span className="student-docs-stat__label">Certificates</span>
          <strong className="student-docs-stat__value">{summary.certificates}</strong>
        </div>
        <div className="student-docs-stat">
          <span className="student-docs-stat__label">Marksheets</span>
          <strong className="student-docs-stat__value">{summary.marksheets}</strong>
        </div>
        <div className="student-docs-stat student-docs-stat--warning">
          <span className="student-docs-stat__label">Missing Categories</span>
          <strong className="student-docs-stat__value">{summary.missingCount}</strong>
        </div>
      </div>

      {summary.missingCount > 0 && (
        <div className="student-docs-missing">
          <AlertTriangle size={15} aria-hidden="true" />
          <span>
            Missing categories:{' '}
            {summary.missingCategories.map((key) => getCategoryLabel(key)).join(', ')}
          </span>
        </div>
      )}

      {banner && (
        <Alert
          variant={banner.variant}
          title={banner.title}
          message={banner.message}
          onClose={() => setBanner(null)}
        />
      )}

      {error && (
        <Alert
          variant="error"
          title="Document Error"
          message={error}
          onClose={() => setError(null)}
        />
      )}

      <div className="student-docs-toolbar">
        <div className="student-docs-filters" role="tablist" aria-label="Filter by category">
          <button
            type="button"
            className={`student-docs-pill ${categoryFilter === '' ? 'student-docs-pill--active' : ''}`.trim()}
            onClick={() => setCategoryFilter('')}
          >
            All ({documents.length})
          </button>
          {DOCUMENT_CATEGORIES.map((cat) => (
            <button
              key={cat.key}
              type="button"
              className={`student-docs-pill ${
                categoryFilter === cat.key ? 'student-docs-pill--active' : ''
              }`.trim()}
              onClick={() => setCategoryFilter(cat.key)}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="student-docs-search">
          <Search size={15} className="student-docs-search__icon" aria-hidden="true" />
          <input
            type="text"
            className="student-docs-search__input"
            placeholder="Search documents..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            aria-label="Search student documents"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="student-docs-empty" role="status">
          <Loader2 size={24} aria-hidden="true" />
          <p>Loading student documents...</p>
        </div>
      ) : filteredDocuments.length === 0 ? (
        <div className="student-docs-empty" role="status">
          <FolderOpen size={26} aria-hidden="true" />
          <p>
            {documents.length === 0
              ? 'No documents uploaded for this student yet.'
              : 'No documents match your selected category or search filter.'}
          </p>
        </div>
      ) : (
        <div className="student-docs-list">
          {filteredDocuments.map((doc) => (
            <article key={doc.id} className="student-doc-card">
              <div className="student-doc-card__main">
                <div className="student-doc-card__icon" aria-hidden="true">
                  <FileText size={18} />
                </div>
                <div className="student-doc-card__info">
                  <div className="student-doc-card__title-row">
                    <h4 className="student-doc-card__title">{doc.title}</h4>
                    <Badge variant={DOCUMENT_STATUS_VARIANTS[doc.status] || 'neutral'}>
                      {doc.status}
                    </Badge>
                  </div>
                  <p className="student-doc-card__meta">
                    <span>{getCategoryLabel(doc.category)}</span>
                    <span>•</span>
                    <span>{doc.type}</span>
                    <span>•</span>
                    <span>
                      {formatFileTypeLabel(doc.mimeType)} ({formatFileSize(doc.fileSize)})
                    </span>
                    <span>•</span>
                    <span>Uploaded {formatShortDate(doc.uploadedAt)}</span>
                  </p>
                </div>
              </div>

              <div className="student-doc-card__actions">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => setPreviewDocument(doc)}
                >
                  <Eye size={14} />
                  <span>View</span>
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => handleDownload(doc)}
                >
                  <Download size={14} />
                  <span>Download</span>
                </Button>
                {isAdmin && (
                  <>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        setEditingDocument(doc);
                        setUploadModalOpen(true);
                      }}
                    >
                      <RefreshCw size={14} />
                      <span>Replace</span>
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      onClick={() => setDeletingDocument(doc)}
                    >
                      <Trash2 size={14} />
                      <span>Delete</span>
                    </Button>
                  </>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      {uploadModalOpen && (
        <DocumentUploadModal
          isOpen={uploadModalOpen}
          onClose={() => {
            setUploadModalOpen(false);
            setEditingDocument(null);
          }}
          lockedStudent={student}
          editingDocument={editingDocument}
          onCompleted={async (message) => {
            setBanner({
              variant: 'success',
              title: editingDocument ? 'Document updated' : 'Upload complete',
              message,
            });
            await loadDocuments();
            onDocumentsMutated?.();
          }}
        />
      )}

      <DocumentPreviewModal
        documentRecord={previewDocument}
        onClose={() => setPreviewDocument(null)}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingDocument)}
        title="Delete Student Document"
        message={
          deletingDocument
            ? `Are you sure you want to permanently delete "${deletingDocument.title}"? This will remove the file and its metadata from MySQL.`
            : ''
        }
        confirmLabel={isDeleting ? 'Deleting...' : 'Delete Document'}
        onConfirm={handleConfirmDelete}
        onCancel={() => !isDeleting && setDeletingDocument(null)}
      />
    </div>
  );
}
