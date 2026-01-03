import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function SignupPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    // Validate form
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    
    if (password.length < 8) {
      setError('Password must be at least 8 characters long');
      return;
    }
    
    if (!termsAccepted) {
      setError('You must agree to the Terms of Service and Privacy Policy');
      return;
    }
    
    setLoading(true);
    
    try {
      const result = await signup(email, password, name);
      if (result.success) {
        navigate('/', { replace: true });
      } else {
        setError('Failed to create account. Please try again.');
      }
    } catch (err) {
      setError('An error occurred during signup. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-card">
      <div className="logo">
        <div className="logo-icon">R</div>
        <div className="logo-text">Roya Studio</div>
      </div>
      <h1 className="card-title">Create Account</h1>
      <p className="card-subtitle">Join the future of AI-powered creation</p>
      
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
          <label className="input-label" htmlFor="name">Full Name</label>
          <input
            type="text"
            id="name"
            className="input-field"
            placeholder="Alex Johnson"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            required
          />
        </div>
        <div className="input-group">
          <label className="input-label" htmlFor="email">Email Address</label>
          <input
            type="email"
            id="email"
            className="input-field"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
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
            autoComplete="new-password"
            required
          />
        </div>
        <div className="input-group">
          <label className="input-label" htmlFor="confirm">Confirm Password</label>
          <input
            type="password"
            id="confirm"
            className="input-field"
            placeholder="••••••••"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            autoComplete="new-password"
            required
          />
        </div>
        <div className="terms-row">
          <input 
            type="checkbox" 
            id="terms" 
            checked={termsAccepted}
            onChange={(e) => setTermsAccepted(e.target.checked)}
            required
          />
          <label htmlFor="terms" className="terms-text">
            I agree to the <a href="#" style={{ color: 'var(--primary-purple)' }}>Terms of Service</a> and <a href="#" style={{ color: 'var(--primary-purple)' }}>Privacy Policy</a>.
          </label>
        </div>
        <button 
          type="submit" 
          className="btn-primary"
          disabled={loading}
        >
          {loading ? 'Creating account...' : 'Create Account'}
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
        onClick={() => navigate('/login')}
      >
        <i className="fa-solid fa-arrow-left" style={{ marginRight: '8px' }}></i>
        Already have an account? Log in
      </button>
    </div>
  );
}