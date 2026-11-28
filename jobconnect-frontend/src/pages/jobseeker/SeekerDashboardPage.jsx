import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bookmark, Briefcase, CalendarCheck, CheckCircle2, Clock, FileText } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { jobSeekerService } from '../../services/jobSeekerService';
import { useAuth } from '../../context/AuthContext';
import StatCard from '../../components/common/StatCard';
import JobCard from '../../components/jobs/JobCard';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';

export default function SeekerDashboardPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    jobSeekerService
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
          <h1 className="page-title">Welcome back, {user?.fullName}</h1>
          <p className="page-subtitle">Track your applications, profile readiness, and new opportunities</p>
        </div>
        <Link to="/jobs" className="btn btn-primary">
          Find Jobs
        </Link>
      </div>

      {/* Profile Completion Bar */}
      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '0.55rem' }}>
          <span style={{ fontWeight: 600, color: 'var(--navy-900)' }}>
            Profile Completion: {stats.profileCompletion}%
          </span>
          <Link to="/job-seeker/profile" style={{ fontSize: '0.86rem', color: 'var(--blue-600)', fontWeight: 600 }}>
            Complete Profile →
          </Link>
        </div>
        <div style={{ height: 10, background: 'var(--slate-200)', borderRadius: 999, overflow: 'hidden' }}>
          <div
            style={{
              width: `${stats.profileCompletion}%`,
              height: '100%',
              background: 'var(--blue-600)',
              transition: 'width 0.3s ease',
            }}
          />
        </div>
      </div>

      {/* KPI Cards */}
      <div className="stats-grid">
        <StatCard title="Total Applications" value={stats.totalApplications} icon={Briefcase} />
        <StatCard title="Under Review" value={stats.underReviewApplications} icon={Clock} />
        <StatCard title="Shortlisted" value={stats.shortlistedApplications} icon={CheckCircle2} />
        <StatCard title="Interviews" value={stats.interviewScheduledApplications} icon={CalendarCheck} />
        <StatCard title="Saved Jobs" value={stats.savedJobsCount} icon={Bookmark} />
      </div>

      {/* Chart + Quick Links */}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(260px, 1fr)', gap: '1.25rem', marginBottom: '1.75rem' }}>
        <div className="card">
          <h3 style={{ marginBottom: '1rem', color: 'var(--navy-900)' }}>Application Status Breakdown</h3>
          <div style={{ width: '100%', height: 260 }}>
            <ResponsiveContainer>
              <BarChart data={stats.chartData || []}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" fontSize={12} />
                <YAxis allowDecimals={false} fontSize={12} />
                <Tooltip />
                <Bar dataKey="count" fill="#2563eb" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
          <div>
            <h3 style={{ marginBottom: '0.75rem', color: 'var(--navy-900)' }}>Quick Actions</h3>
            <p style={{ fontSize: '0.88rem', color: 'var(--slate-600)', marginBottom: '1.2rem' }}>
              Keep your resume and skills updated so recruiters can discover your profile faster.
            </p>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.65rem' }}>
            <Link to="/job-seeker/resume" className="btn btn-outline">
              <FileText size={16} /> Manage PDF Resume
            </Link>
            <Link to="/job-seeker/applications" className="btn btn-outline">
              <Briefcase size={16} /> Track My Applications
            </Link>
          </div>
        </div>
      </div>

      {/* Recommended Jobs */}
      {stats.recommendedJobs?.length > 0 && (
        <div>
          <h3 style={{ marginBottom: '1rem', color: 'var(--navy-900)' }}>Recommended Jobs For You</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(330px, 1fr))', gap: '1rem' }}>
            {stats.recommendedJobs.map((job) => (
              <JobCard key={job.id} job={job} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
