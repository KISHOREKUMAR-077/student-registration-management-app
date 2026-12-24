import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ChevronLeft,
  ChevronRight,
  Eye,
  FolderOpen,
  MoreVertical,
  Pencil,
  RefreshCw,
  SearchX,
  Trash2,
} from 'lucide-react';
import { ACADEMIC_YEAR_OPTIONS, DEPARTMENT_OPTIONS } from '../../constants/studentOptions';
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

function getAvatarTone(name = '') {
  const sum = Array.from(name).reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const tones = ['purple', 'blue', 'orange', 'pink'];
  return tones[sum % tones.length];
}

function buildPageNumbers(currentPage, totalPages) {
  if (totalPages <= 5) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }
  const start = Math.max(1, Math.min(currentPage - 2, totalPages - 4));
  return Array.from({ length: 5 }, (_, index) => start + index);
}

/**
 * Responsive student data view with department/year filtering, action dropdowns, and pagination.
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
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [yearFilter, setYearFilter] = useState('');
  const [pageSize, setPageSize] = useState(8);
  const [currentPage, setCurrentPage] = useState(1);
  const [openMenuId, setOpenMenuId] = useState(null);
  const tableContainerRef = useRef(null);

  useEffect(() => {
    if (openMenuId === null) {
      return undefined;
    }
    const handleOutsideClick = (event) => {
      if (tableContainerRef.current && !tableContainerRef.current.contains(event.target)) {
        setOpenMenuId(null);
      }
    };
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        setOpenMenuId(null);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [openMenuId]);

  const trimmedSearch = searchQuery.trim();

  const filteredBySelects = useMemo(() => {
    return students.filter((student) => {
      if (departmentFilter && student.department !== departmentFilter) {
        return false;
      }
      if (yearFilter && student.year !== yearFilter) {
        return false;
      }
      return true;
    });
  }, [students, departmentFilter, yearFilter]);

  const totalItems = filteredBySelects.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(currentPage, totalPages);

  const paginatedStudents = useMemo(() => {
    const startIndex = (safePage - 1) * pageSize;
    return filteredBySelects.slice(startIndex, startIndex + pageSize);
  }, [filteredBySelects, safePage, pageSize]);

  const pageNumbers = useMemo(
    () => buildPageNumbers(safePage, totalPages),
    [safePage, totalPages]
  );

  const hasActiveFilters = Boolean(trimmedSearch || departmentFilter || yearFilter);

  const handleClearAllFilters = () => {
    setDepartmentFilter('');
    setYearFilter('');
    setCurrentPage(1);
    onClearSearch?.();
  };

  if (isLoading && !students.length) {
    return (
      <div className="student-table-skeleton" role="status" aria-label="Loading students">
        {Array.from({ length: 5 }, (_, idx) => (
          <div key={idx} className="student-table-skeleton__row">
            <span className="skeleton-block student-table-skeleton__avatar" />
            <div className="student-table-skeleton__lines">
              <span className="skeleton-block student-table-skeleton__line--lg" />
              <span className="skeleton-block student-table-skeleton__line--sm" />
            </div>
            <span className="skeleton-block student-table-skeleton__pill" />
            <span className="skeleton-block student-table-skeleton__pill" />
          </div>
        ))}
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

  const startRange = totalItems === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endRange = Math.min(safePage * pageSize, totalItems);

  return (
    <div ref={tableContainerRef}>
      {students.length > 0 && (
        <div className="student-table-toolbar">
          <div className="student-table-toolbar__filters">
            <select
              className="student-table-toolbar__select"
              value={departmentFilter}
              onChange={(e) => {
                setDepartmentFilter(e.target.value);
                setCurrentPage(1);
              }}
              aria-label="Filter students by department"
            >
              <option value="">All Departments</option>
              {DEPARTMENT_OPTIONS.map((dept) => (
                <option key={dept} value={dept}>
                  {dept}
                </option>
              ))}
            </select>

            <select
              className="student-table-toolbar__select"
              value={yearFilter}
              onChange={(e) => {
                setYearFilter(e.target.value);
                setCurrentPage(1);
              }}
              aria-label="Filter students by academic year"
            >
              <option value="">All Academic Years</option>
              {ACADEMIC_YEAR_OPTIONS.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>

            {hasActiveFilters && (
              <Button variant="ghost" size="sm" onClick={handleClearAllFilters}>
                Clear Filters
              </Button>
            )}
          </div>

          <div className="student-table-toolbar__meta">
            <span>Rows:</span>
            <select
              className="student-table-toolbar__select student-table-toolbar__select--compact"
              value={pageSize}
              onChange={(e) => {
                setPageSize(Number(e.target.value));
                setCurrentPage(1);
              }}
              aria-label="Rows per page"
            >
              <option value={5}>5</option>
              <option value={8}>8</option>
              <option value={15}>15</option>
              <option value={25}>25</option>
            </select>
          </div>
        </div>
      )}

      {!paginatedStudents.length ? (
        <div className="student-table__empty" role="status">
          <SearchX size={28} aria-hidden="true" />
          <p>
            {hasActiveFilters
              ? 'No students match your current search or filter criteria.'
              : 'No student records found. Click "Add Student" to register your first student.'}
          </p>
          {hasActiveFilters && (
            <Button variant="secondary" size="sm" onClick={handleClearAllFilters}>
              Clear Filters
            </Button>
          )}
        </div>
      ) : (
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
                  <th className="student-table__th-actions">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedStudents.map((student, index) => {
                  const displayId = student.studentId || student.id;
                  const tone = getAvatarTone(student.name);
                  const isMenuOpen = openMenuId === student.id;
                  const openUpwards =
                    paginatedStudents.length >= 4 && index >= paginatedStudents.length - 2;

                  return (
                    <tr key={student.id}>
                      <td>
                        <span className="student-table__id-pill">{displayId}</span>
                      </td>
                      <td>
                        <div className="student-table__name-cell">
                          <span
                            className={`student-table__avatar student-table__avatar--${tone}`.trim()}
                            aria-hidden="true"
                          >
                            {getInitials(student.name)}
                          </span>
                          <span className="student-table__name">{student.name}</span>
                        </div>
                      </td>
                      <td className="student-table__email">{student.email}</td>
                      <td>{student.phone}</td>
                      <td>{student.department || '—'}</td>
                      <td>
                        {student.year ? (
                          <span className="student-table__year-pill">{student.year}</span>
                        ) : (
                          '—'
                        )}
                      </td>
                      <td>
                        <div className="student-table__actions">
                          <button
                            type="button"
                            className="student-table__action-btn"
                            title="View student profile"
                            aria-label={`View ${student.name}`}
                            onClick={() => onView?.(student)}
                          >
                            <Eye size={15} />
                          </button>

                          <div className="student-table__menu-wrap">
                            <button
                              type="button"
                              className={`student-table__action-btn ${
                                isMenuOpen ? 'student-table__action-btn--active' : ''
                              }`.trim()}
                              title="More actions"
                              aria-label={`Actions for ${student.name}`}
                              aria-expanded={isMenuOpen}
                              aria-haspopup="menu"
                              onClick={() =>
                                setOpenMenuId((prev) => (prev === student.id ? null : student.id))
                              }
                            >
                              <MoreVertical size={15} />
                            </button>

                            {isMenuOpen && (
                              <div
                                className={`student-table__dropdown ${
                                  openUpwards ? 'student-table__dropdown--up' : ''
                                }`.trim()}
                                role="menu"
                                aria-label={`Actions for ${student.name}`}
                              >
                                <button
                                  type="button"
                                  className="student-table__dropdown-item"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    onView?.(student);
                                  }}
                                >
                                  <Eye size={15} />
                                  <span>View Profile</span>
                                </button>
                                <button
                                  type="button"
                                  className="student-table__dropdown-item"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    onOpenDocuments?.(student);
                                  }}
                                >
                                  <FolderOpen size={15} />
                                  <span>Manage Documents</span>
                                </button>
                                <button
                                  type="button"
                                  className="student-table__dropdown-item"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    onEdit?.(student);
                                  }}
                                >
                                  <Pencil size={15} />
                                  <span>Edit Student</span>
                                </button>
                                <div className="student-table__dropdown-divider" />
                                <button
                                  type="button"
                                  className="student-table__dropdown-item student-table__dropdown-item--danger"
                                  role="menuitem"
                                  onClick={() => {
                                    setOpenMenuId(null);
                                    onDelete?.(student);
                                  }}
                                >
                                  <Trash2 size={15} />
                                  <span>Delete Student</span>
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="student-mobile-list" aria-label="Student records list">
            {paginatedStudents.map((student) => {
              const displayId = student.studentId || student.id;
              const tone = getAvatarTone(student.name);
              return (
                <article key={student.id} className="student-mobile-card">
                  <div className="student-mobile-card__top">
                    <div className="student-table__name-cell">
                      <span
                        className={`student-table__avatar student-table__avatar--${tone}`.trim()}
                        aria-hidden="true"
                      >
                        {getInitials(student.name)}
                      </span>
                      <div>
                        <p className="student-table__name">{student.name}</p>
                        <p className="student-table__id">{displayId}</p>
                      </div>
                    </div>
                    {student.year && (
                      <span className="student-table__year-pill">{student.year}</span>
                    )}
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
                      <span className="student-mobile-card__label">Department</span>
                      <span className="student-mobile-card__value">
                        {student.department || '—'}
                      </span>
                    </div>
                  </div>

                  <div className="student-mobile-card__actions">
                    <Button variant="secondary" size="sm" onClick={() => onView?.(student)}>
                      <Eye size={14} />
                      <span>View</span>
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => onOpenDocuments?.(student)}
                    >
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

          <div className="student-pagination">
            <span className="student-pagination__info">
              Showing <strong>{startRange}</strong>–<strong>{endRange}</strong> of{' '}
              <strong>{totalItems}</strong> students
            </span>
            <div className="student-pagination__controls">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={safePage <= 1}
              >
                <ChevronLeft size={15} />
                <span>Previous</span>
              </Button>

              <div className="student-pagination__numbers" aria-label="Page numbers">
                {pageNumbers.map((page) => (
                  <button
                    key={page}
                    type="button"
                    className={`student-pagination__num ${
                      page === safePage ? 'student-pagination__num--active' : ''
                    }`.trim()}
                    onClick={() => setCurrentPage(page)}
                    aria-current={page === safePage ? 'page' : undefined}
                  >
                    {page}
                  </button>
                ))}
              </div>

              <Button
                variant="secondary"
                size="sm"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={safePage >= totalPages}
              >
                <span>Next</span>
                <ChevronRight size={15} />
              </Button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
