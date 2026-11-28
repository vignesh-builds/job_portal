import api from './api';

export const jobSeekerService = {
  getDashboard: () => api.get('/job-seeker/dashboard').then((res) => res.data),
  getProfile: () => api.get('/job-seeker/profile').then((res) => res.data),
  updateProfile: (payload) => api.put('/job-seeker/profile', payload).then((res) => res.data),
  uploadPhoto: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/job-seeker/profile/photo', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((res) => res.data);
  },
  getResume: () => api.get('/job-seeker/resume').then((res) => res.data),
  uploadResume: (file) => {
    const formData = new FormData();
    formData.append('file', file);
    return api.post('/job-seeker/resume', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((res) => res.data);
  },
  downloadResume: () =>
    api.get('/job-seeker/resume/download', { responseType: 'blob' }).then((res) => res.data),
  deleteResume: () => api.delete('/job-seeker/resume').then((res) => res.data),

  applyForJob: (payload) => api.post('/applications', payload).then((res) => res.data),
  applyWithResume: (jobId, coverLetter, file) => {
    const formData = new FormData();
    formData.append('jobId', jobId);
    if (coverLetter) formData.append('coverLetter', coverLetter);
    formData.append('resume', file);
    return api.post('/applications/with-resume', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((res) => res.data);
  },
  getMyApplications: () => api.get('/applications/my').then((res) => res.data),
  withdrawApplication: (id) => api.put(`/applications/${id}/withdraw`).then((res) => res.data),

  saveJob: (jobId) => api.post(`/saved-jobs/${jobId}`).then((res) => res.data),
  getSavedJobs: () => api.get('/saved-jobs').then((res) => res.data),
  removeSavedJob: (jobId) => api.delete(`/saved-jobs/${jobId}`).then((res) => res.data),
};
