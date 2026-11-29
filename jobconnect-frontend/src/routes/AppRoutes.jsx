
import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import RoleRoute from './RoleRoute';
import { ROLES } from '../utils/constants';

const PublicLayout = lazy(() => import('../layouts/PublicLayout'));
const DashboardLayout = lazy(() => import('../layouts/DashboardLayout'));

const HomePage = lazy(() => import('../pages/public/HomePage'));
const FindJobsPage = lazy(() => import('../pages/public/FindJobsPage'));
const JobDetailsPage = lazy(() => import('../pages/public/JobDetailsPage'));
const CompaniesPage = lazy(() => import('../pages/public/CompaniesPage'));
const AboutPage = lazy(() => import('../pages/public/AboutPage'));

const LoginPage = lazy(() => import('../pages/auth/LoginPage'));
const RegisterPage = lazy(() => import('../pages/auth/RegisterPage'));
const ForgotPasswordPage = lazy(() => import('../pages/auth/ForgotPasswordPage'));
const ResetPasswordPage = lazy(() => import('../pages/auth/ResetPasswordPage'));

const SeekerDashboardPage = lazy(() => import('../pages/jobseeker/SeekerDashboardPage'));
const SeekerProfilePage = lazy(() => import('../pages/jobseeker/SeekerProfilePage'));
const SeekerResumePage = lazy(() => import('../pages/jobseeker/SeekerResumePage'));
const MyApplicationsPage = lazy(() => import('../pages/jobseeker/MyApplicationsPage'));
const SavedJobsPage = lazy(() => import('../pages/jobseeker/SavedJobsPage'));
const NotificationsPage = lazy(() => import('../pages/jobseeker/NotificationsPage'));

const RecruiterDashboardPage = lazy(() => import('../pages/recruiter/RecruiterDashboardPage'));
const CompanyProfilePage = lazy(() => import('../pages/recruiter/CompanyProfilePage'));
const PostJobPage = lazy(() => import('../pages/recruiter/PostJobPage'));
const ManageJobsPage = lazy(() => import('../pages/recruiter/ManageJobsPage'));
const JobApplicantsPage = lazy(() => import('../pages/recruiter/JobApplicantsPage'));
const RecruiterInterviewsPage = lazy(() => import('../pages/recruiter/RecruiterInterviewsPage'));

const AdminDashboardPage = lazy(() => import('../pages/admin/AdminDashboardPage'));
const AdminUsersPage = lazy(() => import('../pages/admin/AdminUsersPage'));
const AdminJobsPage = lazy(() => import('../pages/admin/AdminJobsPage'));

function PageLoader() {
  return (
    <div style={{ minHeight: '50vh', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <p>Loading page...</p>
    </div>
  );
}

export default function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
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

        {/* Job Seeker */}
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

        {/* Recruiter */}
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

        {/* Admin */}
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
    </Suspense>
  );
}
