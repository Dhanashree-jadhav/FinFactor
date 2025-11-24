import axios from 'axios';

// Configure axios instance with base URL and timeout
const apiClient = axios.create({
  baseURL: 'http://localhost:3000/api',
  timeout: 10000, // 10 seconds
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor for logging (optional)
apiClient.interceptors.request.use(
  (config) => {
    // You can add request logging here if needed
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => {
    // Return the response data directly
    return response.data;
  },
  (error) => {
    // Handle different error scenarios
    if (error.response) {
      // Server responded with error status
      const errorMessage = error.response.data?.error?.message || 'An error occurred';
      const customError = new Error(errorMessage);
      customError.status = error.response.status;
      customError.data = error.response.data;
      return Promise.reject(customError);
    } else if (error.request) {
      // Request was made but no response received
      const networkError = new Error('Unable to connect to server. Please check your connection.');
      networkError.status = 0;
      return Promise.reject(networkError);
    } else {
      // Something else happened
      return Promise.reject(error);
    }
  }
);

/**
 * Fetch today's Astronomy Picture of the Day
 * @returns {Promise<Object>} APOD data for today
 */
export const getTodayApod = async () => {
  return await apiClient.get('/apod/today');
};

/**
 * Fetch APOD data for a specific date
 * @param {string} date - Date in YYYY-MM-DD format
 * @returns {Promise<Object>} APOD data for the specified date
 */
export const getApodByDate = async (date) => {
  return await apiClient.get('/apod/date', {
    params: { date },
  });
};

/**
 * Fetch recent APOD entries (last 10 days)
 * @returns {Promise<Array>} Array of recent APOD data
 */
export const getRecentApods = async () => {
  return await apiClient.get('/apod/recent');
};

export default {
  getTodayApod,
  getApodByDate,
  getRecentApods,
};
