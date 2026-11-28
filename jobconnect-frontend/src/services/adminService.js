import api from './api';

export const adminService = {
  getDashboard: () => api.get('/admin/dashboard').then((res) => res.data),
  getUsers: (params) => api.get('/admin/users', { params }).then((res) => res.data),
  updateUserStatus: (id, active) =>
    api.put(`/admin/users/${id}/status`, null, { params: { active } }).then((res) => res.data),
  getJobs: (params) => api.get('/admin/jobs', { params }).then((res) => res.data),
  approveJob: (id) => api.put(`/admin/jobs/${id}/approve`).then((res) => res.data),
  rejectJob: (id) => api.put(`/admin/jobs/${id}/reject`).then((res) => res.data),
  deleteJob: (id) => api.delete(`/admin/jobs/${id}`).then((res) => res.data),
};
