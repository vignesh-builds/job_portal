import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  DollarSign,
  ExternalLink,
  MapPin,
  Users,
} from 'lucide-react';
import { jobService } from '../../services/jobService';
import { jobSeekerService } from '../../services/jobSeekerService';
import { extractErrorMessage } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { ROLES } from '../../utils/constants';
import { formatDate, formatEnumLabel, formatSalaryRange, resolveAssetUrl } from '../../utils/formatters';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';

export default function JobDetailsPage() {
  const { id } = useParams();
  const { isAuthenticated, user } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [applyOpen, setApplyOpen] = useState(false);
  const [coverLetter, setCoverLetter] = useState('');
  const [resumeFile, setResumeFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const loadJob = async () => {
    try {
      const res = await jobService.getJobById(id);
      setJob(res.data);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Job not found'));
      navigate('/jobs');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadJob();
  }, [id]);

  const handleOpenApply = () => {
    if (!isAuthenticated) {
      toast.info('Please log in as a Job Seeker to apply for jobs');
      navigate('/login');
      return;
    }
    if (user?.role !== ROLES.JOB_SEEKER) {
      toast.error('Only Job Seeker accounts can apply for positions');
      return;
    }
    setApplyOpen(true);
  };

  const handleSubmitApplication = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      if (resumeFile) {
        await jobSeekerService.applyWithResume(job.id, coverLetter, resumeFile);
      } else {
        await jobSeekerService.applyForJob({ jobId: job.id, coverLetter });
      }
      toast.success('Application submitted successfully!');
      setApplyOpen(false);
      setCoverLetter('');
      setResumeFile(null);
      loadJob();
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to submit application'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleSave = async () => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    try {
      if (job.savedByCurrentUser) {
        await jobSeekerService.removeSavedJob(job.id);
        toast.info('Removed from saved jobs');
      } else {
        await jobSeekerService.saveJob(job.id);
        toast.success('Job saved!');
      }
      loadJob();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  if (loading) {
    return (
      <div className="container" style={{ padding: '2.5rem 1rem' }}>
        <LoadingSkeleton rows={5} />
      </div>
    );
  }

  if (!job) return null;

  const logoUrl = resolveAssetUrl(job.companyLogoUrl);
  const skills = job.requiredSkills?.split(',').map((s) => s.trim()).filter(Boolean) || [];

  return (
    <div className="container" style={{ padding: '2rem 1.25rem' }}>
      <Link to="/jobs" className="btn btn-outline btn-sm" style={{ marginBottom: '1.25rem' }}>
        <ArrowLeft size={15} /> Back to Jobs
      </Link>

      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 2fr) minmax(280px, 1fr)', gap: '1.5rem' }}>
        {/* Left Details */}
        <div className="card">
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '1rem', marginBottom: '1.25rem' }}>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <div className="company-avatar" style={{ width: 56, height: 56 }}>
                {logoUrl ? <img src={logoUrl} alt={job.companyName} /> : job.companyName?.charAt(0)}
              </div>
              <div>
                <h1 style={{ fontSize: '1.5rem', color: 'var(--navy-900)' }}>{job.title}</h1>
                <div style={{ color: 'var(--slate-600)', fontWeight: 500 }}>{job.companyName}</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.6rem', alignItems: 'center' }}>
              {(!isAuthenticated || user?.role === ROLES.JOB_SEEKER) && (
                <>
                  <button className="btn btn-outline" onClick={handleToggleSave}>
                    <Bookmark size={16} />
                    {job.savedByCurrentUser ? 'Saved' : 'Save Job'}
                  </button>
                  {job.appliedByCurrentUser ? (
                    <button className="btn btn-success" disabled>
                      <CheckCircle2 size={16} /> Applied
                    </button>
                  ) : (
                    <button className="btn btn-primary" onClick={handleOpenApply}>
                      Apply Now
                    </button>
                  )}
                </>
              )}
            </div>
          </div>

          <div className="job-card-meta" style={{ paddingBottom: '1.25rem', borderBottom: '1px solid var(--slate-200)', marginBottom: '1.25rem' }}>
            <span className="job-card-meta-item"><MapPin size={15} /> {job.location}</span>
            <span className="job-card-meta-item"><Briefcase size={15} /> {formatEnumLabel(job.jobType)} • {formatEnumLabel(job.workMode)}</span>
            <span className="job-card-meta-item"><DollarSign size={15} /> {formatSalaryRange(job.minSalary, job.maxSalary)}</span>
            <span className="job-card-meta-item"><Users size={15} /> {job.vacancies} Vacancies</span>
            <span className="job-card-meta-item"><Calendar size={15} /> Deadline: {formatDate(job.applicationDeadline)}</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.35rem' }}>
            <div>
              <h3 style={{ marginBottom: '0.5rem', color: 'var(--navy-900)' }}>Job Description</h3>
              <p style={{ whiteSpace: 'pre-line', color: 'var(--slate-700)' }}>{job.description}</p>
            </div>

            <div>
              <h3 style={{ marginBottom: '0.5rem', color: 'var(--navy-900)' }}>Key Responsibilities</h3>
              <p style={{ whiteSpace: 'pre-line', color: 'var(--slate-700)' }}>{job.responsibilities}</p>
            </div>

            <div>
              <h3 style={{ marginBottom: '0.5rem', color: 'var(--navy-900)' }}>Qualifications</h3>
              <p style={{ whiteSpace: 'pre-line', color: 'var(--slate-700)' }}>{job.qualifications}</p>
            </div>

            <div>
              <h3 style={{ marginBottom: '0.6rem', color: 'var(--navy-900)' }}>Required Skills</h3>
              <div className="job-skills-list">
                {skills.map((skill, idx) => (
                  <Badge key={idx} label={skill} variant="blue" />
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Company Summary */}
        <aside style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div className="card">
            <h3 style={{ marginBottom: '0.85rem', color: 'var(--navy-900)', display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
              <Building2 size={18} /> About {job.companyName}
            </h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--slate-600)', marginBottom: '1rem' }}>
              {job.companyDescription || 'Verified employer recruiting on JobConnect.'}
            </p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.55rem', fontSize: '0.86rem', color: 'var(--slate-700)' }}>
              <div><strong>Industry:</strong> {job.companyIndustry || 'Technology'}</div>
              <div><strong>Headquarters:</strong> {job.companyLocation || job.location}</div>
              <div><strong>Experience Level:</strong> {formatEnumLabel(job.experienceLevel)}</div>
              <div><strong>Posted On:</strong> {formatDate(job.createdAt)}</div>
              {job.companyWebsite && (
                <a
                  href={job.companyWebsite}
                  target="_blank"
                  rel="noreferrer"
                  style={{ color: 'var(--blue-600)', fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 4, marginTop: 4 }}
                >
                  Visit Company Website <ExternalLink size={14} />
                </a>
              )}
            </div>
          </div>
        </aside>
      </div>

      {/* Apply Modal */}
      <Modal isOpen={applyOpen} title={`Apply for ${job.title}`} onClose={() => setApplyOpen(false)}>
        <form onSubmit={handleSubmitApplication}>
          <div className="form-group">
            <label className="form-label">Resume (PDF)</label>
            <input
              type="file"
              accept="application/pdf"
              className="form-input"
              onChange={(e) => setResumeFile(e.target.files[0] || null)}
            />
            <small style={{ color: 'var(--slate-500)' }}>
              Leave empty to apply with your existing profile resume, or upload a new PDF (max 5MB).
            </small>
          </div>

          <div className="form-group">
            <label className="form-label">Cover Letter (Optional)</label>
            <textarea
              className="form-textarea"
              placeholder="Briefly explain why you're a strong fit for this role..."
              value={coverLetter}
              onChange={(e) => setCoverLetter(e.target.value)}
            />
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.65rem' }}>
            <button type="button" className="btn btn-outline" onClick={() => setApplyOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Application'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
