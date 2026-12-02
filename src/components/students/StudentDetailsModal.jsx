import { Badge, Button, Modal } from '../common';
import './StudentDetailsModal.css';

const STATUS_VARIANTS = {
  Active: 'success',
  Pending: 'warning',
  Inactive: 'danger',
};

/**
 * Read-only modal showing full student profile details.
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
            <span className="student-details__value">{student.id}</span>
          </div>
          <div className="student-details__item">
            <span className="student-details__label">Status</span>
            <div>
              <Badge variant={STATUS_VARIANTS[student.status] || 'neutral'}>
                {student.status}
              </Badge>
            </div>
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
            <span className="student-details__label">Date of Birth</span>
            <span className="student-details__value">{student.dob || '—'}</span>
          </div>
          <div className="student-details__item">
            <span className="student-details__label">Department</span>
            <span className="student-details__value">{student.department}</span>
          </div>
          <div className="student-details__item">
            <span className="student-details__label">Academic Year</span>
            <span className="student-details__value">{student.year}</span>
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
