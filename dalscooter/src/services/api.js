// HTTP client library for making API requests to our backend
import axios from 'axios';
import { getSession } from './auth';

// Create a configured axios instance for our DalScooter API
// This sets up the base URL and default headers for all requests
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:3001', // API endpoint from environment variables
  headers: {
    'Content-Type': 'application/json'     // Tell server we're sending JSON data
  }
});

// REQUEST INTERCEPTOR - runs before every API request is sent
// This is where we can add authentication tokens, logging, etc.
api.interceptors.request.use(
  async (config) => {

    try {
      const session = await getSession();
      
      if (session) {
        const idToken = session.getIdToken();
        const jwtToken = idToken.getJwtToken();
        
        // Decode JWT token to get claims
        const payload = idToken.decodePayload();
        console.log('JWT Payload:', {
          user_id: payload['custom:user_id'],
          user_type: payload['custom:user_type'],
          email: payload.email,
          exp: new Date(payload.exp * 1000).toISOString()
        });
        
        // Add Authorization header
        config.headers.Authorization = `Bearer ${jwtToken}`;
        
        // Add user_id and user_type from token claims
        if (payload['custom:user_id']) {
          config.headers['user_id'] = payload['custom:user_id'];
        }
        if (payload['custom:user_type']) {
          config.headers['user_type'] = payload['custom:user_type'];
        }
        
      } else {
        console.log('⚠️ No session found - proceeding without auth headers');
      }
    } catch (error) {
      console.error('❌ Error getting session for auth:', error);
      // Don't reject the request, just proceed without auth headers
    }

    console.log('Final Request Headers:', {
      ...config.headers,
      Authorization: config.headers.Authorization ? 'Bearer [token]' : 'None'
    });

    return config;
  },
  (error) => {
    console.error('❌ Request Interceptor Error:', error);
    return Promise.reject(error);
  }
);

// RESPONSE INTERCEPTOR - runs after every API response is received
// This handles errors consistently across the entire app
api.interceptors.response.use(
  (response) => {
    
    // Success! Just return the data part (not the whole axios response object)
    return response.data;
  },
  (error) => {
    console.error('Full Error Object:', error);
    
    // Enhanced error handling with more specific messages
    if (error.response) {
      // Server responded with an error status (4xx, 5xx)
      const status = error.response.status;
      const errorData = error.response.data;
      
      console.error('Server Error Response:', {
        status,
        statusText: error.response.statusText,
        url: error.response.config?.url,
        method: error.response.config?.method?.toUpperCase(),
        headers: error.response.headers,
        data: errorData,
        requestHeaders: error.response.config?.headers
      });
      
      let errorMessage = 'An unexpected error occurred';
      
      switch (status) {
        case 400:
          errorMessage = errorData?.error || 'Bad request. Please check your input.';
          break;
        case 401:
          errorMessage = 'Authentication required. Please log in again.';
          break;
        case 403:
          errorMessage = errorData?.error || 'Access denied. You do not have permission for this action.';
          break;
        case 404:
          errorMessage = errorData?.error || 'Resource not found.';
          break;
        case 429:
          errorMessage = 'Too many requests. Please try again later.';
          break;
        case 500:
          errorMessage = errorData?.error || 'Server error. Please try again later.';
          break;
        default:
          errorMessage = errorData?.error || `Request failed with status ${status}`;
      }
      
      return Promise.reject(new Error(errorMessage));
    } else if (error.request) {
      // Request was sent but no response received (network issues)
      console.error('Network Error Details:', {
        message: error.message,
        code: error.code,
        request: error.request,
        config: {
          method: error.config?.method,
          url: error.config?.url,
          baseURL: error.config?.baseURL,
          headers: error.config?.headers
        }
      });
      return Promise.reject(new Error('Network error. Please check your connection and try again.'));
    } else {
      // Something went wrong setting up the request (programming error)
      console.error('Request Setup Error:', {
        message: error.message,
        stack: error.stack,
        config: error.config
      });
      return Promise.reject(new Error('Request configuration error'));
    }
  }
);

