import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';

type Role = 'owner' | 'va_admin' | 'contractor' | string | undefined;

interface RoleGuardProps {
  allowed: Role[];
  redirectTo: string;
  children: React.ReactNode;
}

const RoleGuard: React.FC<RoleGuardProps> = ({ allowed, redirectTo, children }) => {
  const { user, isAuthenticated } = useAuth();
  const role: Role = user?.role;

  if (!isAuthenticated) {
    // Not logged in – send to shared auth
    return <Navigate to="/auth" replace />;
  }

  if (allowed.includes(role)) {
    return <>{children}</>;
  }

  return <Navigate to={redirectTo} replace />;
};

export default RoleGuard;


