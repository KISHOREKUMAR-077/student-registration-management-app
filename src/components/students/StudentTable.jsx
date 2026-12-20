import { AlertCircle, Eye, FolderOpen, Loader2, Pencil, RefreshCw, SearchX, Trash2 } from 'lucide-react';
import { Button } from '../common';
import './StudentTable.css';

function getInitials(name = '') {
  return name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

/**
 * Responsive data view: full table on desktop/tablet and stacked cards on mobile.
 */
export function StudentTable({
  students,
  isLoading = false,
  loadError = null,
  onRetryLoad,
  searchQuery = '',
  onClearSearch,
  onView,
  onOpenDocuments,
  onEdit,
  onDelete,
}) {
  const trimmedSearch = searchQuery.trim();

  if (isLoading && !students.length) {
    return (
      <div className="student-table__empty" role="status">
        <Loader2 size={28} aria-hidden="true" />
        <p>Loading student records from MySQL...</p>
      </div>
    );
  }

  if (loadError && !students.length) {
    return (
      <div className="student-table__empty" role="alert">
        <AlertCircle size={28} aria-hidden="true" />
        <p>{loadError}</p>
        {onRetryLoad && (
          <Button variant="secondary" size="sm" onClick={onRetryLoad}>
            <RefreshCw size={14} />
            <span>Retry</span>
          </Button>
        )}
      </div>
    );
  }

  if (!students.length) {
    return (
      <div className="student-table__empty" role="status">
        <SearchX size={28} aria-hidden="true" />
        <p>
          {trimmedSearch
            ? `No students found matching "${trimmedSearch}". Try searching by another name, email, or student ID.`
            : 'No student records found. Click "Add Student" to register your first student.'}
        </p>
        {trimmedSearch && onClearSearch && (
          <Button variant="secondary" size="sm" onClick={onClearSearch}>
            Clear Search
          </Button>
        )}
      </div>
    );
  }

  return (
    <>
      <div className="student-table-wrap">
        <table className="student-table">
          <thead>
            <tr>
              <th>Student ID</th>
              <th>Student Name</th>
              <th>Email</th>
              <th>Phone Number</th>
              <th>Department</th>
              <th>Year</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.map((student) => {
              const displayId = student.studentId || student.id;
              return (
                <tr key={student.id}>
                  <td className="student-table__id">{displayId}</td>
                  <td>
                    <div className="student-table__name-cell">
                      <span className="student-table__avatar" aria-hidden="true">
                        {getInitials(student.name)}
                      </span>
                      <span className="student-table__name">{student.name}</span>
                    </div>
                  </td>
                  <td>{student.email}</td>
                  <td>{student.phone}</td>
                  <td>{student.department || '—'}</td>
                  <td>{student.year || '—'}</td>
                  <td>
                    <div className="student-table__actions">
                      <button
                        type="button"
                        className="student-table__action-btn"
                        title="View student details"
                        aria-label={`View ${student.name}`}
                        onClick={() => onView?.(student)}
                      >
                        <Eye size={15} />
                      </button>
                      <button
                        type="button"
                        className="student-table__action-btn"
                        title="Student documents"
                        aria-label={`Documents for ${student.name}`}
                        onClick={() => onOpenDocuments?.(student)}
                      >
                        <FolderOpen size={15} />
                      </button>
                      <button
                        type="button"
                        className="student-table__action-btn"
                        title="Edit student"
                        aria-label={`Edit ${student.name}`}
                        onClick={() => onEdit?.(student)}
                      >
                        <Pencil size={15} />
                      </button>
                      <button
                        type="button"
                        className="student-table__action-btn student-table__action-btn--danger"
                        title="Delete student"
                        aria-label={`Delete ${student.name}`}
                        onClick={() => onDelete?.(student)}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div className="student-mobile-list" aria-label="Student records list">
        {students.map((student) => {
          const displayId = student.studentId || student.id;
          return (
            <article key={student.id} className="student-mobile-card">
              <div className="student-mobile-card__top">
                <div className="student-table__name-cell">
                  <span className="student-table__avatar" aria-hidden="true">
                    {getInitials(student.name)}
                  </span>
                  <div>
                    <p className="student-table__name">{student.name}</p>
                    <p className="student-table__id">{displayId}</p>
                  </div>
                </div>
              </div>

              <div className="student-mobile-card__meta">
                <div className="student-mobile-card__field student-mobile-card__field--full">
                  <span className="student-mobile-card__label">Email</span>
                  <span className="student-mobile-card__value">{student.email}</span>
                </div>
                <div className="student-mobile-card__field">
                  <span className="student-mobile-card__label">Phone</span>
                  <span className="student-mobile-card__value">{student.phone}</span>
                </div>
                <div className="student-mobile-card__field">
                  <span className="student-mobile-card__label">Year</span>
                  <span className="student-mobile-card__value">{student.year || '—'}</span>
                </div>
                <div className="student-mobile-card__field student-mobile-card__field--full">
                  <span className="student-mobile-card__label">Department</span>
                  <span className="student-mobile-card__value">{student.department || '—'}</span>
                </div>
              </div>

              <div className="student-mobile-card__actions">
                <Button variant="secondary" size="sm" onClick={() => onView?.(student)}>
                  <Eye size={14} />
                  <span>View</span>
                </Button>
                <Button variant="secondary" size="sm" onClick={() => onOpenDocuments?.(student)}>
                  <FolderOpen size={14} />
                  <span>Docs</span>
                </Button>
                <Button variant="secondary" size="sm" onClick={() => onEdit?.(student)}>
                  <Pencil size={14} />
                  <span>Edit</span>
                </Button>
                <Button variant="danger" size="sm" onClick={() => onDelete?.(student)}>
                  <Trash2 size={14} />
                  <span>Delete</span>
                </Button>
              </div>
            </article>
          );
        })}
      </div>
    </>
  );
}
