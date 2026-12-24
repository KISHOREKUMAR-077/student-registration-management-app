import { useState } from 'react';
import { ArrowLeft, Eye, EyeOff, FileCheck2, GraduationCap, Lock, LogIn, ShieldCheck } from 'lucide-react';
import { loginUser } from '../services/authApi';
import { Alert, Button, Input } from '../components/common';
import './LoginPage.css';

/**
 * Premium two-column Vibrant Modern Campus login page for Admins and Students.
 * No public self-registration is exposed.
 */
export function LoginPage({ onLoginSuccess, onBackToOverview }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError(null);

    const trimmedEmail = email.trim();
    if (!trimmedEmail || !password) {
      setError('Please enter both your email address and password.');
      return;
    }

    setIsSubmitting(true);
    try {
      const payload = await loginUser({ email: trimmedEmail, password });
      onLoginSuccess?.(payload.user);
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-page__shell">
        <section className="login-page__visual" aria-label="EduManage campus overview">
          <div className="login-page__decor-circle login-page__decor-circle--top" aria-hidden="true" />
          <div className="login-page__decor-circle login-page__decor-circle--bottom" aria-hidden="true" />

          <div className="login-page__brand">
            <div className="login-page__logo" aria-hidden="true">
              <GraduationCap size={24} />
            </div>
            <div>
              <p className="login-page__brand-name">EduManage</p>
              <p className="login-page__brand-tag">Campus Academic Suite</p>
            </div>
          </div>

          <div className="login-page__hero">
            <span className="login-page__pill">Vibrant Modern Campus</span>
            <h1 className="login-page__headline">
              Smart student records & secure document vault.
            </h1>
            <p className="login-page__tagline">
              Unified workspace for academic administrators and students with role-protected
              access and instant document previews.
            </p>
          </div>

          <div className="login-page__features">
            <div className="login-page__feature">
              <div className="login-page__feature-icon" aria-hidden="true">
                <ShieldCheck size={18} />
              </div>
              <div>
                <p className="login-page__feature-title">Role-Based Access Control</p>
                <p className="login-page__feature-desc">
                  Separate portals for administrators and individual students.
                </p>
              </div>
            </div>

            <div className="login-page__feature">
              <div className="login-page__feature-icon" aria-hidden="true">
                <FileCheck2 size={18} />
              </div>
              <div>
                <p className="login-page__feature-title">Protected Document Storage</p>
                <p className="login-page__feature-desc">
                  Authenticated PDF & image previews stored safely in Cloud MySQL.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="login-page__form-wrap" aria-label="Sign in form">
          <div className="login-card">
            {onBackToOverview && (
              <button
                type="button"
                className="login-card__back"
                onClick={onBackToOverview}
              >
                <ArrowLeft size={15} />
                <span>Back to Dashboard</span>
              </button>
            )}

            <div className="login-card__head">
              <div className="login-card__lock" aria-hidden="true">
                <Lock size={20} />
              </div>
              <h2 className="login-card__title">Welcome back</h2>
              <p className="login-card__subtitle">
                Sign in with your administrator or student account credentials.
              </p>
            </div>

            <form className="login-card__form" onSubmit={handleSubmit} noValidate>
              {error && (
                <Alert
                  variant="error"
                  title="Sign in failed"
                  message={error}
                  onClose={() => setError(null)}
                />
              )}

              <Input
                id="login-page-email"
                name="email"
                label="Email Address"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@edumanage.edu"
                autoComplete="email"
                required
              />

              <div className="login-password-field">
                <Input
                  id="login-page-password"
                  name="password"
                  label="Password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  autoComplete="current-password"
                  required
                />
                <button
                  type="button"
                  className="login-password-toggle"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
                </button>
              </div>

              <Button
                type="submit"
                variant="primary"
                className="login-card__submit"
                disabled={isSubmitting}
              >
                <LogIn size={16} />
                <span>{isSubmitting ? 'Signing in...' : 'Sign In'}</span>
              </Button>
            </form>

            <p className="login-card__note">
              Student accounts are provisioned by your campus administrator.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
