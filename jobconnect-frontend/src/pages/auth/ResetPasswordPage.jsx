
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

  // Token is automatically extracted from the email link.
  // It is never displayed in the UI.
  const token = searchParams.get('token') || '';

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const toast = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!token) {
      toast.error('Invalid or missing reset token. Please request a new link.');
      return;
    }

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

      toast.success(res.message || 'Password reset successful');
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
          Enter your new password to secure your account
        </p>

        {!token ? (
          <div className="form-group">
            <p className="form-label">
              Invalid or missing reset link. Please request a new password
              reset link.
            </p>

            <Link to="/forgot-password" className="btn btn-primary">
              Request New Reset Link
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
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
        )}

        <p className="auth-footer-text">
          <Link to="/login">Return to Login</Link>
        </p>
      </div>
    </div>
  );
}
