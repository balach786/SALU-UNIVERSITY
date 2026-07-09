import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/auth-store';
import { PageLoader } from '@/components/shared/loading';

/**
 * Protects routes that require authentication.
 * Auth initialization is done once at the App level (App.tsx),
 * so this guard only checks the current auth state.
 */
export function AuthGuard({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate('/login', { replace: true });
    }
  }, [isLoading, isAuthenticated, navigate]);

  if (isLoading) return <PageLoader />;
  if (!isAuthenticated) return <PageLoader />;

  return <>{children}</>;
}
