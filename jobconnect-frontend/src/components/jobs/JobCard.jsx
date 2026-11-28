import { Link } from 'react-router-dom';
import { Bookmark, Briefcase, Clock, DollarSign, MapPin } from 'lucide-react';
import Badge from '../common/Badge';
import { formatEnumLabel, formatSalaryRange, resolveAssetUrl, timeAgo } from '../../utils/formatters';
import './JobCard.css';

export default function JobCard({ job, onToggleSave, showSave = false }) {
  const skills = job.requiredSkills
    ? job.requiredSkills.split(',').map((s) => s.trim()).filter(Boolean).slice(0, 4)
    : [];

  const logoSrc = resolveAssetUrl(job.companyLogoUrl);

  return (
    <article className="job-card">
      <div className="job-card-top">
        <div className="job-card-company-wrap">
          <div className="company-avatar">
            {logoSrc ? (
              <img src={logoSrc} alt={job.companyName} />
            ) : (
              job.companyName?.charAt(0)?.toUpperCase() || 'C'
            )}
          </div>
          <div>
            <Link to={`/jobs/${job.id}`} className="job-card-title">
              {job.title}
            </Link>
            <div className="job-card-company">{job.companyName}</div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.45rem' }}>
          <Badge status={job.jobType} label={formatEnumLabel(job.jobType)} variant="blue" />
          {showSave && onToggleSave && (
            <button
              className={`btn btn-sm ${job.savedByCurrentUser ? 'btn-primary' : 'btn-outline'}`}
              onClick={() => onToggleSave(job)}
              title={job.savedByCurrentUser ? 'Saved' : 'Save job'}
            >
              <Bookmark size={15} />
            </button>
          )}
        </div>
      </div>

      <div className="job-card-meta">
        <span className="job-card-meta-item">
          <MapPin size={15} /> {job.location} ({formatEnumLabel(job.workMode)})
        </span>
        <span className="job-card-meta-item">
          <Briefcase size={15} /> {formatEnumLabel(job.experienceLevel)}
        </span>
        <span className="job-card-meta-item">
          <DollarSign size={15} /> {formatSalaryRange(job.minSalary, job.maxSalary)}
        </span>
      </div>

      {skills.length > 0 && (
        <div className="job-skills-list">
          {skills.map((skill, index) => (
            <span key={index} className="skill-chip">
              {skill}
            </span>
          ))}
        </div>
      )}

      <div className="job-card-footer">
        <span className="job-posted-time">
          <Clock size={13} style={{ verticalAlign: 'middle', marginRight: 4 }} />
          Posted {timeAgo(job.createdAt)}
        </span>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          {job.appliedByCurrentUser && <Badge status="APPLIED" label="Applied" />}
          <Link to={`/jobs/${job.id}`} className="btn btn-primary btn-sm">
            View Details
          </Link>
        </div>
      </div>
    </article>
  );
}
