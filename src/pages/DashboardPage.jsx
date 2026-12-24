import { useState } from 'react';
import {
  ArrowLeft,
  FolderOpen,
  RefreshCw,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { Alert, Button, Card, ConfirmDialog, Modal } from '../components/common';
import { DocumentsPage } from '../components/documents';
import {
  DashboardAnalytics,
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
  onFeedback,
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
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);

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

  if (activeView === 'add-student') {
    return (
      <div className="dashboard-page">
        <div className="dashboard-page__topbar">
          <div>
            <h2 className="dashboard-page__heading">Student Registration</h2>
            <p className="dashboard-page__subheading">
              Register a new student record and save it to MySQL.
            </p>
          </div>
          <Button
            variant="secondary"
            onClick={() => onNavigate('dashboard')}
          >
            <ArrowLeft size={16} />
            <span>Back</span>
          </Button>
        </div>

        <Card
          title="New Student Details"
          subtitle="Fields marked with * are required"
        >
          <StudentRegistrationForm
            key="create-page"
            existingStudents={students}
            onRegisterStudent={onRegisterStudent}
            onCancel={() => onNavigate('dashboard')}
          />
        </Card>
      </div>
    );
  }

  const addStudentButton = (
    <Button onClick={() => setIsCreateModalOpen(true)}>
      <UserPlus size={16} />
      <span>Add Student</span>
    </Button>
  );

  const handleModalRegister = async (newStudent) => {
    const savedStudent = await onRegisterStudent(newStudent);
    setIsCreateModalOpen(false);
    onFeedback?.({
      variant: 'success',
      title: 'Student registered',
      message: `${savedStudent?.name || newStudent.name} (${
        savedStudent?.studentId || newStudent.studentId
      }) was added to MySQL.`,
    });
    return savedStudent;
  };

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
        <section className="dashboard-hero" aria-label="Administrator welcome">
          <div className="dashboard-hero__shapes" aria-hidden="true">
            <span className="dashboard-hero__orb dashboard-hero__orb--1" />
            <span className="dashboard-hero__orb dashboard-hero__orb--2" />
            <span className="dashboard-hero__ring" />
          </div>
          <div className="dashboard-hero__content">
            <span className="dashboard-hero__pill">
              <Sparkles size={14} />
              <span>Academic Control Center</span>
            </span>
            <h2 className="dashboard-hero__title">
              Welcome back, {currentUser?.name || 'Administrator'}
            </h2>
            <p className="dashboard-hero__subtitle">
              Monitor live student enrollment across departments, manage verified
              academic documents, and keep campus records organized in real time.
            </p>
          </div>
          <div className="dashboard-hero__actions">
            <button
              type="button"
              className="dashboard-hero__btn dashboard-hero__btn--primary"
              onClick={() => setIsCreateModalOpen(true)}
            >
              <UserPlus size={16} />
              <span>Add Student</span>
            </button>
            <button
              type="button"
              className="dashboard-hero__btn dashboard-hero__btn--glass"
              onClick={() => onNavigate('documents')}
            >
              <FolderOpen size={16} />
              <span>Document Vault</span>
            </button>
          </div>
        </section>
      )}

      {activeView === 'students' && (
        <div className="dashboard-page__topbar">
          <div>
            <h2 className="dashboard-page__heading">Students</h2>
            <p className="dashboard-page__subheading">
              Search, filter, update, and manage enrolled campus records.
            </p>
          </div>
          {addStudentButton}
        </div>
      )}

      {activeView === 'dashboard' && (
        <>
          <StudentStats
            students={students}
            documentStats={documentStats}
            isLoading={isLoading}
          />
          <DashboardAnalytics
            students={students}
            documentStats={documentStats}
            onViewStudent={(student) => openStudentModal(student, 'profile')}
            onOpenDocuments={(student) => openStudentModal(student, 'documents')}
          />
        </>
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

      <Modal
        isOpen={isCreateModalOpen}
        title="Register New Student"
        onClose={() => setIsCreateModalOpen(false)}
        wide
      >
        <StudentRegistrationForm
          key="create-modal"
          existingStudents={students}
          onRegisterStudent={handleModalRegister}
          onCancel={() => setIsCreateModalOpen(false)}
        />
      </Modal>

      <Modal
        isOpen={isEditing}
        title={
          editingStudent
            ? `Edit Student (${editingStudent.studentId || editingStudent.id})`
            : 'Edit Student'
        }
        onClose={onCancelEdit}
        wide
      >
        {editingStudent && (
          <StudentRegistrationForm
            key={`edit-modal-${editingStudent.id}`}
            existingStudents={students}
            initialStudent={editingStudent}
            onUpdateStudent={onUpdateStudent}
            onCancel={onCancelEdit}
          />
        )}
      </Modal>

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
