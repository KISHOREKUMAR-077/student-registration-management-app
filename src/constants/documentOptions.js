export const MAX_DOCUMENT_SIZE_BYTES = 10 * 1024 * 1024; // 10 MB

export const ACCEPTED_DOCUMENT_EXTENSIONS = '.pdf,.jpg,.jpeg,.png';

export const ACCEPTED_DOCUMENT_MIME_TYPES = [
  'application/pdf',
  'image/jpeg',
  'image/png',
];

export const DOCUMENT_CATEGORIES = [
  {
    key: 'personal_proofs',
    label: 'Personal Proofs',
    shortLabel: 'Personal Proof',
    description: 'Government IDs and address verification proofs',
    types: [
      'Aadhaar Card',
      'Passport',
      'Voter ID',
      'Driving Licence',
      'Address Proof',
      'Other Identity Proof',
    ],
  },
  {
    key: 'certificates',
    label: 'Certificates',
    shortLabel: 'Certificate',
    description: 'Courses, internships, technical, and achievement records',
    types: [
      'Course Completion Certificate',
      'Internship Certificate',
      'Technical Certificate',
      'Achievement Certificate',
      'Other Certificates',
    ],
  },
  {
    key: 'academic_marksheets',
    label: 'Academic Marksheets',
    shortLabel: 'Marksheet',
    description: 'School, semester, and university academic transcripts',
    types: [
      '10th Marksheet',
      '12th Marksheet',
      'Semester Marksheet',
      'University Marksheet',
      'Other Academic Documents',
    ],
  },
];

export const DOCUMENT_CATEGORY_MAP = Object.fromEntries(
  DOCUMENT_CATEGORIES.map((category) => [category.key, category])
);

export const DOCUMENT_STATUS_OPTIONS = ['Uploaded', 'Verified', 'Pending', 'Rejected'];

export const DOCUMENT_STATUS_VARIANTS = {
  Uploaded: 'neutral',
  Verified: 'success',
  Pending: 'warning',
  Rejected: 'danger',
};

export function getCategoryLabel(categoryKey) {
  return DOCUMENT_CATEGORY_MAP[categoryKey]?.label || categoryKey;
}

export function getDocumentTypesForCategory(categoryKey) {
  return DOCUMENT_CATEGORY_MAP[categoryKey]?.types || [];
}

export function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes < 0) return '—';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatFileTypeLabel(mimeType) {
  if (mimeType === 'application/pdf') return 'PDF';
  if (mimeType === 'image/jpeg') return 'JPEG';
  if (mimeType === 'image/png') return 'PNG';
  return mimeType || 'File';
}
