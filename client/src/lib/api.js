import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Only redirect on explicit protected route access, not initial auth check
      // The AuthContext handles initial auth state
      if (window.location.pathname !== '/login' && window.location.pathname !== '/register') {
        // Check if this is a direct API call that should trigger redirect
        // We don't redirect here - let ProtectedRoute handle it
      }
    }
    return Promise.reject(error);
  }
);

export const authApi = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me')
};

export const profileApi = {
  uploadResume: (file) => {
    const formData = new FormData();
    formData.append('resume', file);
    return api.post('/profile/resume/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
  },
  getProfile: () => api.get('/profile'),
  updateProfile: (data) => api.put('/profile', data),
  deleteProfile: () => api.delete('/profile')
};

export const startupApi = {
  search: (params) => api.get('/startups', { params }),
  getById: (id) => api.get(`/startups/${id}`),
  getFounder: (id) => api.get(`/startups/founder/${id}`)
};

export const matchingApi = {
  getRecommendations: (params) => api.get('/startups/recommendations', { params })
};

export const emailApi = {
  generate: (data) => api.post('/emails/generate', data),
  saveDraft: (data) => api.post('/emails/drafts', data),
  getDrafts: () => api.get('/emails/drafts'),
  getDraft: (id) => api.get(`/emails/drafts/${id}`),
  updateDraft: (id, data) => api.put(`/emails/drafts/${id}`, data),
  deleteDraft: (id) => api.delete(`/emails/drafts/${id}`),
  sendTest: (id) => api.post(`/emails/drafts/${id}/send-test`)
};

export const outreachApi = {
  getAll: (params) => api.get('/outreach', { params }),
  create: (data) => api.post('/outreach', data),
  update: (id, data) => api.put(`/outreach/${id}`, data),
  delete: (id) => api.delete(`/outreach/${id}`)
};

export const dashboardApi = {
  getStats: () => api.get('/dashboard/stats')
};

export default api;