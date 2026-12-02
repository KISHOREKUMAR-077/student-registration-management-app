import { useState } from 'react';
import { ArrowLeft, UserPlus } from 'lucide-react';
import { Alert, Button, Card, ConfirmDialog } from '../components/common';
import {
  StudentDetailsModal,
  StudentRegistrationForm,
  StudentStats,
  StudentTable,
} from '../components/students';
import { filterStudents } from '../utils/studentUtils';
import './DashboardPage.css';

/**
 * Main admin dashboard page supporting Read, Create, Update, Delete, and Search.
 */
export function DashboardPage({
  activeView,
  students,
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
}) {
  const [viewingStudent, setViewingStudent] = useState(null);
  const [studentToDelete, setStudentToDelete] = useState(null);

  const filteredStudents = filterStudents(students, searchQuery);
  const isEditing = Boolean(editingStudent);

  if (activeView === 'add-student' || isEditing) {
    return (
      <div className="dashboard-page">
        <div className="dashboard-page__topbar">
          <div>
            <h2 className="dashboard-page__heading">
              {isEditing ? `Edit Student (${editingStudent.id})` : 'Student Registration'}
            </h2>
            <p className="dashboard-page__subheading">
              {isEditing
                ? 'Update student information below and save changes to localStorage.'
                : 'Register a new student record and persist it in localStorage.'}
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

  const handleConfirmDelete = () => {
    if (!studentToDelete) {
      return;
    }
    onDeleteStudent(studentToDelete);
    setStudentToDelete(null);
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

      {activeView === 'dashboard' && <StudentStats students={students} />}

      <Card
        title={activeView === 'students' ? 'All Students' : 'Recent & Enrolled Students'}
        subtitle={`Showing ${filteredStudents.length} of ${students.length} records`}
        headerAction={addStudentButton}
        noPadding
      >
        <StudentTable
          students={filteredStudents}
          searchQuery={searchQuery}
          onClearSearch={onClearSearch}
          onView={setViewingStudent}
          onEdit={onStartEdit}
          onDelete={setStudentToDelete}
        />
      </Card>

      <StudentDetailsModal
        student={viewingStudent}
        onClose={() => setViewingStudent(null)}
        onEdit={onStartEdit}
      />

      <ConfirmDialog
        isOpen={Boolean(studentToDelete)}
        title="Delete Student Record"
        message={
          studentToDelete
            ? `Are you sure you want to delete ${studentToDelete.name} (${studentToDelete.id})? This action cannot be undone.`
            : ''
        }
        confirmLabel="Delete Student"
        onConfirm={handleConfirmDelete}
        onCancel={() => setStudentToDelete(null)}
      />
    </div>
  );
}
