import { useCallback, useEffect, useMemo, useState } from 'react';
import { LoginModal } from './components/auth/LoginModal';
import { DashboardLayout } from './components/layout';
import { STUDENT_VIEWS, resolveAllowedView } from './constants/navigation';
import { DashboardPage } from './pages/DashboardPage';
import { LoginPage } from './pages/LoginPage';
import { StudentDashboardPage } from './pages/StudentDashboardPage';
import { StudentDocumentsPage } from './pages/StudentDocumentsPage';
import { fetchCurrentUser, logoutUser } from './services/authApi';
import { fetchDocumentStats, fetchStudentDocuments } from './services/documentApi';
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
  'student-dashboard': {
    title: 'Student Portal',
    subtitle: 'Personal & Academic Overview',
  },
  'my-documents': {
    title: 'Student Portal',
    subtitle: 'My Uploaded Documents',
  },
  login: {
    title: 'EduManage',
    subtitle: 'Account Sign In',
  },
};

function readViewFromHash() {
  try {
    const raw = window.location.hash.replace(/^#\/?/, '').trim();
    return raw || 'dashboard';
  } catch {
    return 'dashboard';
  }
}

function syncHash(viewId) {
  try {
    const targetHash = `#/${viewId}`;
    if (window.location.hash !== targetHash) {
      window.location.hash = targetHash;
    }
  } catch {
    // Ignore hash update errors in non-browser environments
  }
}

export default function App() {
  const [activeView, setActiveView] = useState(() => readViewFromHash());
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

  const [studentPortalData, setStudentPortalData] = useState({
    student: null,
    summary: null,
    documents: [],
  });
  const [isStudentLoading, setIsStudentLoading] = useState(false);
  const [studentLoadError, setStudentLoadError] = useState(null);

  const isStudentUser = currentUser?.role === 'student';

  const notifications = useMemo(() => {
    if (isStudentUser) {
      const missingCount = studentPortalData.summary?.missingCount || 0;
      if (missingCount > 0) {
        return [
          {
            id: 'student-missing-docs',
            tone: 'warning',
            title: `${missingCount} document ${
              missingCount === 1 ? 'category' : 'categories'
            } missing`,
            description: 'Open My Documents to check your uploaded proofs and marksheets.',
            targetView: 'my-documents',
          },
        ];
      }
      return [
        {
          id: 'student-all-good',
          tone: 'success',
          title: 'Document profile complete',
          description: 'All three document categories are on file.',
          targetView: 'my-documents',
        },
      ];
    }

    if (!currentUser) {
      return [
        {
          id: 'sign-in-prompt',
          tone: 'info',
          title: 'Sign in to unlock Document Vault',
          description: 'Authenticate as Administrator or Student to access documents.',
          action: 'login',
        },
      ];
    }

    const items = [];
    if (documentStats?.studentsWithMissingDocs > 0) {
      items.push({
        id: 'admin-missing-docs',
        tone: 'warning',
        title: `${documentStats.studentsWithMissingDocs} student(s) missing documents`,
        description: 'Review uploaded Personal Proofs, Certificates, and Marksheets.',
        targetView: 'documents',
      });
    }
    if (documentStats?.pendingDocumentsCount > 0) {
      items.push({
        id: 'admin-pending-docs',
        tone: 'warning',
        title: `${documentStats.pendingDocumentsCount} pending document(s)`,
        description: 'Documents awaiting verification review.',
        targetView: 'documents',
      });
    }
    if (items.length === 0 && documentStats) {
      items.push({
        id: 'admin-all-good',
        tone: 'success',
        title: `${documentStats.totalDocuments} documents tracked`,
        description: 'All student document records are synced with MySQL.',
        targetView: 'documents',
      });
    }
    return items;
  }, [isStudentUser, currentUser, documentStats, studentPortalData.summary]);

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

  const loadStudentPortal = useCallback(async (studentRecordId) => {
    if (!studentRecordId) {
      setStudentLoadError('Your account is not linked to a student record.');
      return;
    }
    setIsStudentLoading(true);
    setStudentLoadError(null);
    try {
      const result = await fetchStudentDocuments(studentRecordId);
      setStudentPortalData({
        student: result.student,
        summary: result.summary,
        documents: result.documents,
      });
    } catch (error) {
      setStudentLoadError(error.message || 'Failed to load your student profile.');
    } finally {
      setIsStudentLoading(false);
    }
  }, []);

  // Hydrate authenticated session first and enforce role-based initial route & data loading
  useEffect(() => {
    let isActive = true;

    const initializeSession = async () => {
      let user = null;
      try {
        user = await fetchCurrentUser();
      } catch {
        user = null;
      }

      if (!isActive) return;

      if (user) {
        setCurrentUser(user);
      }

      const initialView = resolveAllowedView(readViewFromHash(), user?.role);
      setActiveView(initialView);
      syncHash(initialView);

      if (user?.role === 'student') {
        setStudents([]);
        setDocumentStats(null);
        setIsLoading(false);

        if (user.studentRecordId) {
          setIsStudentLoading(true);
          try {
            const result = await fetchStudentDocuments(user.studentRecordId);
            if (isActive) {
              setStudentPortalData({
                student: result.student,
                summary: result.summary,
                documents: result.documents,
              });
              setStudentLoadError(null);
            }
          } catch (error) {
            if (isActive) {
              setStudentLoadError(error.message || 'Failed to load your student profile.');
            }
          } finally {
            if (isActive) {
              setIsStudentLoading(false);
            }
          }
        } else {
          setStudentLoadError('Your account is not linked to a student record.');
        }
        return;
      }

      try {
        const records = await fetchStudents();
        if (isActive) {
          setStudents(records);
          setLoadError(null);
        }
      } catch (error) {
        if (isActive) {
          setLoadError(error.message || 'Failed to load student records.');
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }

      if (user?.role === 'admin') {
        try {
          const stats = await fetchDocumentStats();
          if (isActive) {
            setDocumentStats(stats);
          }
        } catch {
          // Ignore stats load errors on initial boot
        }
      }
    };

    initializeSession();

    return () => {
      isActive = false;
    };
  }, []);

  // Enforce role-based route protection when URL hash changes
  useEffect(() => {
    const handleHashChange = () => {
      const requested = readViewFromHash();
      const allowed = resolveAllowedView(requested, currentUser?.role);
      setEditingStudent(null);
      setActiveView(allowed);
      if (allowed !== requested) {
        syncHash(allowed);
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [currentUser?.role]);

  const safeActiveView = resolveAllowedView(activeView, currentUser?.role);
  const headerKey = !isStudentUser && editingStudent ? 'edit-student' : safeActiveView;
  const currentHeader = VIEW_HEADERS[headerKey] || VIEW_HEADERS.dashboard;

  const handleSelectView = (viewId) => {
    const allowedView = resolveAllowedView(viewId, currentUser?.role);
    setEditingStudent(null);
    setFeedbackBanner(null);
    setActiveView(allowedView);
    syncHash(allowedView);
  };

  const handleSearchChange = (value) => {
    if (isStudentUser) return;
    setSearchQuery(value);
    if (!editingStudent && safeActiveView === 'add-student' && value.trim()) {
      setActiveView('students');
      syncHash('students');
    }
  };

  const handleLoginSuccess = (user) => {
    setCurrentUser(user);
    setEditingStudent(null);
    setFeedbackBanner(null);

    if (user?.role === 'student') {
      // Clear any admin state and redirect student immediately to Student Dashboard
      setStudents([]);
      setDocumentStats(null);
      setSearchQuery('');
      setActiveView('student-dashboard');
      syncHash('student-dashboard');
      loadStudentPortal(user.studentRecordId);
      return;
    }

    // Admin login
    setStudentPortalData({ student: null, summary: null, documents: [] });
    setStudentLoadError(null);
    if (STUDENT_VIEWS.includes(activeView) || activeView === 'login') {
      setActiveView('dashboard');
      syncHash('dashboard');
    }
    loadStudents();
    loadDocumentStats(user);
  };

  const handleLogout = () => {
    logoutUser();
    setCurrentUser(null);
    setDocumentStats(null);
    setEditingStudent(null);
    setFeedbackBanner(null);
    setStudentPortalData({ student: null, summary: null, documents: [] });
    setStudentLoadError(null);
    setActiveView('dashboard');
    syncHash('dashboard');
    loadStudents();
  };

  const handleRegisterStudent = async (newStudent) => {
    if (isStudentUser) {
      throw new Error('Unauthorized action.');
    }
    const savedStudent = await createStudent(newStudent);
    await loadStudents();
    loadDocumentStats(currentUser);
    return savedStudent;
  };

  const handleStartEdit = (student) => {
    if (isStudentUser) return;
    setReturnView(safeActiveView === 'students' ? 'students' : 'dashboard');
    setEditingStudent(student);
    setFeedbackBanner(null);
  };

  const handleUpdateStudent = async (updatedStudent) => {
    if (isStudentUser) {
      throw new Error('Unauthorized action.');
    }
    const savedStudent = await updateStudent(updatedStudent.id, updatedStudent);
    await loadStudents();
    setEditingStudent(null);
    setActiveView(returnView);
    syncHash(returnView);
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
    syncHash(returnView);
  };

  const handleDeleteStudent = async (student) => {
    if (isStudentUser) return;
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

  if (safeActiveView === 'login' && !currentUser) {
    return (
      <LoginPage
        onLoginSuccess={handleLoginSuccess}
        onBackToOverview={() => handleSelectView('dashboard')}
      />
    );
  }

  return (
    <DashboardLayout
      activeView={safeActiveView}
      onSelectView={handleSelectView}
      title={currentHeader.title}
      subtitle={currentHeader.subtitle}
      searchQuery={searchQuery}
      onSearchChange={handleSearchChange}
      currentUser={currentUser}
      notifications={notifications}
      onOpenLogin={() => handleSelectView('login')}
      onLogout={handleLogout}
    >
      {isStudentUser ? (
        safeActiveView === 'my-documents' ? (
          <StudentDocumentsPage
            studentProfile={studentPortalData.student}
            documents={studentPortalData.documents}
            isLoading={isStudentLoading}
            error={studentLoadError}
            onRetry={() => loadStudentPortal(currentUser.studentRecordId)}
          />
        ) : (
          <StudentDashboardPage
            studentProfile={studentPortalData.student}
            summary={studentPortalData.summary}
            documents={studentPortalData.documents}
            isLoading={isStudentLoading}
            error={studentLoadError}
            onRetry={() => loadStudentPortal(currentUser.studentRecordId)}
            onNavigate={handleSelectView}
          />
        )
      ) : (
        <DashboardPage
          activeView={safeActiveView}
          students={students}
          documentStats={documentStats}
          isLoading={isLoading}
          loadError={loadError}
          onRetryLoad={loadStudents}
          searchQuery={searchQuery}
          onClearSearch={() => setSearchQuery('')}
          editingStudent={editingStudent}
          feedbackBanner={feedbackBanner}
          onFeedback={setFeedbackBanner}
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
      )}

      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
      />
    </DashboardLayout>
  );
}
