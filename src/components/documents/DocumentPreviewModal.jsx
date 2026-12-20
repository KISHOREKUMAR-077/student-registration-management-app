import { useEffect, useState } from 'react';
import { Download, Loader2, ShieldCheck } from 'lucide-react';
import {
  formatFileSize,
  formatFileTypeLabel,
  getCategoryLabel,
} from '../../constants/documentOptions';
import {
  downloadDocumentFile,
  fetchDocumentViewBlobUrl,
} from '../../services/documentApi';
import { Alert, Button, Modal } from '../common';
import './DocumentPreviewModal.css';

function DocumentPreviewBody({ documentRecord, onClose }) {
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [blobUrl, setBlobUrl] = useState(null);
  const [isDownloading, setIsDownloading] = useState(false);

  useEffect(() => {
    let isActive = true;
    let activeBlobUrl = null;

    fetchDocumentViewBlobUrl(documentRecord.id)
      .then((objectUrl) => {
        if (isActive) {
          activeBlobUrl = objectUrl;
          setBlobUrl(objectUrl);
          setError(null);
        } else {
          URL.revokeObjectURL(objectUrl);
        }
      })
      .catch((err) => {
        if (isActive) {
          setError(err.message || 'Unable to load authenticated document preview.');
        }
      })
      .finally(() => {
        if (isActive) {
          setIsLoading(false);
        }
      });

    return () => {
      isActive = false;
      if (activeBlobUrl) {
        URL.revokeObjectURL(activeBlobUrl);
      }
    };
  }, [documentRecord.id]);

  const handleDownload = async () => {
    if (isDownloading) return;
    setIsDownloading(true);
    try {
      await downloadDocumentFile(
        documentRecord.id,
        documentRecord.originalFilename || documentRecord.title
      );
    } catch (err) {
      setError(err.message || 'Unable to download document.');
    } finally {
      setIsDownloading(false);
    }
  };

  const doc = documentRecord;
  const isImage = doc?.mimeType?.startsWith('image/');
  const isPdf = doc?.mimeType === 'application/pdf';

  return (
    <Modal
      isOpen
      title={doc?.title || 'Document Preview'}
      onClose={onClose}
      wide
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
          <Button
            variant="primary"
            onClick={handleDownload}
            disabled={isDownloading || isLoading}
          >
            <Download size={16} />
            <span>{isDownloading ? 'Downloading...' : 'Download File'}</span>
          </Button>
        </>
      }
    >
      <div className="doc-preview">
        <div className="doc-preview__meta">
          <span>
            <strong>Category:</strong> {getCategoryLabel(doc.category)}
          </span>
          <span>
            <strong>Type:</strong> {doc.type}
          </span>
          <span>
            <strong>Format:</strong> {formatFileTypeLabel(doc.mimeType)} (
            {formatFileSize(doc.fileSize)})
          </span>
        </div>

        {blobUrl && (
          <div className="doc-preview__security">
            <ShieldCheck size={15} aria-hidden="true" />
            <span>
              Loaded over authenticated session into a temporary in-memory Blob URL.
            </span>
          </div>
        )}

        {error && (
          <Alert
            variant="error"
            title="Preview Unavailable"
            message={error}
          />
        )}

        {isLoading && (
          <div className="doc-preview__loading" role="status">
            <Loader2 size={24} aria-hidden="true" />
            <p>Loading secure preview...</p>
          </div>
        )}

        {!isLoading && blobUrl && (
          <div className="doc-preview__viewport">
            {isImage && (
              <img
                src={blobUrl}
                alt={doc.title}
                className="doc-preview__image"
              />
            )}
            {isPdf && (
              <iframe
                src={blobUrl}
                title={doc.title}
                className="doc-preview__pdf"
              />
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}

export function DocumentPreviewModal({ documentRecord, onClose }) {
  if (!documentRecord?.id) {
    return null;
  }

  return (
    <DocumentPreviewBody
      key={documentRecord.id}
      documentRecord={documentRecord}
      onClose={onClose}
    />
  );
}
