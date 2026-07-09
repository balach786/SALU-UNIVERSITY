import { lazy, Suspense, useEffect } from 'react';
import {
  createBrowserRouter,
  RouterProvider,
  Navigate,
} from 'react-router-dom';
import { ToastProvider } from '@/components/ui/toast';
import { PublicLayout } from '@/components/layout/public-layout';
import { AppLayout } from '@/components/layout/app-layout';
import { PageLoader } from '@/components/shared/loading';
import { AuthGuard } from '@/components/shared/auth-guard';
import { AdminGuard } from '@/components/shared/admin-guard';
import { useAcademicStore } from '@/store/academic-store';
import { useAuthStore } from '@/store/auth-store';

/* Public pages */
const HomePage = lazy(() => import('@/pages/Home'));
const RegisterPage = lazy(() => import('@/pages/Register'));
const LoginPage = lazy(() => import('@/pages/Login'));
const ForgotPasswordPage = lazy(() => import('@/pages/ForgotPassword'));
const ProgramsPage = lazy(() => import('@/pages/Programs'));
const FAQPage = lazy(() => import('@/pages/FAQ'));
const ContactPage = lazy(() => import('@/pages/Contact'));
const MeritListPage = lazy(() => import('@/pages/MeritList'));

/* Applicant pages */
const DashboardPage = lazy(() => import('@/pages/Dashboard'));
const ProfilePage = lazy(() => import('@/pages/Profile'));
const AdmissionFormPage = lazy(() => import('@/pages/AdmissionForm'));
const QualificationsPage = lazy(() => import('@/pages/Qualifications'));
const DocumentsPage = lazy(() => import('@/pages/Documents'));
const ApplicationPreviewPage = lazy(() => import('@/pages/ApplicationPreview'));
const ApplicationSubmitPage = lazy(() => import('@/pages/ApplicationSubmit'));
const ApplicationsPage = lazy(() => import('@/pages/Applications'));
const FeeChallanPage = lazy(() => import('@/pages/FeeChallan'));
const ApplicationStatusPage = lazy(() => import('@/pages/ApplicationStatus'));
const NotificationsPage = lazy(() => import('@/pages/Notifications'));

/* Admin pages */
const AdminLoginPage = lazy(() => import('@/pages/admin/AdminLogin'));
const AdminDashboardPage = lazy(() => import('@/pages/admin/AdminDashboard'));
const AdminApplicantsPage = lazy(() => import('@/pages/admin/AdminApplicants'));
const AdminApplicationsPage = lazy(() => import('@/pages/admin/AdminApplications'));
const AdminProgramsPage = lazy(() => import('@/pages/admin/AdminPrograms'));
const AdminDepartmentsPage = lazy(() => import('@/pages/admin/AdminDepartments'));
const AdminDocumentsPage = lazy(() => import('@/pages/admin/AdminDocuments'));
const AdminPaymentsPage = lazy(() => import('@/pages/admin/AdminPayments'));
const AdminMeritListsPage = lazy(() => import('@/pages/admin/AdminMeritLists'));
const AdminNotificationsPage = lazy(() => import('@/pages/admin/AdminNotifications'));
const AdminSettingsPage = lazy(() => import('@/pages/admin/AdminSettings'));
const AdminReportsPage = lazy(() => import('@/pages/admin/AdminReports'));

function SuspenseWrap({ children }: { children: React.ReactNode }) {
  return <Suspense fallback={<PageLoader />}>{children}</Suspense>;
}

