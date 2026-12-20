const DOCUMENT_CATEGORIES = {
  personal_proofs: {
    key: 'personal_proofs',
    label: 'Personal Proofs',
    types: [
      'Aadhaar Card',
      'Passport',
      'Voter ID',
      'Driving Licence',
      'Address Proof',
      'Other Identity Proof',
    ],
  },
  certificates: {
    key: 'certificates',
    label: 'Certificates',
    types: [
      'Course Completion Certificate',
      'Internship Certificate',
      'Technical Certificate',
      'Achievement Certificate',
      'Other Certificates',
    ],
  },
  academic_marksheets: {
    key: 'academic_marksheets',
    label: 'Academic Marksheets',
    types: [
      '10th Marksheet',
      '12th Marksheet',
      'Semester Marksheet',
      'University Marksheet',
      'Other Academic Documents',
    ],
  },
};

const VALID_CATEGORY_KEYS = Object.keys(DOCUMENT_CATEGORIES);

const VALID_DOCUMENT_STATUSES = ['Uploaded', 'Verified', 'Pending', 'Rejected'];

const isValidCategory = (category) => VALID_CATEGORY_KEYS.includes(category);

const isValidDocumentTypeForCategory = (category, documentType) => {
  const entry = DOCUMENT_CATEGORIES[category];
  if (!entry) return false;
  return entry.types.includes(documentType);
};

module.exports = {
  DOCUMENT_CATEGORIES,
  VALID_CATEGORY_KEYS,
  VALID_DOCUMENT_STATUSES,
  isValidCategory,
  isValidDocumentTypeForCategory,
};
