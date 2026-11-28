import { Link } from 'react-router-dom';
import { CheckCircle2, Shield, Sparkles, Users } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="container" style={{ padding: '3rem 1.25rem' }}>
      <div style={{ maxWidth: 820, margin: '0 auto' }}>
        <h1 style={{ fontSize: '2.1rem', color: 'var(--navy-900)', marginBottom: '0.85rem' }}>
          About JobConnect
        </h1>
        <p style={{ fontSize: '1.05rem', color: 'var(--slate-600)', marginBottom: '2rem' }}>
          JobConnect is an enterprise-grade full-stack recruitment platform built to streamline hiring workflows
          between ambitious professionals, verified recruiters, and platform administrators.
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.1rem', marginBottom: '2.5rem' }}>
          <div className="card">
            <Users size={24} color="var(--blue-600)" style={{ marginBottom: '0.6rem' }} />
            <h3 style={{ marginBottom: '0.35rem' }}>Role-Tailored Portals</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--slate-600)' }}>
              Dedicated workspaces for Job Seekers, Recruiters, and Platform Admins with fine-grained JWT authorization.
            </p>
          </div>
          <div className="card">
            <Shield size={24} color="var(--blue-600)" style={{ marginBottom: '0.6rem' }} />
            <h3 style={{ marginBottom: '0.35rem' }}>Verified Job Moderation</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--slate-600)' }}>
              Every job posting undergoes administrative review to ensure authentic opportunities and transparent salary ranges.
            </p>
          </div>
          <div className="card">
            <Sparkles size={24} color="var(--blue-600)" style={{ marginBottom: '0.6rem' }} />
            <h3 style={{ marginBottom: '0.35rem' }}>Real-Time Interview Pipeline</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--slate-600)' }}>
              End-to-end application tracking from submission and shortlisting to online/offline interview scheduling.
            </p>
          </div>
        </div>

        <div className="card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h3 style={{ marginBottom: '0.25rem' }}>Start using JobConnect today</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--slate-600)' }}>
              Create your free account in under 60 seconds.
            </p>
          </div>
          <div style={{ display: 'flex', gap: '0.75rem' }}>
            <Link to="/register" className="btn btn-primary">
              <CheckCircle2 size={16} /> Register Now
            </Link>
            <Link to="/jobs" className="btn btn-outline">
              Browse Jobs
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
