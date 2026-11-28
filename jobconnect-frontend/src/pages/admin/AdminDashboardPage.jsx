import { useEffect, useState } from 'react';
import { Briefcase, CheckSquare, FileCheck, Users } from 'lucide-react';
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { adminService } from '../../services/adminService';
import StatCard from '../../components/common/StatCard';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';

export default function AdminDashboardPage() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    adminService
      .getDashboard()
      .then((res) => setStats(res.data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSkeleton rows={4} />;
  if (!stats) return null;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Admin Control Center</h1>
          <p className="page-subtitle">Platform-wide metrics, user distribution, and moderation queue</p>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard title="Total Users" value={stats.totalUsers} icon={Users} />
        <StatCard title="Job Seekers" value={stats.totalJobSeekers} icon={Users} />
        <StatCard title="Recruiters" value={stats.totalRecruiters} icon={Briefcase} />
        <StatCard title="Active Jobs" value={stats.activeJobs} icon={FileCheck} />
        <StatCard title="Pending Approvals" value={stats.pendingJobApprovals} icon={CheckSquare} />
        <StatCard title="Total Applications" value={stats.totalApplications} icon={FileCheck} />
      </div>

      <div className="card">
        <h3 style={{ marginBottom: '1rem', color: 'var(--navy-900)' }}>Platform Activity Overview</h3>
        <div style={{ width: '100%', height: 300 }}>
          <ResponsiveContainer>
            <BarChart data={stats.chartData || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
              <XAxis dataKey="category" fontSize={12} />
              <YAxis allowDecimals={false} fontSize={12} />
              <Tooltip />
              <Bar dataKey="count" fill="#2563eb" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
