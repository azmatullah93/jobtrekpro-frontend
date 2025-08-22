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

  console.log("🔍 RoleGuard Debug:", {
    user,
    role,
    isAuthenticated,
    allowed,
    redirectTo,
    userExists: !!user,
    tokenExists: !!localStorage.getItem("token")
  });

  if (!isAuthenticated) {
    console.log("❌ RoleGuard: Not authenticated, redirecting to /auth");
    // Not logged in – send to shared auth
    return <Navigate to="/auth" replace />;
  }

  if (allowed.includes(role)) {
    console.log("✅ RoleGuard: Role allowed, rendering children");
    return <>{children}</>;
  }

  console.log("❌ RoleGuard: Role not allowed, redirecting to", redirectTo);
  return <Navigate to={redirectTo} replace />;
};

export default RoleGuard;


