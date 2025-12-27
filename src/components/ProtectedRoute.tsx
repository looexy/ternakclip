import { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';

interface ProtectedRouteProps {
  children: ReactNode;
  requiredRole?: 'admin' | 'clipper' | 'influencer';
}

export const ProtectedRoute = ({ children, requiredRole }: ProtectedRouteProps) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-foreground border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
          <p className="text-sm text-foreground">Authenticating...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  if (requiredRole && user.role !== requiredRole) {
    // If user has no role assigned, redirect to role selection
    if (!user.role) {
      return <Navigate to="/role-selection" replace />;
    }

    // Redirect based on user role
    if (user.role === 'admin') {
      return <Navigate to="/admin" replace />;
    } else if (user.role === 'influencer') {
      return <Navigate to="/influencer" replace />;
    } else if (user.role === 'clipper') {
      return <Navigate to="/dashboard" replace />;
    }

    // Fallback: redirect to role selection if role is unrecognized
    return <Navigate to="/role-selection" replace />;
  }

  // For influencer routes that require verification (campaign creation)
  if (requiredRole === 'influencer' && !user.verified) {
    // Allow access to dashboard but show warning
    // Campaign creation page will handle the verification check
  }

  return <>{children}</>;
};

