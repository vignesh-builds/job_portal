import api from './api';

export const jobService = {
  searchJobs: (params) => api.get('/jobs', { params }).then((res) => res.data),
  getJobById: (id) => api.get(`/jobs/${id}`).then((res) => res.data),
  getFeaturedJobs: () => api.get('/public/jobs/featured').then((res) => res.data),
  getLatestJobs: () => api.get('/public/jobs/latest').then((res) => res.data),
  getCompanies: (params) => api.get('/public/companies', { params }).then((res) => res.data),
  getPlatformStats: () => api.get('/public/stats').then((res) => res.data),
};
