import axios from 'axios';

// Create axios instance
const api = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json'
  }
});

// Add request interceptor to include auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Add response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log('API Response:', {
      url: response.config.url,
      method: response.config.method,
      status: response.status,
      data: response.data
    });
    return response;
  },
  (error) => {
    console.error('API Error:', {
      url: error.config?.url,
      method: error.config?.method,
      status: error.response?.status,
      data: error.response?.data,
      message: error.message
    });
    
    // Handle unauthorized errors
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    
    return Promise.reject(error);
  }
);

// Auth API calls
export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
  getMe: () => api.get('/auth/me'),
  updateProfile: (profileData) => api.put('/auth/profile', profileData),
  changePassword: (passwordData) => api.put('/auth/password', passwordData)
};

// Admin API calls
export const adminAPI = {
  registerFirstAdmin: (adminData) => api.post('/admin/register-first-admin', adminData),
  checkAdminExists: () => api.get('/admin/check-admin'),
  getDashboard: () => api.get('/admin/dashboard'),
  getUsers: (params) => api.get('/admin/users', { params }),
  updateUserStatus: (id, statusData) => api.put(`/admin/users/${id}/status`, statusData),
  deleteUser: (id) => api.delete(`/admin/users/${id}`),
  getStudents: (params) => api.get('/admin/students', { params }),
  getCompanies: (params) => api.get('/admin/companies', { params }),
  verifyCompany: (id, verified) => api.put(`/admin/companies/${id}/verify`, { verified }),
  getJobs: (params) => api.get('/admin/jobs', { params }),
  getApplications: (params) => api.get('/admin/applications', { params }),
  downloadResume: (studentId) => api.get(`/admin/resume/${studentId}`)
};

// Student API calls
export const studentAPI = {
  getDashboard: () => api.get('/student/dashboard'),
  getProfile: () => api.get('/student/profile'),
  updateProfile: (profileData) => api.put('/student/profile', profileData),
  getJobs: (params) => api.get('/student/jobs', { params }),
  applyJob: (applicationData) => api.post('/student/apply', applicationData),
  uploadResume: (formData) => api.post('/student/upload-resume', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  }),
  getApplications: (params) => api.get('/student/applications', { params }),
  getResults: () => api.get('/student/results'),
  getPractice: (params) => api.get('/student/practice', { params }),
  completePractice: (practiceId, data) => {
      console.log('API: Sending completePractice request');
      console.log('Practice ID:', practiceId);
      console.log('Data being sent:', data);
      return api.post(`/student/practice/${practiceId}/complete`, data);
    }
};

// Company API calls
export const companyAPI = {
  getDashboard: () => api.get('/company/dashboard'),
  getProfile: () => api.get('/company/profile'),
  updateProfile: (profileData) => api.post('/company/profile', profileData),
  createJob: (jobData) => api.post('/company/jobs', jobData),
  getJobs: (params) => api.get('/company/jobs', { params }),
  updateJob: (id, jobData) => api.put(`/company/jobs/${id}`, jobData),
  deleteJob: (id) => api.delete(`/company/jobs/${id}`),
  getApplicants: (jobId, params) => api.get(`/company/jobs/${jobId}/applicants`, { params }),
  updateApplicationStatus: (id, statusData) => api.put(`/company/applications/${id}/status`, statusData),
  getAllApplications: (params) => api.get('/company/applications', { params }),
  getCompanyById: (id) => api.get(`/public/companies/${id}`),
  getAllCompanies: () => api.get('/companies'),
  downloadResume: (studentId) => api.get(`/company/resume/${studentId}`)
};

// Notification API calls
export const notificationAPI = {
  createNotification: (notificationData) => api.post('/notifications', notificationData),
  getNotifications: (params) => api.get('/notifications', { params }),
  getNotificationById: (id) => api.get(`/notifications/${id}`),
  updateNotification: (id, notificationData) => api.put(`/notifications/${id}`, notificationData),
  deleteNotification: (id) => api.delete(`/notifications/${id}`),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  getUnreadCount: () => api.get('/notifications/unread/count'),
  getAllNotifications: (params) => api.get('/notifications/all', { params })
};

// Placement Result API calls
export const placementResultAPI = {
  createPlacementResult: (resultData) => api.post('/placement-results', resultData),
  getPlacementResults: (params) => api.get('/placement-results', { params }),
  getPlacementResultById: (id) => api.get(`/placement-results/${id}`),
  updatePlacementResult: (id, resultData) => api.put(`/placement-results/${id}`, resultData),
  deletePlacementResult: (id) => api.delete(`/placement-results/${id}`),
  getStudentResults: (studentId, params) => api.get(`/placement-results/student/${studentId}`, { params }),
  getJobResults: (jobId, params) => api.get(`/placement-results/job/${jobId}`, { params }),
  makeResultPublic: (id) => api.put(`/placement-results/${id}/make-public`),
  getPlacementStatistics: (params) => api.get('/placement-results/statistics', { params })
};

// Coordinator API calls
export const coordinatorAPI = {
  getDashboard: () => api.get('/coordinator/dashboard'),
  getStudents: (params) => api.get('/coordinator/students', { params }),
  approveStudent: (id, approved) => api.put(`/coordinator/students/${id}/approve`, { approved }),
  getStudentDetails: (id) => api.get(`/coordinator/students/${id}`),
  updateStudentStatus: (id, statusData) => api.put(`/coordinator/students/${id}/status`, statusData),
  getApplications: (params) => api.get('/coordinator/applications', { params }),
  getStatistics: () => api.get('/coordinator/statistics'),
  addApplicationNote: (id, note) => api.post(`/coordinator/applications/${id}/notes`, { note }),
  // Company management
  getAllCompanies: () => api.get('/coordinator/companies'),
  createCompany: (companyData) => api.post('/coordinator/companies', companyData),
  updateCompany: (id, companyData) => api.put(`/coordinator/companies/${id}`, companyData),
  deleteCompany: (id) => api.delete(`/coordinator/companies/${id}`),
  verifyCompany: (id) => api.put(`/coordinator/companies/${id}/verify`),
  // Job management
  getAllJobs: (params) => api.get('/coordinator/jobs', { params }),
  createJob: (jobData) => api.post('/coordinator/jobs', jobData),
  updateJob: (id, jobData) => api.put(`/coordinator/jobs/${id}`, jobData),
  deleteJob: (id) => api.delete(`/coordinator/jobs/${id}`)
};

// Practice API calls
export const practiceAPI = {
  getAllPractice: (params) => api.get('/practice', { params }),
  getPracticeById: (id) => api.get(`/practice/${id}`),
  createPractice: (practiceData) => api.post('/practice', practiceData),
  updatePractice: (id, practiceData) => api.put(`/practice/${id}`, practiceData),
  deletePractice: (id) => api.delete(`/practice/${id}`),
  getCategories: () => api.get('/practice/categories'),
  getTypes: () => api.get('/practice/types'),
  searchPractice: (params) => api.get('/practice/search', { params })
};

export default api;
