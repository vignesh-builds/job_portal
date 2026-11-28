import api from './api';

export const recruiterService = {
  getDashboard: () => api.get('/recruiter/dashboard').then((res) => res.data),
  getProfile: () => api.get('/recruiter/profile').then((res) => res.data),
  updateProfile: (payload) => api.put('/recruiter/profile', payload).then((res) => res.data),
  uploadLogo: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/recruiter/profile/logo', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((res) => res.data);
  },
  createJob: (payload) => api.post('/recruiter/jobs', payload).then((res) => res.data),
  getMyJobs: (params) => api.get('/recruiter/jobs', { params }).then((res) => res.data),
  updateJob: (id, payload) => api.put(`/recruiter/jobs/${id}`, payload).then((res) => res.data),
  updateJobStatus: (id, status) =>
    api.patch(`/recruiter/jobs/${id}/status`, null, { params: { status } }).then((res) => res.data),
  deleteJob: (id) => api.delete(`/recruiter/jobs/${id}`).then((res) => res.data),

  getJobApplicants: (jobId, params) =>
    api.get(`/recruiter/jobs/${jobId}/applicants`, { params }).then((res) => res.data),
  getApplicationDetails: (id) => api.get(`/recruiter/applications/${id}`).then((res) => res.data),
  downloadApplicantResume: (id) =>
    api.get(`/recruiter/applications/${id}/resume`, { responseType: 'blob' }).then((res) => res.data),
  updateApplicationStatus: (id, payload) =>
    api.put(`/recruiter/applications/${id}/status`, payload).then((res) => res.data),

  scheduleInterview: (payload) => api.post('/recruiter/interviews', payload).then((res) => res.data),
  getInterviews: () => api.get('/recruiter/interviews').then((res) => res.data),
  updateInterview: (id, payload) => api.put(`/recruiter/interviews/${id}`, payload).then((res) => res.data),
  cancelInterview: (id) => api.put(`/recruiter/interviews/${id}/cancel`).then((res) => res.data),
};
