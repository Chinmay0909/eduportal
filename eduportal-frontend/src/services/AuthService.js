// frontend/src/services/authService.js - Frontend Auth Service
import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3001/api',
  timeout: 10000,
  withCredentials: true, // Important for cookies
  headers: {
    'Content-Type': 'application/json',
  },
});

class AuthService {
  constructor() {
    this.currentUser = null;
    this.token = localStorage.getItem('accessToken');
    this.setupInterceptors();
  }

  // Setup axios interceptors for automatic token handling
  setupInterceptors() {
    // Request interceptor to add token to headers
    api.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('accessToken');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor to handle token refresh
    api.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;

        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            // Try to refresh token
            const response = await this.refreshToken();
            if (response.success) {
              // Retry original request with new token
              return api(originalRequest);
            }
          } catch (refreshError) {
            // Refresh failed, redirect to login
            this.logout();
            window.location.href = '/login';
          }
        }

        return Promise.reject(error);
      }
    );
  }

  // Register new user
  async register(userData) {
    try {
      const response = await api.post('/auth/register', userData);
      
      if (response.data.success) {
        const { user, accessToken } = response.data.data;
        
        // Store token and user data
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('user', JSON.stringify(user));
        this.currentUser = user;
        this.token = accessToken;
      }
      
      return response.data;
    } catch (error) {
      return this.handleError(error);
    }
  }

  // Login user
  async login(email, password) {
    try {
      const response = await api.post('/auth/login', { email, password });
      
      if (response.data.success) {
        const { user, accessToken } = response.data.data;
        
        // Store token and user data
        localStorage.setItem('accessToken', accessToken);
        localStorage.setItem('user', JSON.stringify(user));
        this.currentUser = user;
        this.token = accessToken;
      }
      
      return response.data;
    } catch (error) {
      return this.handleError(error);
    }
  }

  // Logout user
  async logout() {
    try {
      await api.post('/auth/logout');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      // Clear local storage regardless of API response
      localStorage.removeItem('accessToken');
      localStorage.removeItem('user');
      this.currentUser = null;
      this.token = null;
    }
  }

  // Logout from all devices
  async logoutAll() {
    try {
      await api.post('/auth/logout-all');
    } catch (error) {
      console.error('Logout all error:', error);
    } finally {
      // Clear local storage
      localStorage.removeItem('accessToken');
      localStorage.removeItem('user');
      this.currentUser = null;
      this.token = null;
    }
  }

  // Refresh access token
  async refreshToken() {
    try {
      const response = await api.post('/auth/refresh');
      
      if (response.data.success) {
        const { accessToken } = response.data.data;
        localStorage.setItem('accessToken', accessToken);
        this.token = accessToken;
      }
      
      return response.data;
    } catch (error) {
      throw error;
    }
  }

  // Forgot password
  async forgotPassword(email) {
    try {
      const response = await api.post('/auth/forgot-password', { email });
      return response.data;
    } catch (error) {
      return this.handleError(error);
    }
  }

  // Reset password
  async resetPassword(token, newPassword) {
    try {
      const response = await api.post('/auth/reset-password', {
        token,
        newPassword
      });
      return response.data;
    } catch (error) {
      return this.handleError(error);
    }
  }

  // Change password
  async changePassword(currentPassword, newPassword) {
    try {
      const response = await api.post('/auth/change-password', {
        currentPassword,
        newPassword
      });
      
      if (response.data.success) {
        // Password changed, need to login again
        await this.logout();
      }
      
      return response.data;
    } catch (error) {
      return this.handleError(error);
    }
  }

  // Get current user profile
  async getCurrentUser() {
    try {
      const response = await api.get('/auth/me');
      
      if (response.data.success) {
        const { user } = response.data.data;
        localStorage.setItem('user', JSON.stringify(user));
        this.currentUser = user;
      }
      
      return response.data;
    } catch (error) {
      return this.handleError(error);
    }
  }

  // Check if user is authenticated
  isAuthenticated() {
    const token = localStorage.getItem('accessToken');
    const user = localStorage.getItem('user');
    return !!(token && user);
  }

  // Get stored user data
  getUser() {
    if (this.currentUser) {
      return this.currentUser;
    }
    
    const userStr = localStorage.getItem('user');
    if (userStr) {
      try {
        this.currentUser = JSON.parse(userStr);
        return this.currentUser;
      } catch (error) {
        console.error('Error parsing user data:', error);
        localStorage.removeItem('user');
      }
    }
    
    return null;
  }

  // Get user role
  getUserRole() {
    const user = this.getUser();
    return user?.role || null;
  }

  // Check if user has specific role
  hasRole(role) {
    const userRole = this.getUserRole();
    return userRole === role;
  }

  // Check if user is admin
  isAdmin() {
    return this.hasRole('administrator');
  }

  // Check if user is teacher
  isTeacher() {
    return this.hasRole('teacher');
  }

  // Check if user is student
  isStudent() {
    return this.hasRole('student');
  }

  // Get user display name
  getUserDisplayName() {
    const user = this.getUser();
    if (!user) return '';
    
    if (user.firstName && user.lastName) {
      return `${user.firstName} ${user.lastName}`;
    }
    
    return user.email || 'User';
  }

  // Get user initials
  getUserInitials() {
    const user = this.getUser();
    if (!user) return 'U';
    
    if (user.firstName && user.lastName) {
      return `${user.firstName.charAt(0)}${user.lastName.charAt(0)}`.toUpperCase();
    }
    
    if (user.email) {
      return user.email.charAt(0).toUpperCase();
    }
    
    return 'U';
  }

  // Get dashboard path based on role
  getDashboardPath() {
    const role = this.getUserRole();
    
    switch (role) {
      case 'administrator':
        return '/admin/dashboard';
      case 'teacher':
        return '/teacher/dashboard';
      case 'student':
        return '/student/dashboard';
      default:
        return '/dashboard';
    }
  }

  // Handle API errors
  handleError(error) {
    if (error.response?.data) {
      return {
        success: false,
        message: error.response.data.message || 'An error occurred',
        code: error.response.data.code || 'UNKNOWN_ERROR',
        errors: error.response.data.errors || null
      };
    }
    
    if (error.code === 'NETWORK_ERROR' || error.message === 'Network Error') {
      return {
        success: false,
        message: 'Network error. Please check your connection.',
        code: 'NETWORK_ERROR'
      };
    }
    
    if (error.code === 'ECONNABORTED') {
      return {
        success: false,
        message: 'Request timeout. Please try again.',
        code: 'TIMEOUT_ERROR'
      };
    }
    
    return {
      success: false,
      message: error.message || 'An unexpected error occurred',
      code: 'UNKNOWN_ERROR'
    };
  }

  // Initialize auth state from localStorage
  initializeAuth() {
    const token = localStorage.getItem('accessToken');
    const userStr = localStorage.getItem('user');
    
    if (token && userStr) {
      try {
        this.currentUser = JSON.parse(userStr);
        this.token = token;
        return true;
      } catch (error) {
        console.error('Error initializing auth:', error);
        this.logout();
      }
    }
    
    return false;
  }

  // Clear all auth data
  clearAuth() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('user');
    this.currentUser = null;
    this.token = null;
  }
}

// Create and export singleton instance
export const authService = new AuthService();
export default authService;