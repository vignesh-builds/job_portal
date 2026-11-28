import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  Code2,
  Cpu,
  Database,
  LineChart,
  MapPin,
  Search,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { jobService } from '../../services/jobService';
import JobCard from '../../components/jobs/JobCard';
import LoadingSkeleton from '../../components/common/LoadingSkeleton';
import './HomePage.css';

const CATEGORIES = [
  { name: 'Backend & Java', skill: 'Java', icon: Code2 },
  { name: 'Frontend & React', skill: 'React', icon: Smartphone },
  { name: 'Data & Analytics', skill: 'SQL', icon: Database },
  { name: 'Cloud & DevOps', skill: 'AWS', icon: Cpu },
  { name: 'Product & Strategy', skill: 'Product', icon: LineChart },
  { name: 'Cybersecurity', skill: 'Security', icon: ShieldCheck },
];

export default function HomePage() {
  const [keyword, setKeyword] = useState('');
  const [location, setLocation] = useState('');
  const [latestJobs, setLatestJobs] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [stats, setStats] = useState({ activeJobs: 0, totalCompanies: 0, totalJobSeekers: 0, hiredCandidates: 0 });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    async function loadLandingData() {
      try {
        const [jobsRes, companiesRes, statsRes] = await Promise.all([
          jobService.getLatestJobs(),
          jobService.getCompanies({ page: 0, size: 6 }),
          jobService.getPlatformStats(),
        ]);
        setLatestJobs(jobsRes?.data || []);
        setCompanies(companiesRes?.data?.content || []);
        if (statsRes?.data) setStats(statsRes.data);
      } catch {
        // Fallback gracefully if backend has no data yet
      } finally {
        setLoading(false);
      }
    }
    loadLandingData();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (keyword.trim()) params.set('keyword', keyword.trim());
    if (location.trim()) params.set('location', location.trim());
    navigate(`/jobs?${params.toString()}`);
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container hero-content">
          <span className="hero-badge">Trusted by Fast-Growing Engineering Teams</span>
          <h1 className="hero-title">Find Your Next Career Opportunity with JobConnect</h1>
          <p className="hero-subtitle">
            Discover verified software engineering, product, and enterprise roles. Apply in one click with your
            tailored resume and track every interview stage in real time.
          </p>

          <form className="hero-search-box" onSubmit={handleSearch}>
            <div className="hero-input-wrap">
              <Search size={19} />
              <input
                type="text"
                placeholder="Job title, skills (e.g. Java, React) or company..."
                value={keyword}
                onChange={(e) => setKeyword(e.target.value)}
              />
            </div>
            <div className="hero-input-wrap" style={{ borderLeft: '1px solid #e2e8f0' }}>
              <MapPin size={19} />
              <input
                type="text"
                placeholder="City, state or Remote..."
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
            <button type="submit" className="btn btn-primary">
              Search Jobs
            </button>
          </form>

          <div className="hero-stats-bar">
            <div>
              <div className="hero-stat-num">{stats.activeJobs || 0}+</div>
              <div className="hero-stat-label">Active Jobs</div>
            </div>
            <div>
              <div className="hero-stat-num">{stats.totalCompanies || 0}+</div>
              <div className="hero-stat-label">Hiring Companies</div>
            </div>
            <div>
              <div className="hero-stat-num">{stats.totalJobSeekers || 0}+</div>
              <div className="hero-stat-label">Registered Talent</div>
            </div>
            <div>
              <div className="hero-stat-num">{stats.hiredCandidates || 0}+</div>
              <div className="hero-stat-label">Successful Hires</div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="section-block">
        <div className="container">
          <div className="section-head">
            <div>
              <h2 className="section-title">Popular Job Categories</h2>
              <p className="section-desc">Explore roles curated by in-demand technical domains</p>
            </div>
            <Link to="/jobs" className="btn btn-outline btn-sm">
              All Categories <ArrowRight size={15} />
            </Link>
          </div>

          <div className="categories-grid">
            {CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              return (
                <Link
                  key={cat.name}
                  to={`/jobs?skill=${encodeURIComponent(cat.skill)}`}
                  className="category-card"
                >
                  <div className="category-icon">
                    <Icon size={22} />
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, color: 'var(--navy-900)' }}>{cat.name}</div>
                    <div style={{ fontSize: '0.82rem', color: 'var(--slate-500)' }}>Explore openings →</div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Latest Jobs */}
      <section className="section-block">
        <div className="container">
          <div className="section-head">
            <div>
              <h2 className="section-title">Latest Job Openings</h2>
              <p className="section-desc">Recently approved positions from verified recruiters</p>
            </div>
            <Link to="/jobs" className="btn btn-primary btn-sm">
              Browse All Jobs <ArrowRight size={15} />
            </Link>
          </div>

          {loading ? (
            <LoadingSkeleton rows={3} />
          ) : latestJobs.length > 0 ? (
            <div className="jobs-grid">
              {latestJobs.slice(0, 6).map((job) => (
                <JobCard key={job.id} job={job} />
              ))}
            </div>
          ) : (
            <div className="card" style={{ textAlign: 'center', color: 'var(--slate-500)' }}>
              No approved jobs published yet. Register as a Recruiter to post the first opening!
            </div>
          )}
        </div>
      </section>

      {/* Top Companies */}
      {companies.length > 0 && (
        <section className="section-block">
          <div className="container">
            <div className="section-head">
              <div>
                <h2 className="section-title">Top Hiring Companies</h2>
                <p className="section-desc">Organizations actively building teams on JobConnect</p>
              </div>
              <Link to="/companies" className="btn btn-outline btn-sm">
                View All Companies <ArrowRight size={15} />
              </Link>
            </div>

            <div className="categories-grid">
              {companies.map((comp) => (
                <div key={comp.id} className="card">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.6rem' }}>
                    <div className="company-avatar">
                      <Building2 size={20} />
                    </div>
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--navy-900)' }}>{comp.companyName}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--slate-500)' }}>
                        {comp.industry || 'Technology'} • {comp.companyLocation || 'India'}
                      </div>
                    </div>
                  </div>
                  <div style={{ fontSize: '0.84rem', color: 'var(--blue-600)', fontWeight: 600 }}>
                    {comp.activeJobsCount} Open Position{comp.activeJobsCount === 1 ? '' : 's'}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* How It Works */}
      <section className="section-block">
        <div className="container">
          <div className="section-head">
            <div>
              <h2 className="section-title">How JobConnect Works</h2>
              <p className="section-desc">Three streamlined steps from profile creation to offer letter</p>
            </div>
          </div>

          <div className="steps-grid">
            <div className="step-card">
              <div className="step-num">1</div>
              <h3 style={{ marginBottom: '0.4rem', color: 'var(--navy-900)' }}>Create Your Profile</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--slate-600)' }}>
                Build your structured candidate profile, showcase your technical stack, and upload your PDF resume.
              </p>
            </div>
            <div className="step-card">
              <div className="step-num">2</div>
              <h3 style={{ marginBottom: '0.4rem', color: 'var(--navy-900)' }}>Discover & Apply</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--slate-600)' }}>
                Filter jobs by role, work mode, experience level, and salary range, then apply with a tailored pitch.
              </p>
            </div>
            <div className="step-card">
              <div className="step-num">3</div>
              <h3 style={{ marginBottom: '0.4rem', color: 'var(--navy-900)' }}>Interview & Get Hired</h3>
              <p style={{ fontSize: '0.9rem', color: 'var(--slate-600)' }}>
                Receive instant status updates and online/offline interview invitations directly on your dashboard.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="section-block">
        <div className="container">
          <div className="cta-banner">
            <div>
              <h2 style={{ fontSize: '1.6rem', marginBottom: '0.4rem' }}>Ready to Accelerate Your Career or Hiring?</h2>
              <p style={{ color: 'var(--slate-300)', maxWidth: 560 }}>
                Join JobConnect today as a Job Seeker to land your dream role or as a Recruiter to hire vetted engineers.
              </p>
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', flexWrap: 'wrap' }}>
              <Link to="/register" className="btn btn-primary">
                Get Started Free
              </Link>
              <Link to="/jobs" className="btn btn-outline">
                Explore Jobs
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
