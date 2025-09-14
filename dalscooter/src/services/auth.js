import { CognitoUserPool, CognitoUser, AuthenticationDetails } from 'amazon-cognito-identity-js';

const poolData = {
  UserPoolId: process.env.REACT_APP_COGNITO_USER_POOL_ID,
  ClientId: process.env.REACT_APP_COGNITO_CLIENT_ID
};

const userPool = new CognitoUserPool(poolData);

// Storage keys for custom session management
const SESSION_STORAGE_KEY = 'dalscooter_session';
const USER_DATA_KEY = 'dalscooter_user_data';

export const getCurrentUser = () => {
  // First try to get from Cognito
  const cognitoUser = userPool.getCurrentUser();
  if (cognitoUser) {
    return cognitoUser;
  }

  // If no Cognito user, check if we have custom session data
  const customSession = localStorage.getItem(SESSION_STORAGE_KEY);
  const userData = localStorage.getItem(USER_DATA_KEY);
  
  if (customSession && userData) {
    const parsedUserData = JSON.parse(userData);
    window.customSessionLogged = true;
    // Create a CognitoUser object from stored data
    const cognitoUser = new CognitoUser({
      Username: parsedUserData.email,
      Pool: userPool
    });
    return cognitoUser;
  }

  return null;
};

export const getSession = async () => {
  const user = getCurrentUser();
  
  if (!user) {
    return null;
  }

  return new Promise((resolve, reject) => {
    user.getSession((err, session) => {
      if (err) {
        // If Cognito session fails, try to create a mock session from stored data
        const customSession = localStorage.getItem(SESSION_STORAGE_KEY);
        const userData = localStorage.getItem(USER_DATA_KEY);
        
        if (customSession && userData) {
          const parsedUserData = JSON.parse(userData);
          
          // Create a mock session object with the necessary methods
          const mockSession = {
            getIdToken: () => ({
              getJwtToken: () => customSession,
              decodePayload: () => ({
                email: parsedUserData.email,
                'custom:user_id': parsedUserData.userId,
                'custom:user_type': parsedUserData.userType || 'customer',
                name: parsedUserData.fullName || parsedUserData.name
              })
            }),
            isValid: () => true
          };
          
          resolve(mockSession);
        } else {
          reject(err);
        }
        return;
      }
      resolve(session);
    });
  });
};

export const authenticate = (email, password) => {
  return new Promise((resolve, reject) => {
    const authenticationDetails = new AuthenticationDetails({
      Username: email,
      Password: password
    });

    const cognitoUser = new CognitoUser({
      Username: email,
      Pool: userPool
    });

    cognitoUser.authenticateUser(authenticationDetails, {
      onSuccess: (result) => {
        resolve(result);
      },
      onFailure: (err) => {
        reject(err);
      }
    });
  });
};

// Set custom session after successful 3-step authentication
export const setCustomSession = (userData, sessionToken) => {
  try {
    localStorage.setItem(SESSION_STORAGE_KEY, sessionToken);
    localStorage.setItem(USER_DATA_KEY, JSON.stringify(userData));
    
    // Try to establish a proper Cognito session as well
    authenticateWithCognito(userData.email, userData.sessionId)
      .then(() => {})
      .catch(() => {});
  } catch (error) {
    // Optionally handle error silently
  }
};

// Helper function to establish Cognito session after custom auth
const authenticateWithCognito = async (email, sessionToken) => {
  return new Promise((resolve, reject) => {
    const cognitoUser = new CognitoUser({
      Username: email,
      Pool: userPool
    });

    // Try to refresh the session or establish it
    cognitoUser.getSession((err, session) => {
      if (err) {
        // If no existing session, we'll rely on custom session
        reject(err);
        return;
      }
      resolve(session);
    });
  });
};

export const logout = () => {
  // Clear Cognito session
  const user = getCurrentUser();
  if (user) {
    user.signOut();
  }
  
  // Clear custom session data
  localStorage.removeItem(SESSION_STORAGE_KEY);
  localStorage.removeItem(USER_DATA_KEY);
  
  // Reset logging flag
  window.customSessionLogged = false;
  
  // ...existing code...
};

// Check if user has valid session (either Cognito or custom)
export const hasValidSession = async () => {
  try {
    const session = await getSession();
    return session && session.isValid && session.isValid();
  } catch (error) {
    return false;
  }
};

// Get user data from session
export const getUserDataFromSession = () => {
  const userData = localStorage.getItem(USER_DATA_KEY);
  return userData ? JSON.parse(userData) : null;
};