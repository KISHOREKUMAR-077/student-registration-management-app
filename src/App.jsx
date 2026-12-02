import { useEffect, useState } from 'react';
import { DashboardLayout } from './components/layout';
import { STORAGE_KEYS } from './constants/storageKeys';
import { SAMPLE_STUDENTS } from './data/sampleStudents';
import { useLocalStorage } from './hooks/useLocalStorage';
import { DashboardPage } from './pages/DashboardPage';
import {
  createStudentRecord,
  deleteStudentRecord,
  updateStudentRecord,
} from './utils/studentUtils';

const VIEW_HEADERS = {
  dashboard: {
    title: 'Student Management System',
    subtitle: 'Admin Dashboard Overview',
  },
  students: {
    title: 'Student Management System',
    subtitle: 'Student Directory & Records',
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
  const [students, setStudents] = useLocalStorage(STORAGE_KEYS.STUDENTS, SAMPLE_STUDENTS);

  useEffect(() => {
    const sampleById = new Map(SAMPLE_STUDENTS.map((item) => [item.id, item]));
    setStudents((prevStudents) => {
      let changed = false;
      const next = prevStudents.map((student) => {
        const sample = sampleById.get(student.id);
        if (sample && (!student.dob || !student.address)) {
          changed = true;
          return {
            ...student,
            dob: student.dob || sample.dob,
            address: student.address || sample.address,
          };
        }
        return student;
      });
      return changed ? next : prevStudents;
    });
  }, [setStudents]);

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

  const handleRegisterStudent = (newStudent) => {
    setStudents((prevStudents) => createStudentRecord(prevStudents, newStudent));
  };

  const handleStartEdit = (student) => {
    setReturnView(activeView === 'students' ? 'students' : 'dashboard');
    setEditingStudent(student);
    setFeedbackBanner(null);
  };

  const handleUpdateStudent = (updatedStudent) => {
    setStudents((prevStudents) => updateStudentRecord(prevStudents, updatedStudent));
    setEditingStudent(null);
    setActiveView(returnView);
    setFeedbackBanner({
      variant: 'success',
      title: 'Student record updated',
      message: `${updatedStudent.name} (${updatedStudent.id}) was updated and saved to localStorage.`,
    });
  };

  const handleCancelEdit = () => {
    setEditingStudent(null);
    setActiveView(returnView);
  };

  const handleDeleteStudent = (student) => {
    setStudents((prevStudents) => deleteStudentRecord(prevStudents, student.id));
    setFeedbackBanner({
      variant: 'success',
      title: 'Student record deleted',
      message: `${student.name} (${student.id}) was removed from student records.`,
    });
  };

  return (
    <DashboardLayout
      activeView={activeView}
      onSelectView={handleSelectView}
      title={currentHeader.title}
      subtitle={currentHeader.subtitle}
      searchQuery={searchQuery}
      onSearchChange={handleSearchChange}
    >
      <DashboardPage
        activeView={activeView}
        students={students}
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
      />
    </DashboardLayout>
  );
}
