import { useMemo, useState } from 'react';
import {
  Award,
  ChevronLeft,
  ChevronRight,
  Download,
  Eye,
  FileBadge2,
  FileCheck2,
  FileSpreadsheet,
  FolderSearch,
  RefreshCw,
  Search,
} from 'lucide-react';
import {
  DOCUMENT_CATEGORIES,
  DOCUMENT_STATUS_OPTIONS,
  DOCUMENT_STATUS_VARIANTS,
  formatFileSize,
  formatFileTypeLabel,
  getCategoryLabel,
} from '../constants/documentOptions';
import { downloadDocumentFile } from '../services/documentApi';
import { Alert, Badge, Button, Card } from '../components/common';
import { DocumentPreviewModal } from '../components/documents';
import './StudentDocumentsPage.css';

const CATEGORY_ICONS = {
  personal_proofs: FileBadge2,
  certificates: Award,
  academic_marksheets: FileSpreadsheet,
};

const CATEGORY_TONES = {
  personal_proofs: 'purple',
  certificates: 'blue',
  academic_marksheets: 'orange',
};

function formatDate(iso) {
  if (!iso) return '—';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return '—';
  return parsed.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

const PAGE_SIZE = 8;

/**
 * Student-only My Documents page displaying solely the logged-in student's own documents
 * with category filters, search, pagination, preview, and download.
 */
export function StudentDocumentsPage({
  studentProfile,
  documents = [],
  isLoading = false,
  error = null,
  onRetry,
}) {
  const [selectedCategory, setSelectedCategory] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [previewDocument, setPreviewDocument] = useState(null);
  const [downloadError, setDownloadError] = useState(null);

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

  const filteredDocuments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return documents.filter((doc) => {
      if (selectedCategory && doc.category !== selectedCategory) return false;
      if (selectedStatus && doc.status !== selectedStatus) return false;
      if (q) {
        const text = [doc.title, doc.type, doc.originalFilename, doc.description]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!text.includes(q)) return false;
      }
      return true;
    });
  }, [documents, selectedCategory, selectedStatus, searchQuery]);

  const totalPages = Math.max(1, Math.ceil(filteredDocuments.length / PAGE_SIZE));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedDocuments = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredDocuments.slice(start, start + PAGE_SIZE);
  }, [filteredDocuments, safePage]);

  const handleDownload = async (doc) => {
    setDownloadError(null);
    try {
      await downloadDocumentFile(doc.id, doc.originalFilename || doc.title);
    } catch (err) {
      setDownloadError(err.message || 'Unable to download document.');
    }
  };

  return (
    <div className="my-documents-page">
      <div className="my-documents-page__topbar">
        <div>
          <h2 className="my-documents-page__heading">My Documents</h2>
          <p className="my-documents-page__subheading">
            {studentProfile
              ? `${studentProfile.name} (${studentProfile.studentId}) — Preview or download your verified records.`
              : 'Preview or download your uploaded academic and identity documents.'}
          </p>
        </div>

        <Button variant="secondary" onClick={onRetry} disabled={isLoading}>
          <RefreshCw size={16} />
          <span>Refresh</span>
        </Button>
      </div>

      {error && (
        <Alert variant="error" title="Unable to load documents" message={error} />
      )}

      {downloadError && (
        <Alert
          variant="error"
          title="Download Error"
          message={downloadError}
          onClose={() => setDownloadError(null)}
        />
      )}

      <section className="my-doc-category-grid" aria-label="My document categories">
        {DOCUMENT_CATEGORIES.map((category) => {
          const Icon = CATEGORY_ICONS[category.key] || FileCheck2;
          const tone = CATEGORY_TONES[category.key] || 'purple';
          const isSelected = selectedCategory === category.key;
          return (
            <button
              key={category.key}
              type="button"
              className={`my-doc-category-card my-doc-category-card--${tone} ${
                isSelected ? 'my-doc-category-card--active' : ''
              }`.trim()}
              onClick={() => {
                setSelectedCategory((prev) => (prev === category.key ? '' : category.key));
                setCurrentPage(1);
              }}
            >
              <div className="my-doc-category-card__top">
                <div className="my-doc-category-card__icon" aria-hidden="true">
                  <Icon size={20} />
                </div>
                <span className="my-doc-category-card__count">
                  {categoryCounts[category.key]}
                </span>
              </div>
              <h3 className="my-doc-category-card__title">{category.label}</h3>
              <p className="my-doc-category-card__desc">{category.description}</p>
            </button>
          );
        })}
      </section>

      <Card
        title="Uploaded Documents"
        subtitle={`Showing ${filteredDocuments.length} of ${documents.length} records`}
        noPadding
      >
        <div className="my-documents-toolbar">
          <div className="my-documents-toolbar__search">
            <Search size={16} className="my-documents-toolbar__search-icon" aria-hidden="true" />
            <input
              type="text"
              className="my-documents-toolbar__input"
              placeholder="Search title, type, or filename..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(1);
              }}
              aria-label="Search my documents"
            />
          </div>

          <div className="my-documents-toolbar__selects">
            <select
              className="my-documents-toolbar__select"
              value={selectedCategory}
              onChange={(e) => {
                setSelectedCategory(e.target.value);
                setCurrentPage(1);
              }}
              aria-label="Filter by category"
            >
              <option value="">All Categories</option>
              {DOCUMENT_CATEGORIES.map((category) => (
                <option key={category.key} value={category.key}>
                  {category.label}
                </option>
              ))}
            </select>

            <select
              className="my-documents-toolbar__select"
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value);
                setCurrentPage(1);
              }}
              aria-label="Filter by status"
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
          <div className="my-documents-skeleton" role="status" aria-label="Loading your documents">
            {Array.from({ length: 4 }, (_, index) => (
              <div key={index} className="my-documents-skeleton__row">
                <span className="skeleton-block my-documents-skeleton__icon" />
                <div className="my-documents-skeleton__lines">
                  <span className="skeleton-block my-documents-skeleton__line--lg" />
                  <span className="skeleton-block my-documents-skeleton__line--sm" />
                </div>
                <span className="skeleton-block my-documents-skeleton__pill" />
              </div>
            ))}
          </div>
        ) : paginatedDocuments.length === 0 ? (
          <div className="my-documents-empty" role="status">
            <FolderSearch size={28} aria-hidden="true" />
            <p>
              {documents.length === 0
                ? 'No documents have been uploaded to your profile yet.'
                : 'No documents match your selected filters.'}
            </p>
          </div>
        ) : (
          <>
            <div className="my-documents-table-wrap">
              <table className="my-documents-table">
                <thead>
                  <tr>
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
                  {paginatedDocuments.map((doc) => (
                    <tr key={doc.id}>
                      <td>
                        <div className="my-documents-table__title">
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
                        <div className="my-documents-table__actions">
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => setPreviewDocument(doc)}
                          >
                            <Eye size={14} />
                            <span>Preview</span>
                          </Button>
                          <Button
                            size="sm"
                            variant="secondary"
                            onClick={() => handleDownload(doc)}
                          >
                            <Download size={14} />
                            <span>Download</span>
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="my-documents-mobile-list">
              {paginatedDocuments.map((doc) => (
                <article key={doc.id} className="my-documents-mobile-card">
                  <div className="my-documents-mobile-card__top">
                    <div>
                      <p className="my-documents-mobile-card__title">{doc.title}</p>
                      <p className="my-documents-mobile-card__sub">
                        {getCategoryLabel(doc.category)} • {doc.type}
                      </p>
                    </div>
                    <Badge variant={DOCUMENT_STATUS_VARIANTS[doc.status] || 'neutral'}>
                      {doc.status}
                    </Badge>
                  </div>
                  <p className="my-documents-mobile-card__meta">
                    {formatFileTypeLabel(doc.mimeType)} ({formatFileSize(doc.fileSize)}) •{' '}
                    {formatDate(doc.uploadedAt)}
                  </p>
                  <div className="my-documents-mobile-card__actions">
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => setPreviewDocument(doc)}
                    >
                      <Eye size={14} />
                      <span>Preview</span>
                    </Button>
                    <Button
                      size="sm"
                      variant="secondary"
                      onClick={() => handleDownload(doc)}
                    >
                      <Download size={14} />
                      <span>Download</span>
                    </Button>
                  </div>
                </article>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="my-documents-pagination">
                <span className="my-documents-pagination__info">
                  Page {safePage} of {totalPages}
                </span>
                <div className="my-documents-pagination__controls">
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={safePage <= 1}
                  >
                    <ChevronLeft size={15} />
                    <span>Previous</span>
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={safePage >= totalPages}
                  >
                    <span>Next</span>
                    <ChevronRight size={15} />
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </Card>

      <DocumentPreviewModal
        documentRecord={previewDocument}
        onClose={() => setPreviewDocument(null)}
      />
    </div>
  );
}
