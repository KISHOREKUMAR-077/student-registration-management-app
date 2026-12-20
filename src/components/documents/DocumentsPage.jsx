import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Award,
  Download,
  Eye,
  FileBadge2,
  FileCheck2,
  FileSpreadsheet,
  FolderSearch,
  Loader2,
  RefreshCw,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  DOCUMENT_CATEGORIES,
  DOCUMENT_STATUS_OPTIONS,
  DOCUMENT_STATUS_VARIANTS,
  formatFileSize,
  formatFileTypeLabel,
  getCategoryLabel,
} from '../../constants/documentOptions';
import {
  deleteDocumentRecord,
  downloadDocumentFile,
  fetchAllDocuments,
  fetchStudentDocuments,
} from '../../services/documentApi';
import { Alert, Badge, Button, Card, ConfirmDialog } from '../common';
import { AuthGateCard } from '../auth/LoginModal';
import { DocumentPreviewModal } from './DocumentPreviewModal';
import { DocumentUploadModal } from './DocumentUploadModal';
import './DocumentsPage.css';

const CATEGORY_ICONS = {
  personal_proofs: FileBadge2,
  certificates: Award,
  academic_marksheets: FileSpreadsheet,
};

function formatDate(iso) {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function DocumentsPage({
  students = [],
  currentUser,
  onLoginSuccess,
  onDocumentsMutated,
}) {
  const [documents, setDocuments] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [banner, setBanner] = useState(null);

  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [searchQuery, setSearchQuery] = useState('');

  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [editingDocument, setEditingDocument] = useState(null);
  const [previewDocument, setPreviewDocument] = useState(null);
  const [deletingDocument, setDeletingDocument] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const isAdmin = currentUser?.role === 'admin';

  const loadDocumentsData = useCallback(async () => {
    if (!currentUser) return;
    setIsLoading(true);
    setError(null);
    try {
      if (isAdmin) {
        const docs = await fetchAllDocuments();
        setDocuments(docs);
      } else if (currentUser.studentRecordId) {
        const studentResult = await fetchStudentDocuments(currentUser.studentRecordId);
        setDocuments(studentResult.documents);
      }
    } catch (err) {
      setError(err.message || 'Unable to load documents.');
    } finally {
      setIsLoading(false);
    }
  }, [currentUser, isAdmin]);

  useEffect(() => {
    if (!currentUser) return undefined;

    let isActive = true;

    const loadInitial = async () => {
      if (isAdmin) {
        return fetchAllDocuments();
      }
      if (currentUser.studentRecordId) {
        const studentResult = await fetchStudentDocuments(currentUser.studentRecordId);
        return studentResult.documents;
      }
      return [];
    };

    loadInitial()
      .then((docs) => {
        if (isActive) {
          setDocuments(docs);
          setError(null);
        }
      })
      .catch((err) => {
        if (isActive) {
          setError(err.message || 'Unable to load documents.');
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
  }, [currentUser, isAdmin]);

  const filteredDocuments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return documents.filter((doc) => {
      if (selectedCategory && doc.category !== selectedCategory) return false;
      if (selectedStudentId && String(doc.studentId) !== selectedStudentId) return false;
      if (selectedStatus && doc.status !== selectedStatus) return false;
      if (q) {
        const text = [
          doc.title,
          doc.type,
          doc.originalFilename,
          doc.studentName,
          doc.studentCode,
          doc.description,
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [documents, selectedCategory, selectedStudentId, selectedStatus, searchQuery]);

  const categoryCounts = useMemo(() => {
    const counts = {
      personal_proofs: 0,
      certificates: 0,
      academic_marksheets: 0,
    };
    for (const doc of documents) {
      if (counts[doc.category] !== undefined) {
        counts[doc.category] += 1;
      }
    }
    return counts;
  }, [documents]);

  if (!currentUser) {
    return (
      <AuthGateCard
        title="Sign In to Student Document Vault"
        subtitle="Documents contain private identity proofs and academic marksheets. Sign in to continue."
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
      await loadDocumentsData();
      onDocumentsMutated?.();
    } catch (err) {
      setError(err.message || 'Failed to delete document.');
    } finally {
      setIsDeleting(false);
      setDeletingDocument(null);
    }
  };

  return (
    <div className="documents-page">
      <div className="documents-page__topbar">
        <div>
          <h2 className="documents-page__heading">Student Document Management</h2>
          <p className="documents-page__subheading">
            Manage personal proofs, certificates, and academic marksheets stored securely in MySQL.
          </p>
        </div>

        <div className="documents-page__top-actions">
          <Button variant="secondary" onClick={loadDocumentsData} disabled={isLoading}>
            <RefreshCw size={16} />
            <span>Refresh</span>
          </Button>
          {isAdmin && (
            <Button
              variant="primary"
              onClick={() => {
                setEditingDocument(null);
                setUploadModalOpen(true);
              }}
              disabled={students.length === 0}
            >
              <Upload size={16} />
              <span>Upload Document</span>
            </Button>
          )}
        </div>
      </div>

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

      <section className="doc-category-grid" aria-label="Document categories">
        {DOCUMENT_CATEGORIES.map((category) => {
          const Icon = CATEGORY_ICONS[category.key] || FileCheck2;
          const isSelected = selectedCategory === category.key;
          return (
            <button
              key={category.key}
              type="button"
              className={`doc-category-card ${isSelected ? 'doc-category-card--active' : ''}`.trim()}
              onClick={() =>
                setSelectedCategory((prev) => (prev === category.key ? '' : category.key))
              }
            >
              <div className="doc-category-card__top">
                <div className="doc-category-card__icon" aria-hidden="true">
                  <Icon size={20} />
                </div>
                <span className="doc-category-card__count">
                  {categoryCounts[category.key]}
                </span>
              </div>
              <h3 className="doc-category-card__title">{category.label}</h3>
              <p className="doc-category-card__desc">{category.description}</p>
            </button>
          );
        })}
      </section>

      <Card
        title="Uploaded Documents"
        subtitle={`Showing ${filteredDocuments.length} of ${documents.length} records`}
        noPadding
      >
        <div className="documents-toolbar">
          <div className="documents-toolbar__search">
            <Search size={16} className="documents-toolbar__search-icon" aria-hidden="true" />
            <input
              type="text"
              className="documents-toolbar__input"
              placeholder="Search title, type, filename, or student..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              aria-label="Search all documents"
            />
          </div>

          <div className="documents-toolbar__selects">
            {isAdmin && (
              <select
                className="documents-toolbar__select"
                value={selectedStudentId}
                onChange={(e) => setSelectedStudentId(e.target.value)}
                aria-label="Filter by student"
              >
                <option value="">All Students</option>
                {students.map((student) => (
                  <option key={student.id} value={String(student.id)}>
                    {student.name} ({student.studentId || student.id})
                  </option>
                ))}
              </select>
            )}

            <select
              className="documents-toolbar__select"
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              aria-label="Filter by document category"
            >
              <option value="">All Categories</option>
              {DOCUMENT_CATEGORIES.map((category) => (
                <option key={category.key} value={category.key}>
                  {category.label}
                </option>
              ))}
            </select>

            <select
              className="documents-toolbar__select"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              aria-label="Filter by document status"
            >
              <option value="">All Statuses</option>
              {DOCUMENT_STATUS_OPTIONS.map((statusOption) => (
                <option key={statusOption} value={statusOption}>
                  {statusOption}
                </option>
              ))}
            </select>
          </div>
        </div>

        {isLoading ? (
          <div className="documents-empty" role="status">
            <Loader2 size={28} aria-hidden="true" />
            <p>Loading documents from MySQL...</p>
          </div>
        ) : filteredDocuments.length === 0 ? (
          <div className="documents-empty" role="status">
            <FolderSearch size={28} aria-hidden="true" />
            <p>
              {documents.length === 0
                ? 'No documents have been uploaded yet. Click "Upload Document" to add one.'
                : 'No documents match your active filters.'}
            </p>
          </div>
        ) : (
          <>
            <div className="documents-table-wrap">
              <table className="documents-table">
                <thead>
                  <tr>
                    {isAdmin && <th>Student</th>}
                    <th>Document Title</th>
                    <th>Category</th>
                    <th>Type</th>
                    <th>File</th>
                    <th>Uploaded</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredDocuments.map((doc) => (
                    <tr key={doc.id}>
                      {isAdmin && (
                        <td>
                          <div className="documents-table__student">
                            <strong>{doc.studentName || 'Student'}</strong>
                            <span>{doc.studentCode || `#${doc.studentId}`}</span>
                          </div>
                        </td>
                      )}
                      <td>
                        <div className="documents-table__title">
                          <strong>{doc.title}</strong>
                          <span>{doc.originalFilename}</span>
                        </div>
                      </td>
                      <td>{getCategoryLabel(doc.category)}</td>
                      <td>{doc.type}</td>
                      <td>
                        {formatFileTypeLabel(doc.mimeType)} ({formatFileSize(doc.fileSize)})
                      </td>
                      <td>{formatDate(doc.uploadedAt)}</td>
                      <td>
                        <Badge variant={DOCUMENT_STATUS_VARIANTS[doc.status] || 'neutral'}>
                          {doc.status}
                        </Badge>
                      </td>
                      <td>
                        <div className="documents-table__actions">
                          <button
                            type="button"
                            className="documents-action-btn"
                            title="View document"
                            aria-label={`View ${doc.title}`}
                            onClick={() => setPreviewDocument(doc)}
                          >
                            <Eye size={15} />
                          </button>
                          <button
                            type="button"
                            className="documents-action-btn"
                            title="Download document"
                            aria-label={`Download ${doc.title}`}
                            onClick={() => handleDownload(doc)}
                          >
                            <Download size={15} />
                          </button>
                          {isAdmin && (
                            <>
                              <button
                                type="button"
                                className="documents-action-btn"
                                title="Replace or edit document"
                                aria-label={`Replace ${doc.title}`}
                                onClick={() => {
                                  setEditingDocument(doc);
                                  setUploadModalOpen(true);
                                }}
                              >
                                <RefreshCw size={15} />
                              </button>
                              <button
                                type="button"
                                className="documents-action-btn documents-action-btn--danger"
                                title="Delete document"
                                aria-label={`Delete ${doc.title}`}
                                onClick={() => setDeletingDocument(doc)}
                              >
                                <Trash2 size={15} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="documents-mobile-list">
              {filteredDocuments.map((doc) => (
                <article key={doc.id} className="documents-mobile-card">
                  <div className="documents-mobile-card__top">
                    <div>
                      <p className="documents-mobile-card__title">{doc.title}</p>
                      <p className="documents-mobile-card__sub">
                        {isAdmin ? `${doc.studentName || 'Student'} • ` : ''}
                        {getCategoryLabel(doc.category)}
                      </p>
                    </div>
                    <Badge variant={DOCUMENT_STATUS_VARIANTS[doc.status] || 'neutral'}>
                      {doc.status}
                    </Badge>
                  </div>
                  <p className="documents-mobile-card__meta">
                    {doc.type} • {formatFileTypeLabel(doc.mimeType)} (
                    {formatFileSize(doc.fileSize)}) • {formatDate(doc.uploadedAt)}
                  </p>
                  <div className="documents-mobile-card__actions">
                    <Button size="sm" variant="secondary" onClick={() => setPreviewDocument(doc)}>
                      <Eye size={14} />
                      <span>View</span>
                    </Button>
                    <Button size="sm" variant="secondary" onClick={() => handleDownload(doc)}>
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
          </>
        )}
      </Card>

      {uploadModalOpen && (
        <DocumentUploadModal
          isOpen={uploadModalOpen}
          onClose={() => {
            setUploadModalOpen(false);
            setEditingDocument(null);
          }}
          students={students}
          editingDocument={editingDocument}
          onCompleted={async (message) => {
            setBanner({
              variant: 'success',
              title: editingDocument ? 'Document updated' : 'Upload complete',
              message,
            });
            await loadDocumentsData();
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
