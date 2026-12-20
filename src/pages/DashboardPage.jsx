import { useState } from 'react';
import { ArrowLeft, RefreshCw, UserPlus } from 'lucide-react';
import { Alert, Button, Card, ConfirmDialog } from '../components/common';
import { DocumentsPage } from '../components/documents';
import {
  StudentDetailsModal,
  StudentRegistrationForm,
  StudentStats,
  StudentTable,
} from '../components/students';
import { filterStudents } from '../utils/studentUtils';
import './DashboardPage.css';

/**
 * Main admin dashboard page supporting Student CRUD, Search, and Document Management.
 */
export function DashboardPage({
  activeView,
  students,
  documentStats = null,
  isLoading = false,
  loadError = null,
  onRetryLoad,
  searchQuery,
  onClearSearch,
  editingStudent,
  feedbackBanner,
  onDismissFeedback,
  onNavigate,
  onRegisterStudent,
  onStartEdit,
  onUpdateStudent,
  onCancelEdit,
  onDeleteStudent,
  currentUser,
  onLoginSuccess,
  onDocumentsMutated,
}) {
  const [viewingStudent, setViewingStudent] = useState(null);
  const [detailsInitialTab, setDetailsInitialTab] = useState('profile');
  const [studentToDelete, setStudentToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const filteredStudents = filterStudents(students, searchQuery);
  const isEditing = Boolean(editingStudent);

  if (activeView === 'documents' && !isEditing) {
    return (
      <DocumentsPage
        students={students}
        currentUser={currentUser}
        onLoginSuccess={onLoginSuccess}
        onDocumentsMutated={onDocumentsMutated}
      />
    );
  }

  if (activeView === 'add-student' || isEditing) {
    const editingDisplayId = editingStudent?.studentId || editingStudent?.id;
    return (
      <div className="dashboard-page">
        <div className="dashboard-page__topbar">
          <div>
            <h2 className="dashboard-page__heading">
              {isEditing ? `Edit Student (${editingDisplayId})` : 'Student Registration'}
            </h2>
            <p className="dashboard-page__subheading">
              {isEditing
                ? 'Update student information below and save changes to MySQL.'
                : 'Register a new student record and save it to MySQL.'}
            </p>
          </div>
          <Button
            variant="secondary"
            onClick={() => (isEditing ? onCancelEdit() : onNavigate('dashboard'))}
          >
            <ArrowLeft size={16} />
            <span>Back</span>
          </Button>
        </div>

        <Card
          title={isEditing ? 'Edit Student Details' : 'New Student Details'}
          subtitle="Fields marked with * are required"
        >
          <StudentRegistrationForm
            key={editingStudent ? editingStudent.id : 'create'}
            existingStudents={students}
            initialStudent={editingStudent}
            onRegisterStudent={onRegisterStudent}
            onUpdateStudent={onUpdateStudent}
            onCancel={() => (isEditing ? onCancelEdit() : onNavigate('dashboard'))}
          />
        </Card>
      </div>
    );
  }

  const addStudentButton = (
    <Button onClick={() => onNavigate('add-student')}>
      <UserPlus size={16} />
      <span>Add Student</span>
    </Button>
  );

  const handleConfirmDelete = async () => {
    if (!studentToDelete || isDeleting) {
      return;
    }
    setIsDeleting(true);
    try {
      await onDeleteStudent(studentToDelete);
    } finally {
      setIsDeleting(false);
      setStudentToDelete(null);
    }
  };

  const openStudentModal = (student, tab = 'profile') => {
    setDetailsInitialTab(tab);
    setViewingStudent(student);
  };

  return (
    <div className="dashboard-page">
      {feedbackBanner && (
        <Alert
          variant={feedbackBanner.variant || 'success'}
          title={feedbackBanner.title}
          message={feedbackBanner.message}
          onClose={onDismissFeedback}
        />
      )}

      {loadError && (
        <Alert
          variant="error"
          title="Unable to load student records"
          message={loadError}
        />
      )}

      {activeView === 'dashboard' && (
        <StudentStats students={students} documentStats={documentStats} />
      )}

      <Card
        title={activeView === 'students' ? 'All Students' : 'Recent & Enrolled Students'}
        subtitle={
          isLoading
            ? 'Loading student records from MySQL...'
            : `Showing ${filteredStudents.length} of ${students.length} records`
        }
        headerAction={
          loadError ? (
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <Button variant="secondary" onClick={onRetryLoad}>
                <RefreshCw size={16} />
                <span>Retry</span>
              </Button>
              {addStudentButton}
            </div>
          ) : (
            addStudentButton
          )
        }
        noPadding
      >
        <StudentTable
          students={filteredStudents}
          isLoading={isLoading}
          loadError={loadError}
          onRetryLoad={onRetryLoad}
          searchQuery={searchQuery}
          onClearSearch={onClearSearch}
          onView={(student) => openStudentModal(student, 'profile')}
          onOpenDocuments={(student) => openStudentModal(student, 'documents')}
          onEdit={onStartEdit}
          onDelete={setStudentToDelete}
        />
      </Card>

      <StudentDetailsModal
        student={viewingStudent}
        initialTab={detailsInitialTab}
        onClose={() => setViewingStudent(null)}
        onEdit={onStartEdit}
        currentUser={currentUser}
        onLoginSuccess={onLoginSuccess}
        onDocumentsMutated={onDocumentsMutated}
      />

      <ConfirmDialog
        isOpen={Boolean(studentToDelete)}
        title="Delete Student Record"
        message={
          studentToDelete
            ? `Are you sure you want to delete ${studentToDelete.name} (${
                studentToDelete.studentId || studentToDelete.id
              })? This action cannot be undone.`
            : ''
        }
        confirmLabel={isDeleting ? 'Deleting...' : 'Delete Student'}
        onConfirm={handleConfirmDelete}
        onCancel={() => !isDeleting && setStudentToDelete(null)}
      />
    </div>
  );
}
