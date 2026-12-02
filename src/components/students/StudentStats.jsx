import { Users, UserCheck, UserRound, Clock } from 'lucide-react';
import { StatCard } from '../common';
import './StudentStats.css';

const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

function isRecentlyRegistered(student) {
  if (student.registeredAt) {
    const timestamp = Date.parse(student.registeredAt);
    if (!Number.isNaN(timestamp)) {
      return Date.now() - timestamp <= SEVEN_DAYS_MS;
    }
  }
  return Boolean(student.isRecent);
}

/**
 * Displays live student enrollment metrics computed from the student list.
 */
export function StudentStats({ students }) {
  const totalStudents = students.length;
  const maleStudents = students.filter((student) => student.gender === 'Male').length;
  const femaleStudents = students.filter((student) => student.gender === 'Female').length;
  const recentStudents = students.filter(isRecentlyRegistered).length;

  return (
    <section className="student-stats" aria-label="Student statistics">
      <StatCard
        label="Total Students"
        value={totalStudents}
        hint="Saved in localStorage"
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
  );
}
