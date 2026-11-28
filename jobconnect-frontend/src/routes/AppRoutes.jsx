import { Navigate, Route, Routes } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout';
import DashboardLayout from '../layouts/DashboardLayout';
import RoleRoute from './RoleRoute';
import { ROLES } from '../utils/constants';

import HomePage from '../pages/public/HomePage';
import FindJobsPage from '../pages/public/FindJobsPage';
import JobDetailsPage from '../pages/public/JobDetailsPage';
import CompaniesPage from '../pages/public/CompaniesPage';
import AboutPage from '../pages/public/AboutPage';

import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage';
import ResetPasswordPage from '../pages/auth/ResetPasswordPage';

import SeekerDashboardPage from '../pages/jobseeker/SeekerDashboardPage';
import SeekerProfilePage from '../pages/jobseeker/SeekerProfilePage';
import SeekerResumePage from '../pages/jobseeker/SeekerResumePage';
import MyApplicationsPage from '../pages/jobseeker/MyApplicationsPage';
import SavedJobsPage from '../pages/jobseeker/SavedJobsPage';
import NotificationsPage from '../pages/jobseeker/NotificationsPage';

import RecruiterDashboardPage from '../pages/recruiter/RecruiterDashboardPage';
import CompanyProfilePage from '../pages/recruiter/CompanyProfilePage';
import PostJobPage from '../pages/recruiter/PostJobPage';
import ManageJobsPage from '../pages/recruiter/ManageJobsPage';
import JobApplicantsPage from '../pages/recruiter/JobApplicantsPage';
import RecruiterInterviewsPage from '../pages/recruiter/RecruiterInterviewsPage';

import AdminDashboardPage from '../pages/admin/AdminDashboardPage';
import AdminUsersPage from '../pages/admin/AdminUsersPage';
import AdminJobsPage from '../pages/admin/AdminJobsPage';

export default function AppRoutes() {
  return (
    <Routes>
      {/* Public & Auth Routes */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<HomePage />} />
        <Route path="/jobs" element={<FindJobsPage />} />
        <Route path="/jobs/:id" element={<JobDetailsPage />} />
        <Route path="/companies" element={<CompaniesPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
      </Route>

      {/* Job Seeker Protected Dashboard */}
      <Route
        path="/job-seeker"
        element={
          <RoleRoute allowedRoles={[ROLES.JOB_SEEKER]}>
            <DashboardLayout />
          </RoleRoute>
        }
      >
        <Route path="dashboard" element={<SeekerDashboardPage />} />
        <Route path="profile" element={<SeekerProfilePage />} />
        <Route path="resume" element={<SeekerResumePage />} />
        <Route path="applications" element={<MyApplicationsPage />} />
        <Route path="saved-jobs" element={<SavedJobsPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
      </Route>

      {/* Recruiter Protected Dashboard */}
      <Route
        path="/recruiter"
        element={
          <RoleRoute allowedRoles={[ROLES.RECRUITER]}>
            <DashboardLayout />
          </RoleRoute>
        }
      >
        <Route path="dashboard" element={<RecruiterDashboardPage />} />
        <Route path="profile" element={<CompanyProfilePage />} />
        <Route path="jobs" element={<ManageJobsPage />} />
        <Route path="jobs/create" element={<PostJobPage />} />
        <Route path="jobs/:jobId/applicants" element={<JobApplicantsPage />} />
        <Route path="interviews" element={<RecruiterInterviewsPage />} />
        <Route path="notifications" element={<NotificationsPage />} />
      </Route>

      {/* Admin Protected Dashboard */}
      <Route
        path="/admin"
        element={
          <RoleRoute allowedRoles={[ROLES.ADMIN]}>
            <DashboardLayout />
          </RoleRoute>
        }
      >
        <Route path="dashboard" element={<AdminDashboardPage />} />
        <Route path="users" element={<AdminUsersPage />} />
        <Route path="jobs" element={<AdminJobsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
