import { useState } from 'react';
import {
  AlertTriangle,
  Award,
  Download,
  Eye,
  FileBadge2,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  Loader2,
  RefreshCw,
} from 'lucide-react';
import {
  DOCUMENT_STATUS_VARIANTS,
  formatFileSize,
  formatFileTypeLabel,
  getCategoryLabel,
} from '../constants/documentOptions';
import { downloadDocumentFile } from '../services/documentApi';
import { Alert, Badge, Button, Card, StatCard } from '../components/common';
import { DocumentPreviewModal } from '../components/documents';
import './StudentDashboardPage.css';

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

/**
 * Dedicated dashboard for logged-in students showing only their own profile and documents.
 */
export function StudentDashboardPage({
  studentProfile,
  summary,
  documents = [],
  isLoading = false,
  error = null,
  onRetry,
  onNavigate,
}) {
  const [previewDocument, setPreviewDocument] = useState(null);
  const [downloadError, setDownloadError] = useState(null);

  const safeSummary = summary || {
    totalDocuments: documents.length,
    personalProofs: 0,
    certificates: 0,
    marksheets: 0,
    missingCategories: [],
    missingCount: 0,
  };

  const recentDocuments = documents.slice(0, 5);

  const handleDownload = async (doc) => {
    setDownloadError(null);
    try {
      await downloadDocumentFile(doc.id, doc.originalFilename || doc.title);
    } catch (err) {
      setDownloadError(err.message || 'Unable to download document.');
    }
  };

  if (isLoading && !studentProfile) {
    return (
      <div className="student-dashboard__loading" role="status">
        <Loader2 size={28} aria-hidden="true" />
        <p>Loading your student dashboard...</p>
      </div>
    );
  }

  if (error && !studentProfile) {
    return (
      <div className="student-dashboard">
        <Alert variant="error" title="Unable to load your profile" message={error} />
        {onRetry && (
          <div>
            <Button variant="secondary" onClick={onRetry}>
              <RefreshCw size={16} />
              <span>Retry</span>
            </Button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="student-dashboard">
      <section className="student-welcome">
        <div>
          <p className="student-welcome__eyebrow">Student Portal</p>
          <h2 className="student-welcome__title">
            Welcome, {studentProfile?.name || 'Student'}
          </h2>
          <p className="student-welcome__meta">
            <span>{studentProfile?.studentId || '—'}</span>
            {studentProfile?.department && (
              <>
                <span>•</span>
                <span>{studentProfile.department}</span>
              </>
            )}
            {studentProfile?.year && (
              <>
                <span>•</span>
                <span>{studentProfile.year}</span>
              </>
            )}
          </p>
        </div>
        <div className="student-welcome__actions">
          <Button variant="secondary" onClick={onRetry} disabled={isLoading}>
            <RefreshCw size={16} />
            <span>Refresh</span>
          </Button>
          <Button variant="primary" onClick={() => onNavigate?.('my-documents')}>
            <FolderOpen size={16} />
            <span>My Documents</span>
          </Button>
        </div>
      </section>

      {downloadError && (
        <Alert
          variant="error"
          title="Download Error"
          message={downloadError}
          onClose={() => setDownloadError(null)}
        />
      )}

      <section className="student-dashboard__stats" aria-label="Document summary">
        <StatCard
          label="My Documents"
          value={safeSummary.totalDocuments}
          hint="Total uploaded files"
          icon={FileCheck2}
          tone="primary"
        />
        <StatCard
          label="Personal Proofs"
          value={safeSummary.personalProofs}
          hint="Identity & address proofs"
          icon={FileBadge2}
          tone="navy"
        />
        <StatCard
          label="Certificates"
          value={safeSummary.certificates}
          hint="Course & technical"
          icon={Award}
          tone="success"
        />
        <StatCard
          label="Marksheets"
          value={safeSummary.marksheets}
          hint="Academic transcripts"
          icon={FileSpreadsheet}
          tone="warning"
        />
      </section>

      {safeSummary.missingCount > 0 && (
        <div className="student-dashboard__missing" role="status">
          <AlertTriangle size={16} aria-hidden="true" />
          <span>
            Missing document categories:{' '}
            {safeSummary.missingCategories.map((key) => getCategoryLabel(key)).join(', ')}
          </span>
        </div>
      )}

      <Card
        title="Personal & Academic Information"
        subtitle="Your registered student record"
      >
        <div className="student-profile-grid">
          <div className="student-profile-grid__item">
            <span className="student-profile-grid__label">Student ID</span>
            <span className="student-profile-grid__value">
              {studentProfile?.studentId || '—'}
            </span>
          </div>
          <div className="student-profile-grid__item">
            <span className="student-profile-grid__label">Full Name</span>
            <span className="student-profile-grid__value">
              {studentProfile?.name || '—'}
            </span>
          </div>
          <div className="student-profile-grid__item">
            <span className="student-profile-grid__label">Email Address</span>
            <span className="student-profile-grid__value">
              {studentProfile?.email || '—'}
            </span>
          </div>
          <div className="student-profile-grid__item">
            <span className="student-profile-grid__label">Phone Number</span>
            <span className="student-profile-grid__value">
              {studentProfile?.phone || '—'}
            </span>
          </div>
          <div className="student-profile-grid__item">
            <span className="student-profile-grid__label">Gender</span>
            <span className="student-profile-grid__value">
              {studentProfile?.gender || '—'}
            </span>
          </div>
          <div className="student-profile-grid__item">
            <span className="student-profile-grid__label">Department</span>
            <span className="student-profile-grid__value">
              {studentProfile?.department || '—'}
            </span>
          </div>
          <div className="student-profile-grid__item">
            <span className="student-profile-grid__label">Academic Year</span>
            <span className="student-profile-grid__value">
              {studentProfile?.year || '—'}
            </span>
          </div>
          <div className="student-profile-grid__item">
            <span className="student-profile-grid__label">Registered On</span>
            <span className="student-profile-grid__value">
              {formatDate(studentProfile?.createdAt)}
            </span>
          </div>
          <div className="student-profile-grid__item student-profile-grid__item--full">
            <span className="student-profile-grid__label">Address</span>
            <span className="student-profile-grid__value">
              {studentProfile?.address || '—'}
            </span>
          </div>
        </div>
      </Card>

      <Card
        title="Recent Documents"
        subtitle={`Showing ${recentDocuments.length} of ${documents.length} uploaded documents`}
        headerAction={
          <Button
            variant="secondary"
            size="sm"
            onClick={() => onNavigate?.('my-documents')}
          >
            View All Documents
          </Button>
        }
      >
        {recentDocuments.length === 0 ? (
          <div className="student-dashboard__empty" role="status">
            <FolderOpen size={26} aria-hidden="true" />
            <p>No documents have been uploaded to your profile yet.</p>
          </div>
        ) : (
          <div className="student-recent-docs">
            {recentDocuments.map((doc) => (
              <article key={doc.id} className="student-recent-doc">
                <div className="student-recent-doc__left">
                  <div className="student-recent-doc__icon" aria-hidden="true">
                    <FileText size={18} />
                  </div>
                  <div className="student-recent-doc__info">
                    <div className="student-recent-doc__title-row">
                      <h4>{doc.title}</h4>
                      <Badge variant={DOCUMENT_STATUS_VARIANTS[doc.status] || 'neutral'}>
                        {doc.status}
                      </Badge>
                    </div>
                    <p>
                      {getCategoryLabel(doc.category)} • {doc.type} •{' '}
                      {formatFileTypeLabel(doc.mimeType)} ({formatFileSize(doc.fileSize)}) •{' '}
                      {formatDate(doc.uploadedAt)}
                    </p>
                  </div>
                </div>
                <div className="student-recent-doc__actions">
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => setPreviewDocument(doc)}
                  >
                    <Eye size={14} />
                    <span>Preview</span>
                  </Button>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleDownload(doc)}
                  >
                    <Download size={14} />
                    <span>Download</span>
                  </Button>
                </div>
              </article>
            ))}
          </div>
        )}
      </Card>

      <DocumentPreviewModal
        documentRecord={previewDocument}
        onClose={() => setPreviewDocument(null)}
      />
    </div>
  );
}
