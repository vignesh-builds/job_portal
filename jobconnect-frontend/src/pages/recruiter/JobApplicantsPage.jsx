import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, Download } from 'lucide-react';
import { recruiterService } from '../../services/recruiterService';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../services/api';
import { formatDate } from '../../utils/formatters';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import EmptyState from '../../components/common/EmptyState';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';

export default function JobApplicantsPage() {
  const { jobId } = useParams();
  const [applicants, setApplicants] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);
  const [scheduleApp, setScheduleApp] = useState(null);
  const [interviewForm, setInterviewForm] = useState({
    interviewDate: '',
    interviewTime: '10:00',
    interviewType: 'ONLINE',
    locationOrLink: '',
    notes: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const toast = useToast();

  const loadApplicants = () => {
    setLoading(true);
    recruiterService
      .getJobApplicants(jobId, { status: statusFilter || undefined, page: 0, size: 30 })
      .then((res) => setApplicants(res.data?.content || []))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadApplicants();
  }, [jobId, statusFilter]);

  const handleStatusChange = async (applicationId, newStatus) => {
    try {
      await recruiterService.updateApplicationStatus(applicationId, { status: newStatus });
      toast.success(`Candidate updated to ${newStatus}`);
      loadApplicants();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleDownloadResume = async (app) => {
    try {
      const blob = await recruiterService.downloadApplicantResume(app.id);
      const url = window.URL.createObjectURL(new Blob([blob], { type: 'application/pdf' }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', app.resumeFileName || 'candidate-resume.pdf');
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleScheduleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await recruiterService.scheduleInterview({
        applicationId: scheduleApp.id,
        ...interviewForm,
      });
      toast.success('Interview scheduled & candidate notified!');
      setScheduleApp(null);
      loadApplicants();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <LoadingSkeleton rows={4} />;

  return (
    <div>
      <div className="page-header">
        <div>
          <Link to="/recruiter/jobs" className="btn btn-outline btn-sm" style={{ marginBottom: '0.6rem' }}>
            <ArrowLeft size={14} /> Back to My Jobs
          </Link>
          <h1 className="page-title">Job Applicants ({applicants.length})</h1>
        </div>

        <select
          className="form-select"
          style={{ width: 210 }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="APPLIED">Applied</option>
          <option value="UNDER_REVIEW">Under Review</option>
          <option value="SHORTLISTED">Shortlisted</option>
          <option value="INTERVIEW_SCHEDULED">Interview Scheduled</option>
          <option value="HIRED">Hired</option>
          <option value="REJECTED">Rejected</option>
        </select>
      </div>

      {applicants.length === 0 ? (
        <EmptyState title="No applicants found" description="No candidates match the selected status filter." />
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {applicants.map((app) => (
            <div key={app.id} className="card">
              <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem' }}>
                <div>
                  <h3 style={{ color: 'var(--navy-900)' }}>{app.applicantName}</h3>
                  <div style={{ fontSize: '0.86rem', color: 'var(--slate-600)' }}>
                    {app.applicantEmail} {app.applicantPhone ? `• ${app.applicantPhone}` : ''} •{' '}
                    {app.applicantLocation || 'Location N/A'}
                  </div>
                  <div style={{ fontSize: '0.84rem', color: 'var(--slate-700)', marginTop: 4 }}>
                    <strong>Skills:</strong> {app.applicantSkills || 'Not specified'}
                  </div>
                  {app.coverLetter && (
                    <p style={{ fontSize: '0.86rem', color: 'var(--slate-600)', marginTop: 6, background: 'var(--slate-50)', padding: '0.6rem', borderRadius: 6 }}>
                      "{app.coverLetter}"
                    </p>
                  )}
                  <div style={{ fontSize: '0.78rem', color: 'var(--slate-400)', marginTop: 6 }}>
                    Applied {formatDate(app.appliedAt)}
                  </div>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.55rem' }}>
                  <Badge status={app.status} />
                  <div style={{ display: 'flex', gap: '0.45rem', flexWrap: 'wrap' }}>
                    <button className="btn btn-outline btn-sm" onClick={() => handleDownloadResume(app)}>
                      <Download size={14} /> Resume
                    </button>
                    <button
                      className="btn btn-primary btn-sm"
                      onClick={() => setScheduleApp(app)}
                      disabled={app.status === 'WITHDRAWN' || app.status === 'REJECTED'}
                    >
                      <Calendar size={14} /> Schedule Interview
                    </button>
                  </div>

                  <select
                    className="form-select"
                    style={{ width: 185, padding: '0.35rem 0.6rem', fontSize: '0.84rem' }}
                    value={app.status}
                    onChange={(e) => handleStatusChange(app.id, e.target.value)}
                    disabled={app.status === 'WITHDRAWN'}
                  >
                    <option value="APPLIED">APPLIED</option>
                    <option value="UNDER_REVIEW">UNDER_REVIEW</option>
                    <option value="SHORTLISTED">SHORTLISTED</option>
                    <option value="INTERVIEW_SCHEDULED">INTERVIEW_SCHEDULED</option>
                    <option value="HIRED">HIRED</option>
                    <option value="REJECTED">REJECTED</option>
                  </select>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Schedule Interview Modal */}
      <Modal
        isOpen={Boolean(scheduleApp)}
        title={`Schedule Interview — ${scheduleApp?.applicantName}`}
        onClose={() => setScheduleApp(null)}
      >
        <form onSubmit={handleScheduleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Interview Date *</label>
              <input
                type="date"
                required
                className="form-input"
                value={interviewForm.interviewDate}
                onChange={(e) => setInterviewForm({ ...interviewForm, interviewDate: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label className="form-label">Interview Time *</label>
              <input
                type="time"
                required
                className="form-input"
                value={interviewForm.interviewTime}
                onChange={(e) => setInterviewForm({ ...interviewForm, interviewTime: e.target.value })}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Interview Mode *</label>
            <select
              className="form-select"
              value={interviewForm.interviewType}
              onChange={(e) => setInterviewForm({ ...interviewForm, interviewType: e.target.value })}
            >
              <option value="ONLINE">Online (Video Call)</option>
              <option value="OFFLINE">Offline (In-Person)</option>
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Meeting Link or Office Address *</label>
            <input
              required
              className="form-input"
              placeholder="https://meet.google.com/... or Office Address"
              value={interviewForm.locationOrLink}
              onChange={(e) => setInterviewForm({ ...interviewForm, locationOrLink: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Notes for Candidate</label>
            <textarea
              className="form-textarea"
              placeholder="Round details, interviewers, or preparation notes..."
              value={interviewForm.notes}
              onChange={(e) => setInterviewForm({ ...interviewForm, notes: e.target.value })}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.6rem' }}>
            <button type="button" className="btn btn-outline" onClick={() => setScheduleApp(null)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Scheduling...' : 'Confirm Interview'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
