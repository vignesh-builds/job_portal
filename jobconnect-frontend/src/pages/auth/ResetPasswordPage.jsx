
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { KeyRound } from 'lucide-react';
import { authService } from '../../services/authService';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage } from '../../services/api';
import PasswordInput from '../../components/common/PasswordInput';
import './AuthPages.css';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();

  const [token, setToken] = useState(searchParams.get('token') || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const toast = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (submitting) return;

    setSubmitting(true);

    try {
      const res = await authService.resetPassword({
        token: token.trim(),
        newPassword,
        confirmPassword,
      });

      toast.success(res.message);
      navigate('/login');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="auth-title">Reset Password</h1>

        <p className="auth-subtitle">
          Enter your reset token and choose a strong new password
        </p>

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Reset Token</label>

            <input
              required
              className="form-input"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="Enter reset token"
            />
          </div>

          <div className="form-group">
            <label className="form-label">New Password</label>

            <PasswordInput
              required
              className="form-input"
              placeholder="Enter new password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Confirm Password</label>

            <PasswordInput
              required
              className="form-input"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%' }}
            disabled={submitting}
          >
            <KeyRound size={16} />
            {submitting ? 'Updating...' : 'Reset Password'}
          </button>
        </form>

        <p className="auth-footer-text">
          <Link to="/login">Return to Login</Link>
        </p>
      </div>
    </div>
  );
}
