
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Building2, UserCheck, UserPlus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../services/api';
import { ROLES } from '../../utils/constants';
import PasswordInput from '../../components/common/PasswordInput';
import './AuthPages.css';

export default function RegisterPage() {
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
    role: ROLES.JOB_SEEKER,
    companyName: '',
    industry: '',
    companyLocation: '',
    companyWebsite: '',
    companySize: '11-50',
    companyDescription: '',
  });

  const [submitting, setSubmitting] = useState(false);

  const { register, getDashboardPath } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.password !== form.confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    setSubmitting(true);

    try {
      const user = await register(form);

      toast.success('Account created successfully!');
      navigate(getDashboardPath(user.role), { replace: true });
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Registration failed'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div
        className="auth-card"
        style={{ maxWidth: form.role === ROLES.RECRUITER ? 560 : 480 }}
      >
        <h1 className="auth-title">Create Your Account</h1>
        <p className="auth-subtitle">
          Choose your account role to get started
        </p>

        <div className="role-selector">
          <button
            type="button"
            className={`role-option ${
              form.role === ROLES.JOB_SEEKER ? 'selected' : ''
            }`}
            onClick={() => handleChange('role', ROLES.JOB_SEEKER)}
          >
            <UserCheck size={22} />
            <span>Job Seeker</span>
          </button>

          <button
            type="button"
            className={`role-option ${
              form.role === ROLES.RECRUITER ? 'selected' : ''
            }`}
            onClick={() => handleChange('role', ROLES.RECRUITER)}
          >
            <Building2 size={22} />
            <span>Recruiter</span>
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name *</label>

            <input
              required
              className="form-input"
              placeholder="e.g. Vignesh Sankar"
              value={form.fullName}
              onChange={(e) => handleChange('fullName', e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Email Address *</label>

            <input
              type="email"
              required
              className="form-input"
              placeholder="you@example.com"
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
            />
          </div>

          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Password *</label>

              <PasswordInput
                required
                className="form-input"
                placeholder="Min 8 chars, A-Z, a-z, 0-9"
                value={form.password}
                onChange={(e) => handleChange('password', e.target.value)}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Confirm Password *</label>

              <PasswordInput
                required
                className="form-input"
                placeholder="Re-enter password"
                value={form.confirmPassword}
                onChange={(e) =>
                  handleChange('confirmPassword', e.target.value)
                }
              />
            </div>
          </div>

          {form.role === ROLES.RECRUITER && (
            <>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Company Name *</label>

                  <input
                    required
                    className="form-input"
                    placeholder="e.g. Acme Tech Solutions"
                    value={form.companyName}
                    onChange={(e) =>
                      handleChange('companyName', e.target.value)
                    }
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Industry</label>

                  <input
                    className="form-input"
                    placeholder="e.g. Software / FinTech"
                    value={form.industry}
                    onChange={(e) => handleChange('industry', e.target.value)}
                  />
                </div>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Company Location</label>

                  <input
                    className="form-input"
                    placeholder="e.g. Chennai, India"
                    value={form.companyLocation}
                    onChange={(e) =>
                      handleChange('companyLocation', e.target.value)
                    }
                  />
                </div>

                <div className="form-group">
                  <label className="form-label">Company Size</label>

                  <select
                    className="form-select"
                    value={form.companySize}
                    onChange={(e) =>
                      handleChange('companySize', e.target.value)
                    }
                  >
                    <option value="1-10">1-10 employees</option>
                    <option value="11-50">11-50 employees</option>
                    <option value="51-200">51-200 employees</option>
                    <option value="201-500">201-500 employees</option>
                    <option value="500+">500+ employees</option>
                  </select>
                </div>
              </div>
            </>
          )}

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%' }}
            disabled={submitting}
          >
            <UserPlus size={17} />
            {submitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="auth-footer-text">
          Already have an account? <Link to="/login">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
