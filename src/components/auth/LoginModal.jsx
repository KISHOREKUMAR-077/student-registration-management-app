import { useState } from 'react';
import { Eye, EyeOff, Lock, LogIn } from 'lucide-react';
import { loginUser } from '../../services/authApi';
import { Alert, Button, Card, Input, Modal } from '../common';
import './LoginModal.css';

function LoginForm({ onSuccess, onCancel, showCancel = false }) {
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
      onSuccess?.(payload.user);
    } catch (err) {
      setError(err.message || 'Invalid credentials.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <form className="auth-form" onSubmit={handleSubmit} noValidate>
      {error && (
        <Alert
          variant="error"
          title="Authentication failed"
          message={error}
          onClose={() => setError(null)}
        />
      )}

      <Input
        name="email"
        label="Email Address"
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="name@edumanage.edu"
        autoComplete="email"
        required
      />

      <div className="auth-password-wrap">
        <Input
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
          className="auth-password-toggle"
          onClick={() => setShowPassword((prev) => !prev)}
          aria-label={showPassword ? 'Hide password' : 'Show password'}
        >
          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      </div>

      <div className="auth-form__actions">
        {showCancel && (
          <Button
            type="button"
            variant="secondary"
            onClick={onCancel}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
        )}
        <Button type="submit" variant="primary" disabled={isSubmitting}>
          <LogIn size={16} />
          <span>{isSubmitting ? 'Signing in...' : 'Sign In'}</span>
        </Button>
      </div>
    </form>
  );
}

export function LoginModal({ isOpen, onClose, onLoginSuccess }) {
  return (
    <Modal isOpen={isOpen} title="Sign In to EduManage" onClose={onClose}>
      <div className="auth-modal-intro">
        <div className="auth-modal-intro__icon" aria-hidden="true">
          <Lock size={18} />
        </div>
        <p>
          Sign in with your administrator or student credentials to access your
          authorized dashboard and documents.
        </p>
      </div>
      <LoginForm
        showCancel
        onCancel={onClose}
        onSuccess={(user) => {
          onLoginSuccess?.(user);
          onClose?.();
        }}
      />
    </Modal>
  );
}

export function AuthGateCard({
  title = 'Authentication Required',
  subtitle = 'Sign in with an authorized account to manage and view student documents.',
  onLoginSuccess,
}) {
  return (
    <div className="auth-gate">
      <Card title={title} subtitle={subtitle}>
        <div className="auth-modal-intro">
          <div className="auth-modal-intro__icon" aria-hidden="true">
            <Lock size={18} />
          </div>
          <p>
            All document uploads, previews, and downloads use role-based authorization and
            authenticated database streaming.
          </p>
        </div>
        <LoginForm onSuccess={onLoginSuccess} />
      </Card>
    </div>
  );
}
