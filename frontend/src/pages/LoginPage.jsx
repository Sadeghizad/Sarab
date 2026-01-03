import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useLocation } from 'react-router-dom';
import { useModal } from '../context/ModalContext';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { login } = useAuth();
  const { openModal } = useModal();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/';

  // Auto-fill saved credentials if "Remember me" was checked
  useEffect(() => {
    const savedEmail = localStorage.getItem('roya_remembered_email');
    if (savedEmail) {
      setEmail(savedEmail);
      setRememberMe(true);
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    
    try {
      const result = await login(email, password);
      if (result.success) {
        // Save email if "Remember me" is checked
        if (rememberMe) {
          localStorage.setItem('roya_remembered_email', email);
        } else {
          localStorage.removeItem('roya_remembered_email');
        }
        
        navigate(from, { replace: true });
      } else {
        setError('Invalid credentials. Please try again.');
      }
    } catch (err) {
      setError('Failed to log in. Please check your internet connection.');
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    openModal('plans'); // In a real app, this would open a password reset modal
  };

  return (
    <div className="auth-card">
      <div className="logo">
        <div className="logo-icon">R</div>
        <div className="logo-text">Roya Studio</div>
      </div>
      <h1 className="card-title">Welcome Back</h1>
      <p className="card-subtitle">Sign in to continue your creative journey</p>
      
      {error && (
        <div style={{ 
          background: 'rgba(220, 38, 38, 0.1)', 
          border: '1px solid #dc2626', 
          color: '#fca5a5',
          padding: '12px',
          borderRadius: '8px',
          marginBottom: '20px'
        }}>
          {error}
        </div>
      )}
      
      <form onSubmit={handleSubmit}>
        <div className="input-group">
          <label className="input-label" htmlFor="email">Email or Username</label>
          <input
            type="text"
            id="email"
            className="input-field"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="username"
            required
          />
        </div>
        <div className="input-group">
          <label className="input-label" htmlFor="password">Password</label>
          <input
            type="password"
            id="password"
            className="input-field"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
        </div>
        <div className="options-row">
          <label className="remember-me">
            <input 
              type="checkbox" 
              id="remember" 
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
            />
            <span>Remember me</span>
          </label>
          <button 
            type="button" 
            className="forgot-link"
            onClick={handleForgotPassword}
            style={{ background: 'none', border: 'none', padding: 0, cursor: 'pointer' }}
          >
            Forgot password?
          </button>
        </div>
        <button 
          type="submit" 
          className="btn-primary"
          disabled={loading}
        >
          {loading ? 'Logging in...' : 'Log In'}
        </button>
      </form>
      
      <div className="divider">
        <span>or</span>
      </div>
      
      <button 
        type="button"
        className="btn-secondary"
        style={{ 
          width: '100%', 
          padding: '12px', 
          background: 'none',
          border: '1px solid var(--border-color)',
          color: 'var(--text-main)',
          borderRadius: '12px',
          cursor: 'pointer'
        }}
        onClick={() => navigate('/signup')}
      >
        <i className="fa-solid fa-user-plus" style={{ marginRight: '8px' }}></i>
        Create New Account
      </button>
      
      <a href="/signup" className="signup-link" style={{ display: 'none' }}>
        Don't have an account? <span>Sign up</span>
      </a>
    </div>
  );
}