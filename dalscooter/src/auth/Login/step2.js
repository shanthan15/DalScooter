import React, { useState } from 'react';
import { ArrowLeft, ArrowRight, HelpCircle } from 'lucide-react';

const Step2 = ({ sessionId, securityQuestion, onNext, onBack, error, setError, currentStep }) => {
  const [securityAnswer, setSecurityAnswer] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!securityAnswer.trim()) {
      setError('Please provide an answer to the security question');
      return;
    }
    
    setIsSubmitting(true);
    setError(null);
    
    try {
      await onNext(sessionId, securityAnswer.trim());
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
        <h1 className="auth-title">Security Verification</h1>
        <p className="auth-subtitle">Answer your security question to continue</p>
        
        {/* Progress indicator */}
        <div className="auth-progress" data-step={currentStep}>
          <div className="auth-progress-connector"></div>
          <div className={`auth-progress-step ${currentStep > 1 ? 'completed' : 'pending'}`}>
            ✓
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

      {/* Security Question Form */}
      <form onSubmit={handleSubmit} className="auth-form">
        <div className="auth-form-group">
          <label className="auth-label">
            <HelpCircle size={16} style={{ display: 'inline', marginRight: '0.5rem' }} />
            Security Question
          </label>
          <div className="auth-security-question">
            {securityQuestion}
          </div>
        </div>

        <div className="auth-form-group">
          <label htmlFor="securityAnswer" className="auth-label">
            Your Answer
          </label>
          <input
            type="text"
            id="securityAnswer"
            value={securityAnswer}
            onChange={(e) => setSecurityAnswer(e.target.value)}
            required
            className="auth-input"
            placeholder="Enter your answer"
            autoComplete="off"
          />
        </div>

        <div className="auth-button-group">
          <button
            type="button"
            onClick={onBack}
            className="auth-button auth-button-secondary"
            disabled={isSubmitting}
          >
            <ArrowLeft size={20} />
            Back
          </button>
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
                Continue to Challenge
                <ArrowRight size={20} />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Step2;