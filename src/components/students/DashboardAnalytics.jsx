import { useMemo } from 'react';
import { BarChart3, Eye, FolderOpen, Layers } from 'lucide-react';
import { Button, Card } from '../common';
import './DashboardAnalytics.css';

const BAR_COLORS = ['#6C4CF1', '#3986F7', '#FF9F43', '#EC4899', '#22C55E', '#8B5CF6'];

function getInitials(name = '') {
  return (
    name
      .split(' ')
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join('') || 'ST'
  );
}

/**
 * Genuine database-driven analytics and recent student registrations for Admin Dashboard.
 */
export function DashboardAnalytics({
  students = [],
  documentStats = null,
  onViewStudent,
  onOpenDocuments,
}) {
  const departmentBreakdown = useMemo(() => {
    const counts = new Map();
    for (const student of students) {
      const dept = student.department || 'Unassigned';
      counts.set(dept, (counts.get(dept) || 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([name, count]) => ({ name, count }))
      .sort((a, b) => b.count - a.count);
  }, [students]);

  const yearBreakdown = useMemo(() => {
    const counts = new Map();
    for (const student of students) {
      const year = student.year || 'Unspecified';
      counts.set(year, (counts.get(year) || 0) + 1);
    }
    return Array.from(counts.entries())
      .map(([label, count]) => ({ label, count }))
      .sort((a, b) => a.label.localeCompare(b.label));
  }, [students]);

  const recentStudents = useMemo(() => students.slice(0, 4), [students]);

  if (students.length === 0) {
    return null;
  }

  const maxDeptCount = Math.max(1, ...departmentBreakdown.map((item) => item.count));

  return (
    <section className="dashboard-analytics" aria-label="Campus analytics">
      <Card
        title="Enrollment by Department"
        subtitle={`Real-time distribution across ${students.length} registered students`}
        headerAction={
          <span className="analytics-chip">
            <BarChart3 size={14} />
            <span>Live Data</span>
          </span>
        }
      >
        <div className="analytics-bars">
          {departmentBreakdown.map((item, idx) => {
            const widthPct = Math.max(8, Math.round((item.count / maxDeptCount) * 100));
            const sharePct = Math.round((item.count / students.length) * 100);
            const color = BAR_COLORS[idx % BAR_COLORS.length];
            return (
              <div key={item.name} className="analytics-bar-row">
                <div className="analytics-bar-row__head">
                  <span className="analytics-bar-row__name">{item.name}</span>
                  <span className="analytics-bar-row__value">
                    <strong>{item.count}</strong> ({sharePct}%)
                  </span>
                </div>
                <div className="analytics-bar-row__track">
                  <div
                    className="analytics-bar-row__fill"
                    style={{ width: `${widthPct}%`, backgroundColor: color }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        <div className="analytics-year-row">
          <p className="analytics-year-row__label">By Academic Year</p>
          <div className="analytics-year-pills">
            {yearBreakdown.map((item, idx) => (
              <span
                key={item.label}
                className="analytics-year-pill"
                style={{ '--pill-color': BAR_COLORS[idx % BAR_COLORS.length] }}
              >
                <span className="analytics-year-pill__dot" aria-hidden="true" />
                <span>{item.label}:</span>
                <strong>{item.count}</strong>
              </span>
            ))}
          </div>
        </div>
      </Card>

      <div className="dashboard-analytics__right">
        {documentStats && (
          <Card
            title="Document Vault Breakdown"
            subtitle={`${documentStats.totalDocuments} total files stored in MySQL`}
            headerAction={
              <span className="analytics-chip analytics-chip--blue">
                <Layers size={14} />
                <span>Categories</span>
              </span>
            }
          >
            <div className="analytics-doc-grid">
              <div className="analytics-doc-pill analytics-doc-pill--purple">
                <span>Personal Proofs</span>
                <strong>{documentStats.personalProofsCount}</strong>
              </div>
              <div className="analytics-doc-pill analytics-doc-pill--blue">
                <span>Certificates</span>
                <strong>{documentStats.certificatesCount}</strong>
              </div>
              <div className="analytics-doc-pill analytics-doc-pill--orange">
                <span>Marksheets</span>
                <strong>{documentStats.marksheetsCount}</strong>
              </div>
            </div>
          </Card>
        )}

        <Card
          title="Recently Registered Students"
          subtitle="Latest records from MySQL"
        >
          <div className="analytics-recent-list">
            {recentStudents.map((student, idx) => (
              <div key={student.id} className="analytics-recent-item">
                <div className="analytics-recent-item__left">
                  <div
                    className="analytics-recent-item__avatar"
                    style={{ backgroundColor: BAR_COLORS[idx % BAR_COLORS.length] }}
                    aria-hidden="true"
                  >
                    {getInitials(student.name)}
                  </div>
                  <div className="analytics-recent-item__meta">
                    <p className="analytics-recent-item__name">{student.name}</p>
                    <p className="analytics-recent-item__sub">
                      {student.studentId || student.id} • {student.department || '—'}
                    </p>
                  </div>
                </div>
                <div className="analytics-recent-item__actions">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onViewStudent?.(student)}
                    aria-label={`View ${student.name}`}
                    title="View profile"
                  >
                    <Eye size={14} />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => onOpenDocuments?.(student)}
                    aria-label={`Documents for ${student.name}`}
                    title="Documents"
                  >
                    <FolderOpen size={14} />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </section>
  );
}
