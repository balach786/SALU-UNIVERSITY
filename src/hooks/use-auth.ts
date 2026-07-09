import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuthStore } from '@/store/auth-store';

export function useRequireAuth(requiredRole?: 'applicant' | 'admin') {
  const { isAuthenticated, user, isLoading, initialize } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    initialize();
  }, [initialize]);

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      navigate(requiredRole === 'admin' ? '/admin/login' : '/login');
    } else if (!isLoading && isAuthenticated && requiredRole && user?.role !== requiredRole) {
      navigate(requiredRole === 'admin' ? '/login' : '/admin/login');
    }
  }, [isLoading, isAuthenticated, user, requiredRole, navigate]);

  return { isAuthenticated, user, isLoading };
}
