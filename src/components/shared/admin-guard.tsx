import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/auth-store';
import { PageLoader } from '@/components/shared/loading';

/**
 * Protects routes that require admin authentication.
 * Auth initialization is done once at the App level (App.tsx),
 * so this guard only checks the current auth state and role.
 */
export function AdminGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading, user } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading) {
      if (!isAuthenticated) {
        navigate('/admin/login', { replace: true });
      } else if (user?.role !== 'admin') {
        navigate('/dashboard', { replace: true });
      }
    }
  }, [isLoading, isAuthenticated, user, navigate]);

  if (isLoading) return <PageLoader />;
  if (!isAuthenticated || user?.role !== 'admin') return <PageLoader />;

  return <>{children}</>;
}
