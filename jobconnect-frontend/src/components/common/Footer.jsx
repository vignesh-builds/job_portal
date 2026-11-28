import { Link } from 'react-router-dom';
import { Briefcase } from 'lucide-react';
import './Footer.css';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="footer-brand">
              <span className="brand-icon">
                <Briefcase size={18} />
              </span>
              <span>JobConnect</span>
            </div>
            <p className="footer-desc">
              Connecting ambitious talent with verified engineering and enterprise teams across the globe.
            </p>
          </div>

          <div>
            <h4 className="footer-heading">For Job Seekers</h4>
            <ul className="footer-list">
              <li><Link to="/jobs">Browse Jobs</Link></li>
              <li><Link to="/companies">Explore Companies</Link></li>
              <li><Link to="/register">Create Seeker Account</Link></li>
              <li><Link to="/job-seeker/dashboard">Career Dashboard</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="footer-heading">For Employers</h4>
            <ul className="footer-list">
              <li><Link to="/register">Recruiter Sign Up</Link></li>
              <li><Link to="/recruiter/jobs/create">Post a Job</Link></li>
              <li><Link to="/recruiter/dashboard">Hiring Pipeline</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="footer-heading">Platform</h4>
            <ul className="footer-list">
              <li><Link to="/about">About JobConnect</Link></li>
              <li><Link to="/login">Sign In</Link></li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} JobConnect Platform. All rights reserved.</span>
          <span>Built with Java 21, Spring Boot & React</span>
        </div>
      </div>
    </footer>
  );
}
