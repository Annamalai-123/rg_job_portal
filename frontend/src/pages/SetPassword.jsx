import React, { useState } from 'react';
import { Link, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getDashboardRoute, setDesignerPassword } from '../services/authService';
import './Login.css';

const MIN_PASSWORD_LENGTH = 8;

const SetPassword = () => {
  const { isAuthenticated, user } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  if (isAuthenticated) {
    return <Navigate to={getDashboardRoute(user?.role)} replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setSuccessMessage('');

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password || !confirmPassword) {
      setErrorMessage('Please fill in email, password, and confirm password.');
      return;
    }

    if (password.length < MIN_PASSWORD_LENGTH) {
      setErrorMessage(
        `Password must be at least ${MIN_PASSWORD_LENGTH} characters long.`
      );
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    setIsLoading(true);
    try {
      await setDesignerPassword({
        email: trimmedEmail,
        password,
      });
      setSuccessMessage(
        'Your designer account is now active. You can sign in with your email and new password.'
      );
      setPassword('');
      setConfirmPassword('');
    } catch (error) {
      const serverMessage =
        error.response?.data?.message ||
        error.message ||
        'Unable to set password. Please try again.';
      setErrorMessage(serverMessage);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-header">
          <span className="login-badge">Designer Onboarding</span>
          <h1 className="login-title">Activate your account</h1>
          <p className="login-subtitle">
            Set a password for your invited designer email
          </p>
        </div>

        {errorMessage && (
          <div className="alert-error" role="alert">
            <span>{errorMessage}</span>
          </div>
        )}

        {successMessage && (
          <div className="alert-success" role="status">
            <p>{successMessage}</p>
            <Link to="/login" className="login-link">
              Proceed to Sign In &rarr;
            </Link>
          </div>
        )}

        <form className="login-form" onSubmit={handleSubmit} noValidate>
          <div className="form-group">
            <label className="form-label" htmlFor="set-password-email">
              Invited Email Address
            </label>
            <input
              id="set-password-email"
              type="email"
              className="form-input"
              placeholder="designer@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
              autoComplete="email"
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="new-password">
              New Password (min 8 characters)
            </label>
            <div className="password-input-wrapper">
              <input
                id="new-password"
                type={showPassword ? 'text' : 'password'}
                className="form-input"
                placeholder="At least 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isLoading}
                autoComplete="new-password"
                required
              />
              <button
                type="button"
                className="password-toggle-btn"
                onClick={() => setShowPassword((prev) => !prev)}
                disabled={isLoading}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? 'Hide' : 'Show'}
              </button>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="confirm-password">
              Confirm Password
            </label>
            <input
              id="confirm-password"
              type={showPassword ? 'text' : 'password'}
              className="form-input"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={isLoading}
              autoComplete="new-password"
              required
            />
          </div>

          <button
            type="submit"
            className="login-submit-btn"
            disabled={isLoading}
          >
            {isLoading ? 'Activating...' : 'Set Password & Activate'}
          </button>
        </form>

        <div className="login-link-row">
          Already activated?{' '}
          <Link to="/login" className="login-link">
            Back to Sign In
          </Link>
        </div>

        <div className="login-footer">
          <p>Protected internal workspace &bull; Authorized personnel only</p>
        </div>
      </div>
    </div>
  );
};

export default SetPassword;

