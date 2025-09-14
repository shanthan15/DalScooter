import React, { useState } from 'react';
import { ArrowLeft, Key, Lightbulb } from 'lucide-react';

const Step3 = ({ sessionId, challenge, hint, onComplete, onBack, error, setError, currentStep }) => {
  const [caesarAnswer, setCaesarAnswer] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!caesarAnswer.trim()) {
      setError('Please provide your answer to complete the challenge');
      return;
    }
    
    setIsSubmitting(true);
    setError(null);
    
    try {
      await onComplete(sessionId, caesarAnswer.trim().toUpperCase());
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
        <h1 className="auth-title">Final Challenge</h1>
        <p className="auth-subtitle">Solve the Caesar cipher to complete your login</p>
        
        {/* Progress indicator */}
        <div className="auth-progress" data-step={currentStep}>
          <div className="auth-progress-connector"></div>
          <div className={`auth-progress-step ${currentStep > 1 ? 'completed' : 'pending'}`}>
            ✓
          </div>
          <div className={`auth-progress-step ${currentStep > 2 ? 'completed' : 'pending'}`}>
            ✓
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

      {/* Caesar Challenge Form */}
      <form onSubmit={handleSubmit} className="auth-form">
        <div className="auth-form-group">
          <label className="auth-label">
            <Key size={16} style={{ display: 'inline', marginRight: '0.5rem' }} />
            Caesar Cipher Challenge
          </label>
          <div className="auth-challenge">
            {challenge}
          </div>
        </div>

        <div className="auth-form-group">
          <label className="auth-label">
            <Lightbulb size={16} style={{ display: 'inline', marginRight: '0.5rem' }} />
            Hint
          </label>
          <div className="auth-hint">
            {hint}
          </div>
        </div>

        <div className="auth-form-group">
          <label htmlFor="caesarAnswer" className="auth-label">
            Your Solution
          </label>
          <input
            type="text"
            id="caesarAnswer"
            value={caesarAnswer}
            onChange={(e) => setCaesarAnswer(e.target.value.toUpperCase())}
            required
            className="auth-input"
            placeholder="Enter your decoded answer"
            autoComplete="off"
            style={{ fontFamily: 'monospace', letterSpacing: '0.1em' }}
          />
          <p style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.5rem' }}>
            💡 Tip: Answer will be automatically converted to uppercase
          </p>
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
                Completing Login...
              </>
            ) : (
              <>
                <Key size={20} />
                Complete Login
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};

export default Step3;