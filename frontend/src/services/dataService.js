import api from './api';

const unwrap = (r) => r.data;

/* Applications */
export const getApplications = (params) => api.get('/applications', { params }).then(unwrap);
export const getApplication = (id) => api.get(`/applications/${id}`).then(unwrap);
export const createApplication = (payload) => api.post('/applications', payload).then(unwrap);
export const updateApplication = (id, payload) => api.put(`/applications/${id}`, payload).then(unwrap);
export const deleteApplication = (id) => api.delete(`/applications/${id}`).then(unwrap);

/* Opportunities */
export const getOpportunities = (params) => api.get('/opportunities', { params }).then(unwrap);
export const getOpportunity = (id) => api.get(`/opportunities/${id}`).then(unwrap);
export const analyzeOpportunityFitment = (id, formData) => api.post(`/opportunities/${id}/fitment`, formData).then(unwrap);
export const createOpportunity = (payload) => api.post('/opportunities', payload).then(unwrap);
export const updateOpportunity = (id, payload) => api.put(`/opportunities/${id}`, payload).then(unwrap);
export const deleteOpportunity = (id) => api.delete(`/opportunities/${id}`).then(unwrap);

/* Skills */
export const getSkills = (params) => api.get('/skills', { params }).then(unwrap);
export const createSkill = (payload) => api.post('/skills', payload).then(unwrap);
export const updateSkill = (id, payload) => api.put(`/skills/${id}`, payload).then(unwrap);
export const deleteSkill = (id) => api.delete(`/skills/${id}`).then(unwrap);

/* Interviews */
export const getInterviews = (params) => api.get('/interviews', { params }).then(unwrap);
export const createInterview = (payload) => api.post('/interviews', payload).then(unwrap);
export const updateInterview = (id, payload) => api.put(`/interviews/${id}`, payload).then(unwrap);
export const deleteInterview = (id) => api.delete(`/interviews/${id}`).then(unwrap);

/* Preparation */
export const getTasks = (params) => api.get('/preparation', { params }).then(unwrap);
export const createTask = (payload) => api.post('/preparation', payload).then(unwrap);
export const updateTask = (id, payload) => api.put(`/preparation/${id}`, payload).then(unwrap);
export const deleteTask = (id) => api.delete(`/preparation/${id}`).then(unwrap);

/* Profile */
export const getProfile = () => api.get('/profile').then(unwrap);
export const updateProfile = (payload) => api.put('/profile', payload).then(unwrap);

/* Analytics */
export const getDashboardAnalytics = () => api.get('/analytics/dashboard').then(unwrap);
export const getApplicationAnalytics = () => api.get('/analytics/applications').then(unwrap);
export const getProgressAnalytics = () => api.get('/analytics/progress').then(unwrap);

/* Admin */
export const getAdminDashboard = () => api.get('/admin/dashboard').then(unwrap);
export const getAdminStudents = (params) => api.get('/admin/students', { params }).then(unwrap);
export const getAdminApplications = (params) => api.get('/admin/applications', { params }).then(unwrap);
export const reviewAdminApplication = (id, payload) => api.put(`/admin/applications/${id}/review`, payload).then(unwrap);
export const deleteAdminStudent = (id) => api.delete(`/admin/students/${id}`).then(unwrap);
