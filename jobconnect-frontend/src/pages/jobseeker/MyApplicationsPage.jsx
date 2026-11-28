import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Briefcase, Calendar, Video } from 'lucide-react';
import { jobSeekerService } from '../../services/jobSeekerService';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../services/api';
import { formatDate, formatEnumLabel } from '../../utils/formatters';
import Badge from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';

export default function MyApplicationsPage() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const loadApplications = () => {
    jobSeekerService
      .getMyApplications()
      .then((res) => setApplications(res.data || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadApplications();
  }, []);

  const handleWithdraw = async (id) => {
    try {
      await jobSeekerService.withdrawApplication(id);
      toast.info('Application withdrawn');
      loadApplications();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  if (loading) return <LoadingSkeleton rows={4} />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Job Applications</h1>
          <p className="page-subtitle">Real-time status tracking and interview schedules</p>
        </div>
        <Link to="/jobs" className="btn btn-primary btn-sm">
          Browse More Jobs
        </Link>
      </div>

      {applications.length === 0 ? (
        <EmptyState
          icon={Briefcase}
          title="No applications submitted yet"
          description="Explore open positions and submit your first application."
          action={
            <Link to="/jobs" className="btn btn-primary btn-sm">
              Find Jobs
            </Link>
          }
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {applications.map((app) => (
            <div key={app.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <Link
                    to={`/jobs/${app.jobId}`}
                    style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--navy-900)' }}
                  >
                    {app.jobTitle}
                  </Link>
                  <div style={{ fontSize: '0.88rem', color: 'var(--slate-600)', marginTop: 2 }}>
                    {app.companyName} • {app.jobLocation} ({formatEnumLabel(app.workMode)})
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--slate-400)', marginTop: 4 }}>
                    Applied on {formatDate(app.appliedAt)} • Resume: {app.resumeFileName}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                  <Badge status={app.status} />
                  {!['HIRED', 'REJECTED', 'WITHDRAWN'].includes(app.status) && (
                    <button className="btn btn-outline btn-sm" onClick={() => handleWithdraw(app.id)}>
                      Withdraw
                    </button>
                  )}
                </div>
              </div>

              {app.interviews?.length > 0 && (
                <div style={{ marginTop: '1rem', paddingTop: '0.9rem', borderTop: '1px solid var(--slate-200)' }}>
                  <div style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--navy-900)', marginBottom: '0.5rem' }}>
                    Scheduled Interviews
                  </div>
                  {app.interviews.map((iv) => (
                    <div
                      key={iv.id}
                      style={{
                        background: 'var(--blue-50)',
                        padding: '0.75rem',
                        borderRadius: 'var(--radius-sm)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        flexWrap: 'wrap',
                        gap: '0.5rem',
                        fontSize: '0.86rem',
                      }}
                    >
                      <span>
                        <Calendar size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                        <strong>{formatDate(iv.interviewDate)}</strong> at <strong>{iv.interviewTime}</strong> ({iv.interviewType})
                      </span>
                      <span>
                        <Video size={14} style={{ verticalAlign: 'middle', marginRight: 4 }} />
                        {iv.locationOrLink}
                      </span>
                      <Badge status={iv.status} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
