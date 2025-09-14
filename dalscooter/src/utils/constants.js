// CONSTANT DEFINITIONS
// This file contains all the fixed values used throughout our DalScooter app
// Keeping them in one place makes the code easier to maintain and update

// Different types of users in our system
// Used to determine what features and pages each user can access
export const USER_TYPES = {
  GUEST: 'GUEST',           // Someone browsing without an account
  CUSTOMER: 'CUSTOMER',     // Regular users who book scooters
  FRANCHISE: 'FRANCHISE',   // Business operators who manage scooters
  ADMIN: 'ADMIN'           // System administrators with full access
};

// Steps in our multi-factor authentication login process
// We use multi-step login for enhanced security (email/password + security question + CAPTCHA)
export const AUTH_STEPS = {
  STEP1: 'step1',       // Email and password entry
  STEP2: 'step2',       // Security question verification
  STEP3: 'step3',       // CAPTCHA verification
  COMPLETE: 'complete'  // Successfully logged in
};

// Pre-defined security questions for account recovery and verification
// Users choose one of these during registration to add an extra layer of security
export const SECURITY_QUESTIONS = [
  "What was your first pet's name?",
  "What is your mother's maiden name?",
  "What was the name of your first school?",
  "What city were you born in?",
  "What was your childhood nickname?"
];

// API endpoint paths for different operations
// Centralizing these makes it easy to update URLs if our backend changes
export const API_ENDPOINTS = {
  REGISTER: '/register',    // User registration endpoint
  AUTH: '/auth'            // Authentication and login endpoint
};