const router = createBrowserRouter([
  /* Public routes */
  {
    element: <PublicLayout />,
    children: [
      { path: '/', element: <SuspenseWrap><HomePage /></SuspenseWrap> },
      { path: '/register', element: <SuspenseWrap><RegisterPage /></SuspenseWrap> },
      { path: '/login', element: <SuspenseWrap><LoginPage /></SuspenseWrap> },
      { path: '/forgot-password', element: <SuspenseWrap><ForgotPasswordPage /></SuspenseWrap> },
      { path: '/programs', element: <SuspenseWrap><ProgramsPage /></SuspenseWrap> },
      { path: '/faq', element: <SuspenseWrap><FAQPage /></SuspenseWrap> },
      { path: '/contact', element: <SuspenseWrap><ContactPage /></SuspenseWrap> },
      { path: '/merit-list', element: <SuspenseWrap><MeritListPage /></SuspenseWrap> },
      { path: '/admin/login', element: <SuspenseWrap><AdminLoginPage /></SuspenseWrap> },
    ],
  },

  /* Applicant routes */
  {
    element: <AuthGuard><AppLayout /></AuthGuard>,
    children: [
      { path: '/dashboard', element: <SuspenseWrap><DashboardPage /></SuspenseWrap> },
      { path: '/profile', element: <SuspenseWrap><ProfilePage /></SuspenseWrap> },
      { path: '/apply/personal', element: <SuspenseWrap><AdmissionFormPage /></SuspenseWrap> },
      { path: '/apply/program', element: <SuspenseWrap><AdmissionFormPage /></SuspenseWrap> },
      { path: '/apply/qualifications', element: <SuspenseWrap><QualificationsPage /></SuspenseWrap> },
      { path: '/apply/documents', element: <SuspenseWrap><DocumentsPage /></SuspenseWrap> },
      { path: '/apply/preview', element: <SuspenseWrap><ApplicationPreviewPage /></SuspenseWrap> },
      { path: '/apply/submit', element: <SuspenseWrap><ApplicationSubmitPage /></SuspenseWrap> },
      { path: '/applications', element: <SuspenseWrap><ApplicationsPage /></SuspenseWrap> },
      { path: '/fee-challan', element: <SuspenseWrap><FeeChallanPage /></SuspenseWrap> },
      { path: '/application-status', element: <SuspenseWrap><ApplicationStatusPage /></SuspenseWrap> },
      { path: '/notifications', element: <SuspenseWrap><NotificationsPage /></SuspenseWrap> },
      { path: '/documents', element: <SuspenseWrap><DocumentsPage /></SuspenseWrap> },
    ],
  },

  /* Admin routes */
  {
    element: <AdminGuard><AppLayout /></AdminGuard>,
    children: [
      { path: '/admin/dashboard', element: <SuspenseWrap><AdminDashboardPage /></SuspenseWrap> },
      { path: '/admin/applicants', element: <SuspenseWrap><AdminApplicantsPage /></SuspenseWrap> },
      { path: '/admin/applications', element: <SuspenseWrap><AdminApplicationsPage /></SuspenseWrap> },
      { path: '/admin/programs', element: <SuspenseWrap><AdminProgramsPage /></SuspenseWrap> },
      { path: '/admin/departments', element: <SuspenseWrap><AdminDepartmentsPage /></SuspenseWrap> },
      { path: '/admin/documents', element: <SuspenseWrap><AdminDocumentsPage /></SuspenseWrap> },
      { path: '/admin/payments', element: <SuspenseWrap><AdminPaymentsPage /></SuspenseWrap> },
      { path: '/admin/merit-lists', element: <SuspenseWrap><AdminMeritListsPage /></SuspenseWrap> },
      { path: '/admin/notifications', element: <SuspenseWrap><AdminNotificationsPage /></SuspenseWrap> },
      { path: '/admin/settings', element: <SuspenseWrap><AdminSettingsPage /></SuspenseWrap> },
      { path: '/admin/reports', element: <SuspenseWrap><AdminReportsPage /></SuspenseWrap> },
    ],
  },

  /* Fallback */
  { path: '*', element: <Navigate to="/" replace /> },
]);

export default function App() {
  const hydrateAcademic = useAcademicStore((s) => s.hydrate);
  const initializeAuth = useAuthStore((s) => s.initialize);

  useEffect(() => {
    // Initialize auth state from localStorage (single source of truth)
    initializeAuth();
    // Hydrate academic store from localStorage
    hydrateAcademic();
  }, [initializeAuth, hydrateAcademic]);

  return (
    <ToastProvider>
      <RouterProvider router={router} />
    </ToastProvider>
  );
}
