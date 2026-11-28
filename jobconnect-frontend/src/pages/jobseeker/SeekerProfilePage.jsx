import { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { jobSeekerService } from '../../services/jobSeekerService';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../services/api';
import { EXPERIENCE_LEVELS } from '../../utils/constants';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';

export default function SeekerProfilePage() {
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const toast = useToast();

  useEffect(() => {
    jobSeekerService
      .getProfile()
      .then((res) => {
        const p = res.data;
        setForm({
          fullName: p.fullName || '',
          phone: p.phone || '',
          dateOfBirth: p.dateOfBirth || '',
          location: p.location || '',
          headline: p.headline || '',
          summary: p.summary || '',
          skills: p.skills || '',
          degree: p.degree || '',
          college: p.college || '',
          graduationYear: p.graduationYear || '',
          experienceLevel: p.experienceLevel || 'FRESHER',
          workExperience: p.workExperience || '',
          portfolioUrl: p.portfolioUrl || '',
          githubUrl: p.githubUrl || '',
          linkedinUrl: p.linkedinUrl || '',
        });
      })
      .finally(() => setLoading(false));
  }, []);

  const handleChange = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = {
        ...form,
        dateOfBirth: form.dateOfBirth || null,
        graduationYear: form.graduationYear ? Number(form.graduationYear) : null,
      };
      await jobSeekerService.updateProfile(payload);
      toast.success('Profile updated successfully!');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  if (loading || !form) return <LoadingSkeleton rows={5} />;

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">My Candidate Profile</h1>
          <p className="page-subtitle">Maintain a complete profile to stand out to hiring teams</p>
        </div>
      </div>

      <form className="card" onSubmit={handleSubmit}>
        <div className="form-grid">
          <div className="form-group">
            <label className="form-label">Full Name *</label>
            <input
              required
              className="form-input"
              value={form.fullName}
              onChange={(e) => handleChange('fullName', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Phone Number</label>
            <input
              className="form-input"
              placeholder="+91 98765 43210"
              value={form.phone}
              onChange={(e) => handleChange('phone', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Current Location</label>
            <input
              className="form-input"
              placeholder="e.g. Chennai, Tamil Nadu"
              value={form.location}
              onChange={(e) => handleChange('location', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Date of Birth</label>
            <input
              type="date"
              className="form-input"
              value={form.dateOfBirth}
              onChange={(e) => handleChange('dateOfBirth', e.target.value)}
            />
          </div>

          <div className="form-group full-width">
            <label className="form-label">Professional Headline</label>
            <input
              className="form-input"
              placeholder="e.g. Java Full Stack Developer | Spring Boot & React"
              value={form.headline}
              onChange={(e) => handleChange('headline', e.target.value)}
            />
          </div>

          <div className="form-group full-width">
            <label className="form-label">Professional Summary</label>
            <textarea
              className="form-textarea"
              placeholder="Summarize your technical strengths, projects, and career objectives..."
              value={form.summary}
              onChange={(e) => handleChange('summary', e.target.value)}
            />
          </div>

          <div className="form-group full-width">
            <label className="form-label">Skills (Comma-separated)</label>
            <input
              className="form-input"
              placeholder="Java 21, Spring Boot, React, PostgreSQL, Docker, REST APIs"
              value={form.skills}
              onChange={(e) => handleChange('skills', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Highest Degree</label>
            <input
              className="form-input"
              placeholder="e.g. B.E. Computer Science"
              value={form.degree}
              onChange={(e) => handleChange('degree', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">College / University</label>
            <input
              className="form-input"
              placeholder="University name"
              value={form.college}
              onChange={(e) => handleChange('college', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Graduation Year</label>
            <input
              type="number"
              className="form-input"
              placeholder="2025"
              value={form.graduationYear}
              onChange={(e) => handleChange('graduationYear', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Experience Level</label>
            <select
              className="form-select"
              value={form.experienceLevel}
              onChange={(e) => handleChange('experienceLevel', e.target.value)}
            >
              {EXPERIENCE_LEVELS.map((lvl) => (
                <option key={lvl.value} value={lvl.value}>
                  {lvl.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group full-width">
            <label className="form-label">Work Experience / Internships</label>
            <textarea
              className="form-textarea"
              placeholder="Describe your work experience, internships, or key full-stack projects..."
              value={form.workExperience}
              onChange={(e) => handleChange('workExperience', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">GitHub URL</label>
            <input
              className="form-input"
              placeholder="https://github.com/username"
              value={form.githubUrl}
              onChange={(e) => handleChange('githubUrl', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">LinkedIn URL</label>
            <input
              className="form-input"
              placeholder="https://linkedin.com/in/username"
              value={form.linkedinUrl}
              onChange={(e) => handleChange('linkedinUrl', e.target.value)}
            />
          </div>

          <div className="form-group full-width">
            <label className="form-label">Portfolio URL</label>
            <input
              className="form-input"
              placeholder="https://yourportfolio.dev"
              value={form.portfolioUrl}
              onChange={(e) => handleChange('portfolioUrl', e.target.value)}
            />
          </div>
        </div>

        <button type="submit" className="btn btn-primary" disabled={saving}>
          <Save size={16} /> {saving ? 'Saving Changes...' : 'Save Profile'}
        </button>
      </form>
    </div>
  );
}
