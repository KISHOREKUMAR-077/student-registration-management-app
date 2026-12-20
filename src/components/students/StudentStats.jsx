import {
  Award,
  Clock,
  FileCheck2,
  FileSpreadsheet,
  FileWarning,
  UserCheck,
  UserRound,
  Users,
} from 'lucide-react';
import { StatCard } from '../common';
import './StudentStats.css';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

function isRecentlyRegistered(student) {
  if (!student.createdAt) {
    return false;
  }
  const timestamp = Date.parse(student.createdAt);
  if (Number.isNaN(timestamp)) {
    return false;
  }
  return Date.now() - timestamp <= SEVEN_DAYS_MS;
}

/**
 * Displays live student enrollment and MySQL document metrics.
 */
export function StudentStats({ students, documentStats = null }) {
  const totalStudents = students.length;
  const maleStudents = students.filter((student) => student.gender === 'Male').length;
  const femaleStudents = students.filter((student) => student.gender === 'Female').length;
  const recentStudents = students.filter(isRecentlyRegistered).length;

  return (
    <>
      <section className="student-stats" aria-label="Student statistics">
        <StatCard
          label="Total Students"
          value={totalStudents}
          hint="Saved in MySQL"
          icon={Users}
          tone="primary"
        />
        <StatCard
          label="Male Students"
          value={maleStudents}
          hint={`${totalStudents ? Math.round((maleStudents / totalStudents) * 100) : 0}% of total`}
          icon={UserCheck}
          tone="navy"
        />
        <StatCard
          label="Female Students"
          value={femaleStudents}
          hint={`${totalStudents ? Math.round((femaleStudents / totalStudents) * 100) : 0}% of total`}
          icon={UserRound}
          tone="success"
        />
        <StatCard
          label="Recently Registered"
          value={recentStudents}
          hint="Added within 7 days"
          icon={Clock}
          tone="warning"
        />
      </section>

      {documentStats && (
        <section className="student-stats" aria-label="Document statistics">
          <StatCard
            label="Total Documents"
            value={documentStats.totalDocuments}
            hint={`${documentStats.personalProofsCount} personal proofs`}
            icon={FileCheck2}
            tone="primary"
          />
          <StatCard
            label="Certificates Uploaded"
            value={documentStats.certificatesCount}
            hint="Verified & uploaded files"
            icon={Award}
            tone="navy"
          />
          <StatCard
            label="Marksheets Uploaded"
            value={documentStats.marksheetsCount}
            hint="Academic records"
            icon={FileSpreadsheet}
            tone="success"
          />
          <StatCard
            label="Pending Documents"
            value={documentStats.pendingDocumentsCount}
            hint={`${documentStats.studentsWithMissingDocs} students missing categories`}
            icon={FileWarning}
            tone="warning"
          />
        </section>
      )}
    </>
  );
}
