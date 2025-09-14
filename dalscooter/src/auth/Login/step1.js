import React, { useState } from 'react';
import { Mail, Lock, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const Step1 = ({ onNext, error, setError, currentStep }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!email || !password) {
      setError('Please fill in all fields');
      return;
    }
    
    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError('Please enter a valid email address');
      return;
    }
    
    setIsSubmitting(true);
    setError(null);
    
    try {
      await onNext(email, password);
    } catch (err) {
      // Error is handled by parent component
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-card">
      {/* Header with progress indicator */}
      <div className="auth-header">
        <h1 className="auth-title">Welcome Back</h1>
        <p className="auth-subtitle">Sign in to your DALScooter account</p>
        
        {/* Progress indicator */}
        <div className="auth-progress" data-step={currentStep}>
          <div className="auth-progress-connector"></div>
          <div className={`auth-progress-step ${currentStep >= 1 ? 'active' : 'pending'}`}>
            1
          </div>
          <div className={`auth-progress-step ${currentStep >= 2 ? 'active' : 'pending'}`}>
            2
          </div>
          <div className={`auth-progress-step ${currentStep >= 3 ? 'active' : 'pending'}`}>
            3
          </div>
        </div>
      </div>

      {/* Error alert */}
      {/* {error && (
        <div className="auth-alert auth-alert-error">
          <span>⚠️</span>
          {error}
        </div>
      )} */}

      {/* Login form */}
      <form onSubmit={handleSubmit} className="auth-form">
        <div className="auth-form-group">
          <label htmlFor="email" className="auth-label">
            <Mail size={16} style={{ display: 'inline', marginRight: '0.5rem' }} />
            Email Address
          </label>
          <input
            type="email"
            id="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="auth-input"
            placeholder="Enter your email"
            autoComplete="email"
          />
        </div>

        <div className="auth-form-group">
          <label htmlFor="password" className="auth-label">
            <Lock size={16} style={{ display: 'inline', marginRight: '0.5rem' }} />
            Password
          </label>
          <input
            type="password"
            id="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="auth-input"
            placeholder="Enter your password"
            autoComplete="current-password"
          />
        </div>

        <button 
          type="submit" 
          className="auth-button auth-button-primary"
          disabled={isSubmitting}
        >
          {isSubmitting ? (
            <>
              <div className="auth-button-spinner"></div>
              Verifying...
            </>
          ) : (
            <>
              Continue to Security Question
              <ArrowRight size={20} />
            </>
          )}
        </button>
      </form>

      {/* Registration link */}
      <div className="auth-divider">
        <span>New to DALScooter?</span>
      </div>
      
      <div className="auth-text-center">
        <p className="auth-text-sm">
          <Link to="/register" className="auth-link">
            Create your account here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Step1;
