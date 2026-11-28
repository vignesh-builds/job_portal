import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Calendar, CheckCircle2, PlusCircle, Users } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { recruiterService } from '../../services/recruiterService';
import StatCard from '../../components/common/StatCard';
import Badge from '../../components/common/Badge';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import { formatDate } from '../../utils/formatters';

export default function RecruiterDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    recruiterService
      .getDashboard()
      .then((res) => setStats(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSkeleton rows={5} />;
  if (!stats) return null;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Recruiter Hiring Dashboard</h1>
          <p className="page-subtitle">Monitor active job postings, candidate pipeline, and scheduled interviews</p>
        </div>
        <Link to="/recruiter/jobs/create" className="btn btn-primary">
          <PlusCircle size={17} /> Post New Job
        </Link>
      </div>

      <div className="stats-grid">
        <StatCard title="Total Jobs Posted" value={stats.totalJobsPosted} icon={Briefcase} />
        <StatCard title="Active Jobs" value={stats.activeJobs} icon={CheckCircle2} />
        <StatCard title="Total Applicants" value={stats.totalApplicants} icon={Users} />
        <StatCard title="Shortlisted" value={stats.shortlistedCandidates} icon={CheckCircle2} />
        <StatCard title="Interviews Scheduled" value={stats.interviewsScheduled} icon={Calendar} />
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1.4fr) minmax(0, 1fr)', gap: '1.25rem' }}>
        <div className="card">
          <h3 style={{ marginBottom: '1rem', color: 'var(--navy-900)' }}>Candidate Hiring Funnel</h3>
          <div style={{ width: '100%', height: 270 }}>
            <ResponsiveContainer>
              <BarChart data={stats.chartData || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="stage" fontSize={12} />
                <YAxis allowDecimals={false} fontSize={12} />
                <Tooltip />
                <Bar dataKey="count" fill="#1e3a8a" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: '1rem', color: 'var(--navy-900)' }}>Recent Applicants</h3>
          {stats.recentApplicants?.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {stats.recentApplicants.map((app) => (
                <div
                  key={app.id}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    paddingBottom: '0.65rem',
                    borderBottom: '1px solid var(--slate-100)',
                  }}
                >
                  <div>
                    <div style={{ fontWeight: 600, fontSize: '0.92rem' }}>{app.applicantName}</div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--slate-500)' }}>
                      {app.jobTitle} • {formatDate(app.appliedAt)}
                    </div>
                  </div>
                  <Badge status={app.status} />
                </div>
              ))}
            </div>
          ) : (
            <p style={{ color: 'var(--slate-500)', fontSize: '0.9rem' }}>No applicants received yet.</p>
          )}
        </div>
      </div>
    </div>
  );
}
