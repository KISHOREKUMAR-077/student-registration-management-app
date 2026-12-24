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
 * Displays live student enrollment and MySQL document metrics with skeleton loading state.
 */
export function StudentStats({ students, documentStats = null, isLoading = false }) {
  if (isLoading && students.length === 0) {
    return (
      <section className="student-stats" aria-label="Loading statistics">
        {[1, 2, 3, 4].map((key) => (
          <div key={key} className="stat-card">
            <div style={{ flex: 1 }}>
              <div className="skeleton-block" style={{ width: '58%', height: '14px' }} />
              <div
                className="skeleton-block"
                style={{ width: '40%', height: '28px', marginTop: '10px' }}
              />
              <div
                className="skeleton-block"
                style={{ width: '72%', height: '12px', marginTop: '8px' }}
              />
            </div>
            <div className="skeleton-block" style={{ width: '48px', height: '48px' }} />
          </div>
        ))}
      </section>
    );
  }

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
          hint="Saved in Cloud MySQL"
          icon={Users}
          tone="primary"
        />
        <StatCard
          label="Male Students"
          value={maleStudents}
          hint={`${totalStudents ? Math.round((maleStudents / totalStudents) * 100) : 0}% of total`}
          icon={UserCheck}
          tone="blue"
        />
        <StatCard
          label="Female Students"
          value={femaleStudents}
          hint={`${totalStudents ? Math.round((femaleStudents / totalStudents) * 100) : 0}% of total`}
          icon={UserRound}
          tone="pink"
        />
        <StatCard
          label="Recently Registered"
          value={recentStudents}
          hint="Added within 7 days"
          icon={Clock}
          tone="orange"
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
            tone="blue"
          />
          <StatCard
            label="Marksheets Uploaded"
            value={documentStats.marksheetsCount}
            hint="Academic transcripts"
            icon={FileSpreadsheet}
            tone="success"
          />
          <StatCard
            label="Pending Documents"
            value={documentStats.pendingDocumentsCount}
            hint={`${documentStats.studentsWithMissingDocs} students missing categories`}
            icon={FileWarning}
            tone="orange"
          />
        </section>
      )}
    </>
  );
}
