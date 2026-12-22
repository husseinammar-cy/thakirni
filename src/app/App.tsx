import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import { AuthProvider } from './AuthProvider';
import { ThemeProvider } from './ThemeProvider';
import { ToastProvider } from '@/components/ui';
import { useUser } from '@/hooks/useUser';
import { Layout } from './Layout';
import { Splash } from './Splash';
import { useRegisterSW } from 'virtual:pwa-register/react';

const Login = lazy(() => import('@/features/auth/Login'));
const Register = lazy(() => import('@/features/auth/Register'));
const Forgot = lazy(() => import('@/features/auth/Forgot'));
const Suspended = lazy(() => import('@/features/auth/Suspended'));
const Onboarding = lazy(() => import('@/features/auth/Onboarding'));
const Today = lazy(() => import('@/features/today/TodayPage'));
const Schedule = lazy(() => import('@/features/schedule/SchedulePage'));
const Projects = lazy(() => import('@/features/projects/ProjectsPage'));
const ProjectDetail = lazy(() => import('@/features/projects/ProjectDetail'));
const Exams = lazy(() => import('@/features/exams/ExamsPage'));
const Tasks = lazy(() => import('@/features/tasks/TasksPage'));
const Settings = lazy(() => import('@/features/settings/SettingsPage'));
const Admin = lazy(() => import('@/features/admin/AdminPage'));

function Gate() {
  const { user, profile, loading, isAdmin } = useUser();
  // انتظر معرفة حالة الدخول قبل التوجيه، حتى لا تضيع الروابط العميقة عند إعادة التحميل
  if (loading && !user) return <Splash />;
  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/forgot" element={<Forgot />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }
  if (loading || !profile) return <Splash />;
  if (profile.status !== 'active') return <Suspended />;
  if (!profile.onboarded) return <Onboarding />;
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Today />} />
        <Route path="schedule" element={<Schedule />} />
        <Route path="projects" element={<Projects />} />
        <Route path="projects/:id" element={<ProjectDetail />} />
        <Route path="exams" element={<Exams />} />
        <Route path="tasks" element={<Tasks />} />
        <Route path="settings" element={<Settings />} />
        <Route path="admin" element={isAdmin ? <Admin /> : <Navigate to="/" replace />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export function App() {
  useRegisterSW({ immediate: true });
  return (
    <MotionConfig reducedMotion="user">
      <ThemeProvider>
        <ToastProvider>
          <AuthProvider>
            <BrowserRouter>
              <Suspense fallback={<Splash />}>
                <Gate />
              </Suspense>
            </BrowserRouter>
          </AuthProvider>
        </ToastProvider>
      </ThemeProvider>
    </MotionConfig>
  );
}
