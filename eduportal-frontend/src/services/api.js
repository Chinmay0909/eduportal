import axios from 'axios';
import toast from 'react-hot-toast';

// Create axios instance
const api = axios.create({
  baseURL: '/api',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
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
        const refreshToken = localStorage.getItem('refreshToken');
        if (refreshToken) {
          const response = await axios.post('/api/auth/refresh', {
            refreshToken,
          });

          if (response.data.success) {
            const { accessToken } = response.data.data;
            localStorage.setItem('accessToken', accessToken);
            originalRequest.headers.Authorization = `Bearer ${accessToken}`;
            return api(originalRequest);
          }
        }
      } catch (refreshError) {
        console.error('Token refresh failed:', refreshError);
        // Clear tokens and redirect to login
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    // Handle other errors
    if (error.response?.data?.message) {
      toast.error(error.response.data.message);
    } else if (error.code === 'NETWORK_ERROR') {
      toast.error('Network error. Please check your connection.');
    } else {
      toast.error('An unexpected error occurred.');
    }

    return Promise.reject(error);
  }
);

// Create multipart/form-data instance for file uploads
const apiFormData = axios.create({
  baseURL: '/api',
  timeout: 120000, // 2 minutes for file uploads
  headers: {
    'Content-Type': 'multipart/form-data',
  },
});

// Add auth interceptor to form data instance
apiFormData.interceptors.request.use(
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

// Add response interceptor to form data instance
apiFormData.interceptors.response.use(
  (response) => response,
  async (error) => {
    // Same error handling as main api instance
    if (error.response?.data?.message) {
      toast.error(error.response.data.message);
    } else if (error.code === 'NETWORK_ERROR') {
      toast.error('Network error. Please check your connection.');
    } else {
      toast.error('An unexpected error occurred.');
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  adminLogin: (credentials) => api.post('/auth/admin/login', credentials),
  registerStudent: (data) => api.post('/auth/register/student', data),
  registerTeacher: (data) => api.post('/auth/register/teacher', data),
  logout: (data) => api.post('/auth/logout', data),
  refreshToken: (data) => api.post('/auth/refresh', data),
  getProfile: () => api.get('/auth/profile'),
};

// Admin API
export const adminAPI = {
  // Students
  createStudent: (data) => api.post('/admin/students', data),
  getStudents: (params) => api.get('/admin/students', { params }),
  deleteStudent: (id) => api.delete(`/admin/students/${id}`),
  deleteStudentPermanently: (id) => api.delete(`/admin/students/${id}/permanent`), // NEW METHOD
  // Teachers
  createTeacher: (data) => api.post('/admin/teachers', data),
  getTeachers: (params) => api.get('/admin/teachers', { params }),
  deleteTeacher: (id) => api.delete(`/admin/teachers/${id}`),
  deleteTeacherPermanently: (id) => api.delete(`/admin/teachers/${id}/permanent`), // NEW METHOD

  // Teacher Verification
  getPendingTeachers: () => api.get('/admin/teachers/pending'),
  getVerifiedTeachers: () => api.get('/admin/teachers/verified'),
  verifyTeacher: (id, data) => api.patch(`/admin/teachers/${id}/verify`, data),

  // Dashboard
  getDashboardStats: () => api.get('/admin/dashboard/stats'),
};

// Student API
export const studentAPI = {
  // Projects
  submitProject: (formData) => apiFormData.post('/student/projects', formData),
  getProjects: () => api.get('/student/projects'),
  
  // Internships
  submitInternship: (formData) => apiFormData.post('/student/internships', formData),
  getInternships: () => api.get('/student/internships'),
  
  // Teachers list
  getTeachers: () => api.get('/student/teachers'),
  
  // Dashboard
  getDashboardSummary: () => api.get('/student/dashboard/summary'),
};

// Teacher API
export const teacherAPI = {
  // Projects
  getProjects: (params) => api.get('/teacher/projects', { params }),
  updateProjectStatus: (id, data) => api.patch(`/teacher/projects/${id}/status`, data),
  downloadProject: (id) => api.get(`/teacher/download/project/${id}`),

  // Internships
  getInternships: (params) => api.get('/teacher/internships', { params }),
  updateInternshipStatus: (id, data) => api.patch(`/teacher/internships/${id}/status`, data),
  downloadCertificate: (id) => api.get(`/teacher/download/certificate/${id}`),

  // Student Verification
  getPendingStudents: () => api.get('/teacher/students/pending'),
  getVerifiedStudents: () => api.get('/teacher/students/verified'),
  verifyStudent: (id, data) => api.patch(`/teacher/students/${id}/verify`, data),

  // Repository
  getRepositoryProjects: () => api.get('/teacher/repository/projects'),
  getRepositoryInternships: () => api.get('/teacher/repository/internships'),

  // Dashboard
  getDashboardSummary: () => api.get('/teacher/dashboard/summary'),
};

// Helper functions
export const downloadFile = (url, filename) => {
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const formatDateTime = (dateString) => {
  if (!dateString) return 'N/A';
  return new Date(dateString).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export default api;