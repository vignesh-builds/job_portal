import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Filter, RotateCcw, Search } from 'lucide-react';
import { jobService } from '../../services/jobService';
import { jobSeekerService } from '../../services/jobSeekerService';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../services/api';
import { EXPERIENCE_LEVELS, JOB_TYPES, ROLES, WORK_MODES } from '../../utils/constants';
import JobCard from '../../components/jobs/JobCard';
import Pagination from '../../components/common/Pagination';
import EmptyState from '../../components/common/EmptyState';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import './FindJobsPage.css';

export default function FindJobsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const toast = useToast();

  const [filters, setFilters] = useState({
    keyword: searchParams.get('keyword') || '',
    skill: searchParams.get('skill') || '',
    location: searchParams.get('location') || '',
    company: searchParams.get('company') || '',
    jobType: searchParams.get('jobType') || '',
    workMode: searchParams.get('workMode') || '',
    experienceLevel: searchParams.get('experienceLevel') || '',
    minSalary: searchParams.get('minSalary') || '',
    postedWithinDays: searchParams.get('postedWithinDays') || '',
    sortBy: 'createdAt',
    sortDir: 'desc',
    page: 0,
    size: 10,
  });

  const [jobsPage, setJobsPage] = useState({ content: [], page: 0, totalPages: 0, totalElements: 0 });
  const [loading, setLoading] = useState(true);

  const fetchJobs = useCallback(async () => {
    setLoading(true);
    try {
      const cleanParams = Object.fromEntries(
        Object.entries(filters).filter(([, v]) => v !== '' && v !== null && v !== undefined)
      );
      const res = await jobService.searchJobs(cleanParams);
      if (res?.data) setJobsPage(res.data);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to load jobs'));
    } finally {
      setLoading(false);
    }
  }, [filters, toast]);

  useEffect(() => {
    fetchJobs();
  }, [fetchJobs]);

  const updateFilter = (field, value) => {
    setFilters((prev) => ({ ...prev, [field]: value, page: 0 }));
  };

  const resetFilters = () => {
    setSearchParams({});
    setFilters({
      keyword: '',
      skill: '',
      location: '',
      company: '',
      jobType: '',
      workMode: '',
      experienceLevel: '',
      minSalary: '',
      postedWithinDays: '',
      sortBy: 'createdAt',
      sortDir: 'desc',
      page: 0,
      size: 10,
    });
  };

  const handleToggleSave = async (job) => {
    try {
      if (job.savedByCurrentUser) {
        await jobSeekerService.removeSavedJob(job.id);
        toast.info('Removed from saved jobs');
      } else {
        await jobSeekerService.saveJob(job.id);
        toast.success('Job saved to bookmarks');
      }
      fetchJobs();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <div className="container find-jobs-layout">
      {/* Filter Sidebar */}
      <aside className="filter-panel">
        <div className="filter-header">
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.45rem', fontWeight: 700 }}>
            <Filter size={17} /> Filters
          </span>
          <button className="btn btn-outline btn-sm" onClick={resetFilters}>
            <RotateCcw size={14} /> Reset
          </button>
        </div>

        <div className="form-group">
          <label className="form-label">Keyword / Title</label>
          <input
            className="form-input"
            placeholder="e.g. Spring Boot"
            value={filters.keyword}
            onChange={(e) => updateFilter('keyword', e.target.value)}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Skills</label>
          <input
            className="form-input"
            placeholder="e.g. Java, React, PostgreSQL"
            value={filters.skill}
            onChange={(e) => updateFilter('skill', e.target.value)}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Location</label>
          <input
            className="form-input"
            placeholder="e.g. Chennai, Bengaluru"
            value={filters.location}
            onChange={(e) => updateFilter('location', e.target.value)}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Company</label>
          <input
            className="form-input"
            placeholder="Company name"
            value={filters.company}
            onChange={(e) => updateFilter('company', e.target.value)}
          />
        </div>

        <div className="form-group">
          <label className="form-label">Job Type</label>
          <select
            className="form-select"
            value={filters.jobType}
            onChange={(e) => updateFilter('jobType', e.target.value)}
          >
            <option value="">All Job Types</option>
            {JOB_TYPES.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Work Mode</label>
          <select
            className="form-select"
            value={filters.workMode}
            onChange={(e) => updateFilter('workMode', e.target.value)}
          >
            <option value="">All Work Modes</option>
            {WORK_MODES.map((m) => (
              <option key={m.value} value={m.value}>
                {m.label}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Experience Level</label>
          <select
            className="form-select"
            value={filters.experienceLevel}
            onChange={(e) => updateFilter('experienceLevel', e.target.value)}
          >
            <option value="">All Experience Levels</option>
            {EXPERIENCE_LEVELS.map((lvl) => (
              <option key={lvl.value} value={lvl.value}>
                {lvl.label}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Minimum Annual Salary (₹)</label>
          <input
            type="number"
            className="form-input"
            placeholder="e.g. 500000"
            value={filters.minSalary}
            onChange={(e) => updateFilter('minSalary', e.target.value)}
          />
        </div>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label">Date Posted</label>
          <select
            className="form-select"
            value={filters.postedWithinDays}
            onChange={(e) => updateFilter('postedWithinDays', e.target.value)}
          >
            <option value="">Any Time</option>
            <option value="1">Last 24 Hours</option>
            <option value="7">Last 7 Days</option>
            <option value="30">Last 30 Days</option>
          </select>
        </div>
      </aside>

      {/* Main Results */}
      <section>
        <div className="jobs-results-bar">
          <div style={{ fontSize: '0.92rem', color: 'var(--slate-700)' }}>
            Showing <strong>{jobsPage.totalElements}</strong> active job{jobsPage.totalElements === 1 ? '' : 's'}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <label style={{ fontSize: '0.85rem', color: 'var(--slate-600)' }}>Sort by:</label>
            <select
              className="form-select"
              style={{ width: 'auto', padding: '0.4rem 0.7rem' }}
              value={`${filters.sortBy}:${filters.sortDir}`}
              onChange={(e) => {
                const [sortBy, sortDir] = e.target.value.split(':');
                setFilters((prev) => ({ ...prev, sortBy, sortDir, page: 0 }));
              }}
            >
              <option value="createdAt:desc">Newest First</option>
              <option value="createdAt:asc">Oldest First</option>
              <option value="maxSalary:desc">Highest Salary</option>
              <option value="applicationDeadline:asc">Closing Soon</option>
            </select>
          </div>
        </div>

        {loading ? (
          <LoadingSkeleton rows={5} />
        ) : jobsPage.content.length === 0 ? (
          <EmptyState
            icon={Search}
            title="No matching jobs found"
            description="Try clearing some filters or broadening your location and skill keywords."
            action={
              <button className="btn btn-primary btn-sm" onClick={resetFilters}>
                Reset All Filters
              </button>
            }
          />
        ) : (
          <>
            <div className="jobs-list-stack">
              {jobsPage.content.map((job) => (
                <JobCard
                  key={job.id}
                  job={job}
                  showSave={user?.role === ROLES.JOB_SEEKER}
                  onToggleSave={handleToggleSave}
                />
              ))}
            </div>
            <Pagination
              page={jobsPage.page}
              totalPages={jobsPage.totalPages}
              totalElements={jobsPage.totalElements}
              onPageChange={(newPage) => setFilters((prev) => ({ ...prev, page: newPage }))}
            />
          </>
        )}
      </section>
    </div>
  );
}
