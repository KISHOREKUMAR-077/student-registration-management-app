import { Button, Modal } from '../common';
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

/**
 * Read-only modal showing full student profile details from MySQL.
 */
export function StudentDetailsModal({ student, onClose, onEdit }) {
  return (
    <Modal
      isOpen={Boolean(student)}
      title="Student Profile"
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
      )}
    </Modal>
  );
}
