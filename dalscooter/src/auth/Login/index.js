import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import '../../styles/auth.css';

import Step1 from './step1';
import Step2 from './step2';
import Step3 from './step3';

const Login = () => {
  const [step, setStep] = useState(1);
  const [sessionId, setSessionId] = useState(null);
  const [securityQuestion, setSecurityQuestion] = useState('');
  const [caesarChallenge, setCaesarChallenge] = useState('');
  const [caesarHint, setCaesarHint] = useState('');
  const [error, setError] = useState(null);
  const navigate = useNavigate();
  const { 
    handleLoginStep1, 
    handleLoginStep2, 
    handleLoginStep3, 
    isAuthenticated
  } = useAuth();

  // Handle redirection after render
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
  }, [isAuthenticated, navigate]);

  const handleStep1Complete = async (email, password) => {
    try {
      const response = await handleLoginStep1(email, password);
      setSessionId(response.sessionId);
      setSecurityQuestion(response.securityQuestion);
      setStep(2);
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleStep2Complete = async (sessionId, securityAnswer) => {
    try {
      const response = await handleLoginStep2(sessionId, securityAnswer);
      setCaesarChallenge(response.caesarChallenge);
      setCaesarHint(response.hint);
      setStep(3);
      setError(null);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleStep3Complete = async (sessionId, caesarAnswer) => {
    try {
      await handleLoginStep3(sessionId, caesarAnswer);
    } catch (err) {
      setError(err.message);
    }
  };

  const handleBackStep2 = () => {
    setStep(1);
    setError(null);
  };

  const handleBackStep3 = () => {
    setStep(2);
    setError(null);
  };

  return (
    <div className="auth-container">
      {step === 1 && (
        <Step1 
          onNext={handleStep1Complete} 
          error={error}
          setError={setError}
          currentStep={step}
        />
      )}
      {step === 2 && (
        <Step2 
          sessionId={sessionId}
          securityQuestion={securityQuestion}
          onNext={handleStep2Complete}
          onBack={handleBackStep2}
          error={error}
          setError={setError}
          currentStep={step}
        />
      )}
      {step === 3 && (
        <Step3 
          sessionId={sessionId}
          challenge={caesarChallenge}
          hint={caesarHint}
          onComplete={handleStep3Complete}
          onBack={handleBackStep3}
          error={error}
          setError={setError}
          currentStep={step}
        />
      )}
    </div>
  );
};

export default Login;