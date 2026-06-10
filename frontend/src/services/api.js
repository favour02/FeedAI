import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
});

export const tasksApi = {
  list: () => api.get('/api/tasks').then((r) => r.data),
  random: (category) => api.get(`/api/tasks/random/${encodeURIComponent(category)}`).then((r) => r.data),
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
};

export const authApi = {
  register: (payload) => api.post('/api/auth/register', payload).then((r) => r.data),
};

export default api;
