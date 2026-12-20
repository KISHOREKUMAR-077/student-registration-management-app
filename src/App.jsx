import { useCallback, useEffect, useState } from 'react';
import { LoginModal } from './components/auth/LoginModal';
import { DashboardLayout } from './components/layout';
import { DashboardPage } from './pages/DashboardPage';
import { fetchCurrentUser, logoutUser } from './services/authApi';
import { fetchDocumentStats } from './services/documentApi';
import {
  createStudent,
  deleteStudent,
  fetchStudents,
  updateStudent,
} from './services/studentApi';

const VIEW_HEADERS = {
  dashboard: {
    title: 'Student Management System',
    subtitle: 'Admin Dashboard Overview',
  },
  students: {
    title: 'Student Management System',
    subtitle: 'Student Directory & Records',
  },
  documents: {
    title: 'Student Management System',
    subtitle: 'Student Document Management',
  },
  'add-student': {
    title: 'Student Management System',
    subtitle: 'Add Student',
  },
  'edit-student': {
    title: 'Student Management System',
    subtitle: 'Edit Student Record',
  },
};

export default function App() {
  const [activeView, setActiveView] = useState('dashboard');
  const [returnView, setReturnView] = useState('dashboard');
  const [searchQuery, setSearchQuery] = useState('');
  const [editingStudent, setEditingStudent] = useState(null);
  const [feedbackBanner, setFeedbackBanner] = useState(null);
  const [students, setStudents] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [documentStats, setDocumentStats] = useState(null);

  const loadStudents = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const records = await fetchStudents();
      setStudents(records);
    } catch (error) {
      setLoadError(error.message || 'Failed to load student records.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadDocumentStats = useCallback(async (user) => {
    if (user?.role !== 'admin') {
      setDocumentStats(null);
      return;
    }
    try {
      const stats = await fetchDocumentStats();
      setDocumentStats(stats);
    } catch {
      setDocumentStats(null);
    }
  }, []);

  useEffect(() => {
    let isActive = true;

    fetchStudents()
      .then((records) => {
        if (isActive) {
          setStudents(records);
          setLoadError(null);
        }
      })
      .catch((error) => {
        if (isActive) {
          setLoadError(error.message || 'Failed to load student records.');
        }
      })
      .finally(() => {
        if (isActive) {
          setIsLoading(false);
        }
      });

    fetchCurrentUser()
      .then((user) => {
        if (isActive && user) {
          setCurrentUser(user);
          if (user.role === 'admin') {
            fetchDocumentStats()
              .then((stats) => {
                if (isActive) setDocumentStats(stats);
              })
              .catch(() => {});
          }
        }
      })
      .catch(() => {});

    return () => {
      isActive = false;
    };
  }, []);

  const headerKey = editingStudent ? 'edit-student' : activeView;
  const currentHeader = VIEW_HEADERS[headerKey] || VIEW_HEADERS.dashboard;

  const handleSelectView = (viewId) => {
    setEditingStudent(null);
    setFeedbackBanner(null);
    setActiveView(viewId);
  };

  const handleSearchChange = (value) => {
    setSearchQuery(value);
    if (!editingStudent && activeView === 'add-student' && value.trim()) {
      setActiveView('students');
    }
  };

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    loadDocumentStats(user);
  };

  const handleLogout = () => {
    logoutUser();
    setCurrentUser(null);
    setDocumentStats(null);
  };

  const handleRegisterStudent = async (newStudent) => {
    const savedStudent = await createStudent(newStudent);
    await loadStudents();
    loadDocumentStats(currentUser);
    return savedStudent;
  };

  const handleStartEdit = (student) => {
    setReturnView(activeView === 'students' ? 'students' : 'dashboard');
    setEditingStudent(student);
    setFeedbackBanner(null);
  };

  const handleUpdateStudent = async (updatedStudent) => {
    const savedStudent = await updateStudent(updatedStudent.id, updatedStudent);
    await loadStudents();
    setEditingStudent(null);
    setActiveView(returnView);
    setFeedbackBanner({
      variant: 'success',
      title: 'Student record updated',
      message: `${savedStudent.name} (${savedStudent.studentId}) was updated in MySQL.`,
    });
    return savedStudent;
  };

  const handleCancelEdit = () => {
    setEditingStudent(null);
    setActiveView(returnView);
  };

  const handleDeleteStudent = async (student) => {
    try {
      await deleteStudent(student.id);
      await loadStudents();
      loadDocumentStats(currentUser);
      setFeedbackBanner({
        variant: 'success',
        title: 'Student record deleted',
        message: `${student.name} (${student.studentId || student.id}) was removed from MySQL.`,
      });
    } catch (error) {
      setFeedbackBanner({
        variant: 'error',
        title: 'Failed to delete student',
        message: error.message || 'Could not delete the student record.',
      });
    }
  };

  return (
    <DashboardLayout
      activeView={activeView}
      onSelectView={handleSelectView}
      title={currentHeader.title}
      subtitle={currentHeader.subtitle}
      searchQuery={searchQuery}
      onSearchChange={handleSearchChange}
      currentUser={currentUser}
      onOpenLogin={() => setIsLoginModalOpen(true)}
      onLogout={handleLogout}
    >
      <DashboardPage
        activeView={activeView}
        students={students}
        documentStats={documentStats}
        isLoading={isLoading}
        loadError={loadError}
        onRetryLoad={loadStudents}
        searchQuery={searchQuery}
        onClearSearch={() => setSearchQuery('')}
        editingStudent={editingStudent}
        feedbackBanner={feedbackBanner}
        onDismissFeedback={() => setFeedbackBanner(null)}
        onNavigate={handleSelectView}
        onRegisterStudent={handleRegisterStudent}
        onStartEdit={handleStartEdit}
        onUpdateStudent={handleUpdateStudent}
        onCancelEdit={handleCancelEdit}
        onDeleteStudent={handleDeleteStudent}
        currentUser={currentUser}
        onLoginSuccess={handleLoginSuccess}
        onDocumentsMutated={() => loadDocumentStats(currentUser)}
      />

      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />
    </DashboardLayout>
  );
}
