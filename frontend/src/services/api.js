import axios from 'axios';
import { auth } from './firebase.js';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'https://feedai-production.up.railway.app';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

api.interceptors.request.use(async (config) => {
  try {
    const user = auth.currentUser;
    if (user) {
      const token = await user.getIdToken();
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch {
    /* ignore */
  }
  return config;
});

export const tasksApi = {
  list: () => api.get('/api/tasks').then((r) => r.data),
  random: (category, excludeIds = []) => {
    const params = excludeIds.length ? `?exclude=${excludeIds.join(',')}` : '';
    return api.get(`/api/tasks/random/${encodeURIComponent(category)}${params}`).then((r) => r.data);
  },
  get: (id) => api.get(`/api/tasks/${id}`).then((r) => r.data),
};

export const feedbackApi = {
  request: (payload) => api.post('/api/feedback', payload).then((r) => r.data),
};

export const submissionsApi = {
  create: (payload) => api.post('/api/submissions', payload).then((r) => r.data),
  list: (userId) => api.get(`/api/submissions/${userId}`).then((r) => r.data),
};

export const verifyApi = {
  check: (taskId, studentOutput) =>
    api.post('/api/verify', { task_id: taskId, student_output: studentOutput }).then((r) => r.data),
};

export const adminApi = {
  listTasks: () => api.get('/api/admin/tasks').then((r) => r.data),
  createTask: (payload) => api.post('/api/admin/tasks', payload).then((r) => r.data),
  updateTask: (id, payload) => api.put(`/api/admin/tasks/${id}`, payload).then((r) => r.data),
  deleteTask: (id) => api.delete(`/api/admin/tasks/${id}`).then((r) => r.data),
  listUsers: () => api.get('/api/admin/users').then((r) => r.data),
  userSubmissions: (uid) => api.get(`/api/admin/users/${uid}/submissions`).then((r) => r.data),
  userFeedback: (uid) => api.get(`/api/admin/users/${uid}/feedback`).then((r) => r.data),
  deleteUser: (uid) => api.delete(`/api/admin/users/${uid}`).then((r) => r.data),
  updateUserRole: (uid, role) => api.put(`/api/admin/users/${uid}/role`, { role }).then((r) => r.data),
};

export const authApi = {
  register: (payload) => api.post('/api/auth/register', payload).then((r) => r.data),
};

export const categoriesApi = {
  list: () => api.get('/api/categories').then((r) => r.data),
  create: (name) => api.post('/api/categories', { name }).then((r) => r.data),
  remove: (name) => api.delete(`/api/categories/${encodeURIComponent(name)}`).then((r) => r.data),
};

export default api;
