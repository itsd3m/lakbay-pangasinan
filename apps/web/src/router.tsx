import { lazy, Suspense, type ReactNode } from 'react';
import { createBrowserRouter, Outlet } from 'react-router';
import { RequireAuth } from './components/layout/AdminLayout';
import { PublicLayout } from './components/layout/PublicLayout';
import { PageLoader } from './components/ui/Spinner';
import { AuthProvider } from './lib/auth';
import { AboutPage } from './pages/public/AboutPage';
import { HomePage } from './pages/public/HomePage';
import { NotFoundPage } from './pages/public/NotFoundPage';
import { PlanPage } from './pages/public/PlanPage';
import { SiteDetailPage } from './pages/public/SiteDetailPage';
import { SitesPage } from './pages/public/SitesPage';

// The staff dashboard is code-split so visitors never download it.
const LoginPage = lazy(() => import('./pages/admin/LoginPage').then((m) => ({ default: m.LoginPage })));
const DashboardPage = lazy(() => import('./pages/admin/DashboardPage').then((m) => ({ default: m.DashboardPage })));
const SitesListPage = lazy(() => import('./pages/admin/SitesListPage').then((m) => ({ default: m.SitesListPage })));
const SiteEditorPage = lazy(() => import('./pages/admin/SiteEditorPage').then((m) => ({ default: m.SiteEditorPage })));
const InquiriesPage = lazy(() => import('./pages/admin/InquiriesPage').then((m) => ({ default: m.InquiriesPage })));
const StaffPage = lazy(() => import('./pages/admin/StaffPage').then((m) => ({ default: m.StaffPage })));
// The map pulls in Leaflet, so it loads only when someone opens it.
const MapPage = lazy(() => import('./pages/public/MapPage').then((m) => ({ default: m.MapPage })));
const AccountPage = lazy(() => import('./pages/admin/AccountPage').then((m) => ({ default: m.AccountPage })));

const s = (node: ReactNode) => <Suspense fallback={<PageLoader />}>{node}</Suspense>;

export const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'sites', element: <SitesPage /> },
      { path: 'sites/:slug', element: <SiteDetailPage /> },
      { path: 'about', element: <AboutPage /> },
      { path: 'plan', element: <PlanPage /> },
      { path: 'map', element: s(<MapPage />) },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  {
    // Session checks only run inside the staff area, never for visitors.
    path: 'admin',
    element: (
      <AuthProvider>
        <Outlet />
      </AuthProvider>
    ),
    children: [
      { path: 'login', element: s(<LoginPage />) },
      {
        element: <RequireAuth />,
        children: [
          { index: true, element: s(<DashboardPage />) },
          { path: 'sites', element: s(<SitesListPage />) },
          { path: 'sites/new', element: s(<SiteEditorPage />) },
          { path: 'sites/:id', element: s(<SiteEditorPage />) },
          { path: 'inquiries', element: s(<InquiriesPage />) },
          { path: 'staff', element: s(<StaffPage />) },
          { path: 'account', element: s(<AccountPage />) },
        ],
      },
    ],
  },
]);
