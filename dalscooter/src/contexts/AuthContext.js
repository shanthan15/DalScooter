// React imports for managing global state and side effects
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

// Authentication services and utilities
import { getCurrentUser, getSession, logout, setCustomSession, authenticate } from '../services/auth';
import api from '../services/api';

import { AUTH_STEPS, USER_TYPES } from '../utils/constants';

// Third-party library for displaying toast notifications
import { toast } from 'react-toastify';

// Create the authentication context to share state across components
const AuthContext = createContext();

// AuthProvider component: Wraps the app to provide authentication state and methods
export const AuthProvider = ({ children }) => {
  // Centralized state for authentication details
  const [authState, setAuthState] = useState({
    isAuthenticated: false,    // Indicates if the user is logged in
    isLoading: true,          // Tracks initial authentication check status
    user: null,               // Stores user profile information
    sessionId: null,          // Holds the current session ID for multi-step login
    currentStep: AUTH_STEPS.STEP1, // Current step in the login process
    error: null               // Stores any error messages for display
  });

  // Temporary storage for credentials during multi-step auth
  const [tempCredentials, setTempCredentials] = useState({
    email: null,
    password: null
  });

  // Retrieves user data from the session token
  const getUserData = useCallback(async () => {
    try {
      const user = getCurrentUser();
      if (!user) return null;

      const session = await getSession();
      if (!session) return null;
      
      const payload = session.getIdToken().decodePayload();
      return {
        email: payload.email,
        userId: payload['custom:user_id'],
        userType: payload['custom:user_type'] || USER_TYPES.CUSTOMER,
        name: payload.name
      };
    } catch (error) {
      console.error('Error retrieving user data:', error);
      
      // Fallback: try to get user data from localStorage if Cognito fails
      try {
        const userData = localStorage.getItem('dalscooter_user_data');
        if (userData) {
          const parsedData = JSON.parse(userData);
          return {
            email: parsedData.email,
            userId: parsedData.userId,
            userType: parsedData.userType || USER_TYPES.CUSTOMER,
            name: parsedData.fullName || parsedData.name
          };
        }
      } catch (fallbackError) {
        console.error('Error retrieving fallback user data:', fallbackError);
      }
      
      return null;
    }
  }, []);

  // Checks for an existing session on component mount
  const checkAuth = useCallback(async () => {
    try {
      const user = getCurrentUser();
      if (!user) {
        setAuthState(prev => ({
          ...prev,
          isAuthenticated: false,
          isLoading: false,
          user: null
        }));
        return;
      }

      const session = await getSession();
      const userData = await getUserData();

      if (userData) {
        setAuthState(prev => ({
          ...prev,
          isAuthenticated: true,
          isLoading: false,
          user: userData,
          sessionId: session ? session.getIdToken().getJwtToken() : localStorage.getItem('dalscooter_session'),
          currentStep: AUTH_STEPS.COMPLETE
        }));
      } else {
        setAuthState(prev => ({
          ...prev,
          isAuthenticated: false,
          isLoading: false,
          user: null
        }));
      }
    } catch (error) {
      console.error('Error checking authentication:', error);
      setAuthState(prev => ({
        ...prev,
        isAuthenticated: false,
        isLoading: false,
        user: null,
        error: error.message
      }));
    }
  }, [getUserData]);

  // Handles Step 1: Email and password authentication
  const handleLoginStep1 = async (email, password) => {
    try {
      const response = await api.post('/auth', {
        action: 'login_step1',
        email,
        password
      });

      // Store credentials temporarily for later Cognito authentication
      setTempCredentials({
        email,
        password
      });

      setAuthState(prev => ({
        ...prev,
        sessionId: response.sessionId,
        currentStep: AUTH_STEPS.STEP2,
        error: null
      }));

      return response;
    } catch (error) {
      toast.error(error.message || 'An error occurred during Step 1');
      setAuthState(prev => ({
        ...prev,
        error: error.message
      }));
      throw error;
    }
  };

  // Handles Step 2: Security question verification
  const handleLoginStep2 = async (sessionId, securityAnswer) => {
    try {
      const response = await api.post('/auth', {
        action: 'login_step2',
        sessionId,
        securityAnswer
      });

      setAuthState(prev => ({
        ...prev,
        currentStep: AUTH_STEPS.STEP3,
        error: null
      }));

      return response;
    } catch (error) {
      toast.error(error.message || 'An error occurred during Step 2');
      setAuthState(prev => ({
        ...prev,
        error: error.message
      }));
      throw error;
    }
  };

  // Handles Step 3: Caesar cipher challenge verification
  const handleLoginStep3 = async (sessionId, caesarAnswer) => {
    try {
      const response = await api.post('/auth', {
        action: 'login_step3',
        sessionId,
        caesarAnswer
      });

      if (response.fullyAuthenticated) {
        try {
          // First, authenticate with Cognito using stored credentials
          if (tempCredentials.email && tempCredentials.password) {
            console.log('Authenticating with Cognito after successful 3-step auth...');
            const cognitoSession = await authenticate(tempCredentials.email, tempCredentials.password);
            console.log('Cognito authentication successful:', cognitoSession);
            
            if (cognitoSession && cognitoSession.getIdToken) {
              console.log('JWT Token:', cognitoSession.getIdToken().getJwtToken());
            }

            // Clear temporary credentials for security
            setTempCredentials({ email: null, password: null });
          }
        } catch (cognitoError) {
          console.warn('Cognito authentication failed, using custom session:', cognitoError);
        }

        // Set the custom session with the response data
        setCustomSession({
          email: response.email,
          fullName: response.fullName,
          userId: response.userId,
          userType: response.userType,
          sessionId: response.sessionId
        }, response.sessionId);

        // Get user data after setting the session
        const userData = await getUserData();

        setAuthState({
          isAuthenticated: true,
          isLoading: false,
          user: userData || {
            email: response.email,
            userId: response.userId,
            userType: response.userType,
            name: response.fullName
          },
          sessionId: response.sessionId,
          currentStep: AUTH_STEPS.COMPLETE,
          error: null
        });
      }

      return response;
    } catch (error) {
      toast.error(error.message || 'An error occurred during Step 3');
      setAuthState(prev => ({
        ...prev,
        error: error.message
      }));
      throw error;
    }
  };

  // Handles user registration
  const handleRegister = async (userData) => {
    try {
      const response = await api.post('/register', userData);
      return response;
    } catch (error) {
      toast.error(error.message || 'An error occurred during registration');
      setAuthState(prev => ({
        ...prev,
        error: error.message
      }));
      throw error;
    }
  };

  // Handles user logout by clearing the session
  const handleLogout = () => {
    logout();
    
    // Clear temporary credentials
    setTempCredentials({
      email: null,
      password: null
    });
    
    setAuthState({
      isAuthenticated: false,
      isLoading: false,
      user: null,
      sessionId: null,
      currentStep: AUTH_STEPS.STEP1,
      error: null
    });
  };

  // Effect to check authentication status on mount
  useEffect(() => {
    checkAuth();
  }, [checkAuth]);

  return (
    <AuthContext.Provider
      value={{
        ...authState,
        handleLoginStep1,
        handleLoginStep2,
        handleLoginStep3,
        handleRegister,
        handleLogout,
        checkAuth
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// Custom hook for accessing the auth context
export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};