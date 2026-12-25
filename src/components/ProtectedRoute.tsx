import { Navigate, useLocation } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import type { ReactNode } from 'react';
import type { UserRole } from '../types';

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRole?: UserRole;
}

export function ProtectedRoute({
  children,
  requiredRole = 'customer',
}: ProtectedRouteProps) {
  const { user, profile, loading, isConfigured } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center gap-3 text-forest-900">
        <Loader2 className="w-8 h-8 animate-spin text-amberbrand-500" aria-hidden="true" />
        <p className="text-sm font-semibold">যাচাই করা হচ্ছে...</p>
      </div>
    );
  }

  if (!isConfigured) {
    return (
      <Navigate
        to={requiredRole === 'admin' ? '/admin-login' : '/login'}
        state={{ from: location.pathname }}
        replace
      />
    );
  }

  if (!user) {
    return (
      <Navigate
        to={requiredRole === 'admin' ? '/admin-login' : '/login'}
        state={{ from: location.pathname }}
        replace
      />
    );
  }

  if (requiredRole === 'admin' && profile?.role !== 'admin') {
    return (
      <Navigate
        to="/admin-login"
        state={{ from: location.pathname, unauthorized: true }}
        replace
      />
    );
  }

  return <>{children}</>;
}
