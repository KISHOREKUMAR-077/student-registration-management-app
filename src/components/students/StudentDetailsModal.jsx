import { useState } from 'react';
import { FileText, User } from 'lucide-react';
import { Button, Modal } from '../common';
import { StudentDocumentsTab } from '../documents';
import './StudentDetailsModal.css';

function formatRegisteredDate(createdAt) {
  if (!createdAt) {
    return '—';
  }
  const parsed = new Date(createdAt);
  if (Number.isNaN(parsed.getTime())) {
    return '—';
  }
  return parsed.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

function StudentDetailsContent({
  student,
  initialTab,
  currentUser,
  onLoginSuccess,
  onDocumentsMutated,
}) {
  const [activeTab, setActiveTab] = useState(initialTab || 'profile');

  return (
    <div className="student-details">
      <div className="student-details__tabs" role="tablist" aria-label="Student profile sections">
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'profile'}
          className={`student-details__tab ${
            activeTab === 'profile' ? 'student-details__tab--active' : ''
          }`.trim()}
          onClick={() => setActiveTab('profile')}
        >
          <User size={15} />
          <span>Profile Overview</span>
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === 'documents'}
          className={`student-details__tab ${
            activeTab === 'documents' ? 'student-details__tab--active' : ''
          }`.trim()}
          onClick={() => setActiveTab('documents')}
        >
          <FileText size={15} />
          <span>Documents</span>
        </button>
      </div>

      {activeTab === 'profile' ? (
        <div className="student-details__grid">
          <div className="student-details__item">
            <span className="student-details__label">Student ID</span>
            <span className="student-details__value">{student.studentId || student.id}</span>
          </div>
          <div className="student-details__item">
            <span className="student-details__label">Registered On</span>
            <span className="student-details__value">
              {formatRegisteredDate(student.createdAt)}
            </span>
          </div>
          <div className="student-details__item">
            <span className="student-details__label">Full Name</span>
            <span className="student-details__value">{student.name}</span>
          </div>
          <div className="student-details__item">
            <span className="student-details__label">Email Address</span>
            <span className="student-details__value">{student.email}</span>
          </div>
          <div className="student-details__item">
            <span className="student-details__label">Phone Number</span>
            <span className="student-details__value">{student.phone}</span>
          </div>
          <div className="student-details__item">
            <span className="student-details__label">Gender</span>
            <span className="student-details__value">{student.gender || '—'}</span>
          </div>
          <div className="student-details__item">
            <span className="student-details__label">Department</span>
            <span className="student-details__value">{student.department || '—'}</span>
          </div>
          <div className="student-details__item">
            <span className="student-details__label">Academic Year</span>
            <span className="student-details__value">{student.year || '—'}</span>
          </div>
          <div className="student-details__item student-details__item--full">
            <span className="student-details__label">Address</span>
            <span className="student-details__value">{student.address || '—'}</span>
          </div>
        </div>
      ) : (
        <StudentDocumentsTab
          student={student}
          currentUser={currentUser}
          onLoginSuccess={onLoginSuccess}
          onDocumentsMutated={onDocumentsMutated}
        />
      )}
    </div>
  );
}

/**
 * Read-only modal showing full student profile details and integrated Documents tab.
 */
export function StudentDetailsModal({
  student,
  initialTab = 'profile',
  onClose,
  onEdit,
  currentUser,
  onLoginSuccess,
  onDocumentsMutated,
}) {
  return (
    <Modal
      isOpen={Boolean(student)}
      title={student ? `${student.name} (${student.studentId || student.id})` : 'Student Profile'}
      onClose={onClose}
      wide
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
          {student && (
            <Button
              variant="primary"
              onClick={() => {
                onClose();
                onEdit?.(student);
              }}
            >
              Edit Student
            </Button>
          )}
        </>
      }
    >
      {student && (
        <StudentDetailsContent
          key={`${student.id}-${initialTab}`}
          student={student}
          initialTab={initialTab}
          currentUser={currentUser}
          onLoginSuccess={onLoginSuccess}
          onDocumentsMutated={onDocumentsMutated}
        />
      )}
    </Modal>
  );
}
