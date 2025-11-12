import axios from 'axios';

// Create an axios instance with base configuration
const apiClient = axios.create({
  baseURL: '/api/v1', // Using proxy in vite.config.ts
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add request interceptor to include auth tokens if available
apiClient.interceptors.request.use(
  (config) => {
    // In a real app, you might add auth tokens here
    // const token = localStorage.getItem('token');
    // if (token) {
    //   config.headers.Authorization = `Bearer ${token}`;
    // }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // Handle global error responses here
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);

export default apiClient;