// API METHODS with enhanced logging
const vehicleAPI = {
  // GET all vehicles (for franchise users)
  getAllVehicles: async () => {
    try {
      const response = await api.get('/vehicles');
      return response;
    } catch (error) {
      throw error;
    }
  },

  // POST create new vehicle
  createVehicle: async (vehicleData) => {
    try {
      const response = await api.post('/vehicles', vehicleData);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // PATCH update vehicle
  updateVehicle: async (vehicleId, updates) => {
    try {
      const response = await api.patch('/vehicles', {
        vehicle_id: vehicleId,
        updates: updates
      });
      return response;
    } catch (error) {
      throw error;
    }
  },

  // DELETE vehicle
  deleteVehicle: async (vehicleId) => {
    try {
      const response = await api.delete(`/vehicles/${vehicleId}`);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // GET available vehicles (for customers)
  getAvailableVehicles: async () => {
    try {
      const response = await api.get('/vehicles/available');
      return response;
    } catch (error) {
      throw error;
    }
  }
};

const bookingAPI = {
  // GET user's bookings
  getBookings: async () => {
    try {
      const response = await api.get('/bookings');
      return response;
    } catch (error) {
      throw error;
    }
  },

  // POST create new booking - Fixed endpoint
  createBooking: async (bookingData) => {
    try {
      const response = await api.post('/book', bookingData); // Changed from '/bookings' to '/book'
      return response;
    } catch (error) {
      throw error;
    }
  },

  // POST end booking
  endBooking: async (bookingId) => {
    try {
      const response = await api.post('/bookings/end', { booking_id: bookingId });
      return response;
    } catch (error) {
      throw error;
    }
  }
};

const feedbackAPI = {
  // POST submit feedback (for customers)
  submitFeedback: async (feedbackData) => {
    try {
      const response = await api.post('/feedback', feedbackData);
      return response;
    } catch (error) {
      throw error;
    }
  },

  // GET all feedbacks (for franchise users)
  getAllFeedbacks: async () => {
    try {
      const response = await api.get('/feedback');
      return response;
    } catch (error) {
      throw error;
    }
  },

  // GET feedbacks with filters (for franchise users)
  getFeedbacksWithFilters: async (filters = {}) => {
    try {
      const params = new URLSearchParams();
      if (filters.rating) params.append('rating', filters.rating);
      if (filters.sentiment) params.append('sentiment', filters.sentiment);
      if (filters.dateFrom) params.append('dateFrom', filters.dateFrom);
      if (filters.dateTo) params.append('dateTo', filters.dateTo);
      if (filters.bookingId) params.append('bookingId', filters.bookingId);
      if (filters.limit) params.append('limit', filters.limit);
      
      const response = await api.get(`/feedback?${params.toString()}`);
      return response;
    } catch (error) {
      throw error;
    }
  },
  
  // Test CORS for feedback endpoint
  testFeedbackCORS: async () => {
    try {
      // Test OPTIONS request manually for feedback endpoint
      const response = await axios({
        method: 'OPTIONS',
        url: `${process.env.REACT_APP_API_URL}/feedback`,
        headers: {
          'Origin': window.location.origin,
          'Access-Control-Request-Method': 'GET',
          'Access-Control-Request-Headers': 'user_id,user_type,authorization,content-type'
        }
      });
      return { cors: true, response };
    } catch (error) {
      return { cors: false, error: error.message };
    }
  }
};

// Utility function to test API connectivity
const testAPI = {
  // Test if API is reachable
  healthCheck: async () => {
    try {
      const response = await api.get('/health');
      return response;
    } catch (error) {
      throw error;
    }
  },

  // Test authentication
  testAuth: async () => {
    try {
      const response = await api.get('/vehicles'); // This requires auth
      return { authenticated: true, response };
    } catch (error) {
      return { authenticated: false, error: error.message };
    }
  },

  // Debug CORS issues
  testCORS: async () => {
    try {
      // Test OPTIONS request manually
      const response = await axios({
        method: 'OPTIONS',
        url: `${process.env.REACT_APP_API_URL}/vehicles`,
        headers: {
          'Origin': window.location.origin,
          'Access-Control-Request-Method': 'GET',
          'Access-Control-Request-Headers': 'user_id,user_type,authorization,content-type'
        }
      });
      return { cors: true, response };
    } catch (error) {
      return { cors: false, error: error.message };
    }
  }
};

// Concern API - For submitting customer concerns and support tickets
const concernAPI = {
  // Submit a concern
  submitConcern: async (concernData) => {
    try {
      const response = await api.post('/concerns', concernData);
      return response;
    } catch (error) {
      throw error;
    }
  }
};

// Export the APIs
export { vehicleAPI, bookingAPI, feedbackAPI, concernAPI, testAPI };
export default api;