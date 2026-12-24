import { useState } from 'react';
import {
  AlertTriangle,
  Award,
  BookOpen,
  Download,
  Eye,
  FileBadge2,
  FileCheck2,
  FileSpreadsheet,
  FileText,
  FolderOpen,
  RefreshCw,
  User,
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

function getInitials(name = '') {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('') || 'ST'
  );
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

  const completedCategories = Math.max(0, 3 - (safeSummary.missingCount || 0));
  const completionPct = Math.round((completedCategories / 3) * 100);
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
      <div className="student-dashboard-skeleton" role="status" aria-label="Loading student dashboard">
        <div className="skeleton-block student-dashboard-skeleton__hero" />
        <div className="student-dashboard__stats">
          {Array.from({ length: 4 }, (_, index) => (
            <div key={index} className="skeleton-block student-dashboard-skeleton__stat" />
          ))}
        </div>
        <div className="student-info-split">
          <div className="skeleton-block student-dashboard-skeleton__card" />
          <div className="skeleton-block student-dashboard-skeleton__card" />
        </div>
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
      <section className="student-hero">
        <div className="student-hero__shapes" aria-hidden="true">
          <span className="student-hero__orb student-hero__orb--1" />
          <span className="student-hero__orb student-hero__orb--2" />
        </div>
        <div className="student-hero__identity">
          <div className="student-hero__avatar" aria-hidden="true">
            {getInitials(studentProfile?.name)}
          </div>
          <div>
            <p className="student-hero__eyebrow">Student Portal</p>
            <h2 className="student-hero__title">
              Welcome back, {studentProfile?.name || 'Student'}
            </h2>
            <div className="student-hero__chips">
              <span className="student-hero__chip student-hero__chip--teal">
                {studentProfile?.studentId || '—'}
              </span>
              {studentProfile?.department && (
                <span className="student-hero__chip">{studentProfile.department}</span>
              )}
              {studentProfile?.year && (
                <span className="student-hero__chip">{studentProfile.year}</span>
              )}
            </div>
          </div>
        </div>

        <div className="student-hero__actions">
          <Button
            variant="secondary"
            onClick={onRetry}
            disabled={isLoading}
            className="student-hero__btn-refresh"
          >
            <RefreshCw size={16} />
            <span>Refresh</span>
          </Button>
          <Button variant="accent" onClick={() => onNavigate?.('my-documents')}>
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
          tone="blue"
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
          tone="orange"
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

      <div className="student-info-split">
        <Card
          title="Personal Profile"
          subtitle="Your verified contact and identity details"
          headerAction={
            <span className="student-card-badge">
              <User size={14} />
              <span>Profile</span>
            </span>
          }
        >
          <div className="student-profile-grid">
            <div className="student-profile-grid__item">
              <span className="student-profile-grid__label">Full Name</span>
              <span className="student-profile-grid__value">
                {studentProfile?.name || '—'}
              </span>
            </div>
            <div className="student-profile-grid__item">
              <span className="student-profile-grid__label">Gender</span>
              <span className="student-profile-grid__value">
                {studentProfile?.gender || '—'}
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
            <div className="student-profile-grid__item student-profile-grid__item--full">
              <span className="student-profile-grid__label">Residential Address</span>
              <span className="student-profile-grid__value">
                {studentProfile?.address || '—'}
              </span>
            </div>
          </div>
        </Card>

        <Card
          title="Academic Information"
          subtitle="Enrollment status and document completion"
          headerAction={
            <span className="student-card-badge student-card-badge--indigo">
              <BookOpen size={14} />
              <span>Academic</span>
            </span>
          }
        >
          <div className="student-profile-grid">
            <div className="student-profile-grid__item">
              <span className="student-profile-grid__label">Student ID</span>
              <span className="student-profile-grid__value student-profile-grid__value--mono">
                {studentProfile?.studentId || '—'}
              </span>
            </div>
            <div className="student-profile-grid__item">
              <span className="student-profile-grid__label">Registered On</span>
              <span className="student-profile-grid__value">
                {formatDate(studentProfile?.createdAt)}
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
            <div className="student-profile-grid__item student-profile-grid__item--full">
              <div className="student-completion">
                <div className="student-completion__head">
                  <span className="student-profile-grid__label">
                    Document Category Coverage
                  </span>
                  <strong>
                    {completedCategories} / 3 categories ({completionPct}%)
                  </strong>
                </div>
                <div className="student-completion__track">
                  <div
                    className="student-completion__fill"
                    style={{ width: `${completionPct}%` }}
                  />
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>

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
