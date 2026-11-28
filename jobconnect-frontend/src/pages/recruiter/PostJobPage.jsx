import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send } from 'lucide-react';
import { recruiterService } from '../../services/recruiterService';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../services/api';
import { EXPERIENCE_LEVELS, JOB_TYPES, WORK_MODES } from '../../utils/constants';

export default function PostJobPage() {
  const [form, setForm] = useState({
    title: '',
    description: '',
    responsibilities: '',
    requiredSkills: '',
    qualifications: '',
    location: '',
    workMode: 'HYBRID',
    jobType: 'FULL_TIME',
    experienceLevel: 'FRESHER',
    minSalary: '',
    maxSalary: '',
    vacancies: 1,
    applicationDeadline: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const toast = useToast();
  const navigate = useNavigate();

  const handleChange = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        ...form,
        minSalary: form.minSalary ? Number(form.minSalary) : null,
        maxSalary: form.maxSalary ? Number(form.maxSalary) : null,
        vacancies: Number(form.vacancies),
      };
      await recruiterService.createJob(payload);
      toast.success('Job posted and submitted for Admin approval!');
      navigate('/recruiter/jobs');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to post job'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Post a New Job</h1>
          <p className="page-subtitle">Publish a verified opening to attract qualified candidates</p>
        </div>
      </div>

      <form className="card" onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Job Title *</label>
            <input
              required
              className="form-input"
              placeholder="e.g. Junior Java Full Stack Developer"
              value={form.title}
              onChange={(e) => handleChange('title', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Job Location *</label>
            <input
              required
              className="form-input"
              placeholder="e.g. Chennai, Tamil Nadu"
              value={form.location}
              onChange={(e) => handleChange('location', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Job Type *</label>
            <select
              className="form-select"
              value={form.jobType}
              onChange={(e) => handleChange('jobType', e.target.value)}
            >
              {JOB_TYPES.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Work Mode *</label>
            <select
              className="form-select"
              value={form.workMode}
              onChange={(e) => handleChange('workMode', e.target.value)}
            >
              {WORK_MODES.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Experience Level *</label>
            <select
              className="form-select"
              value={form.experienceLevel}
              onChange={(e) => handleChange('experienceLevel', e.target.value)}
            >
              {EXPERIENCE_LEVELS.map((l) => (
                <option key={l.value} value={l.value}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label">Number of Vacancies *</label>
            <input
              type="number"
              min="1"
              required
              className="form-input"
              value={form.vacancies}
              onChange={(e) => handleChange('vacancies', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Minimum Annual Salary (₹)</label>
            <input
              type="number"
              className="form-input"
              placeholder="e.g. 450000"
              value={form.minSalary}
              onChange={(e) => handleChange('minSalary', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Maximum Annual Salary (₹)</label>
            <input
              type="number"
              className="form-input"
              placeholder="e.g. 850000"
              value={form.maxSalary}
              onChange={(e) => handleChange('maxSalary', e.target.value)}
            />
          </div>

          <div className="form-group full-width">
            <label className="form-label">Application Deadline *</label>
            <input
              type="date"
              required
              className="form-input"
              value={form.applicationDeadline}
              onChange={(e) => handleChange('applicationDeadline', e.target.value)}
            />
          </div>

          <div className="form-group full-width">
            <label className="form-label">Required Skills (Comma-separated) *</label>
            <input
              required
              className="form-input"
              placeholder="Java 21, Spring Boot, React, PostgreSQL, REST APIs"
              value={form.requiredSkills}
              onChange={(e) => handleChange('requiredSkills', e.target.value)}
            />
          </div>

          <div className="form-group full-width">
            <label className="form-label">Job Description (min 20 chars) *</label>
            <textarea
              required
              className="form-textarea"
              placeholder="Describe the role, team, and impact..."
              value={form.description}
              onChange={(e) => handleChange('description', e.target.value)}
            />
          </div>

          <div className="form-group full-width">
            <label className="form-label">Key Responsibilities *</label>
            <textarea
              required
              className="form-textarea"
              placeholder="List day-to-day technical responsibilities..."
              value={form.responsibilities}
              onChange={(e) => handleChange('responsibilities', e.target.value)}
            />
          </div>

          <div className="form-group full-width">
            <label className="form-label">Qualifications *</label>
            <textarea
              required
              className="form-textarea"
              placeholder="Degree, certifications, or required hands-on experience..."
              value={form.qualifications}
              onChange={(e) => handleChange('qualifications', e.target.value)}
            />
          </div>
        </div>

        <button type="submit" className="btn btn-primary" disabled={submitting}>
          <Send size={16} /> {submitting ? 'Publishing...' : 'Publish Job Posting'}
        </button>
      </form>
    </div>
  );
}
