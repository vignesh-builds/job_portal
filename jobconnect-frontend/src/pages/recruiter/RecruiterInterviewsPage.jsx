import { useEffect, useState } from 'react';
import { Calendar, Clock, Video } from 'lucide-react';
import { recruiterService } from '../../services/recruiterService';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../services/api';
import { formatDate } from '../../utils/formatters';
import Badge from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';

export default function RecruiterInterviewsPage() {
  const [interviews, setInterviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const loadInterviews = () => {
    recruiterService
      .getInterviews()
      .then((res) => setInterviews(res.data || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadInterviews();
  }, []);

  const handleCancel = async (id) => {
    try {
      await recruiterService.cancelInterview(id);
      toast.info('Interview cancelled');
      loadInterviews();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  if (loading) return <LoadingSkeleton rows={4} />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Scheduled Interviews</h1>
          <p className="page-subtitle">Manage upcoming candidate interviews across your active jobs</p>
        </div>
      </div>

      {interviews.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title="No interviews scheduled"
          description="Go to Manage Jobs → Applicants to schedule an interview with shortlisted candidates."
        />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.9rem' }}>
          {interviews.map((iv) => (
            <div key={iv.id} className="card" style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
              <div>
                <h3 style={{ color: 'var(--navy-900)' }}>{iv.candidateName}</h3>
                <div style={{ fontSize: '0.88rem', color: 'var(--slate-600)' }}>
                  Role: <strong>{iv.jobTitle}</strong> ({iv.candidateEmail})
                </div>
                <div style={{ display: 'flex', gap: '1rem', fontSize: '0.85rem', color: 'var(--slate-700)', marginTop: 6 }}>
                  <span><Calendar size={14} style={{ verticalAlign: 'middle' }} /> {formatDate(iv.interviewDate)}</span>
                  <span><Clock size={14} style={{ verticalAlign: 'middle' }} /> {iv.interviewTime}</span>
                  <span><Video size={14} style={{ verticalAlign: 'middle' }} /> {iv.interviewType}: {iv.locationOrLink}</span>
                </div>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
                <Badge status={iv.status} />
                {iv.status === 'SCHEDULED' && (
                  <button className="btn btn-danger btn-sm" onClick={() => handleCancel(iv.id)}>
                    Cancel
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
