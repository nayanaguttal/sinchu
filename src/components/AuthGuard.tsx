import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../lib/AuthContext';
import { UserRole } from '../types';

export const AuthGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <div className="flex min-h-screen items-center justify-center">Loading...</div>;
  if (!user) return <Navigate to="/login" state={{ from: location }} replace />;

  return <>{children}</>;
};

export const RoleGuard: React.FC<{ children: React.ReactNode; roles: UserRole[] }> = ({ children, roles }) => {
  const { profile, loading } = useAuth();

  if (loading) return <div className="flex min-h-screen items-center justify-center">Loading...</div>;
  if (!profile || !roles.includes(profile.role)) return <Navigate to="/" replace />;
  if (!profile.onboarded) return <Navigate to="/onboarding" replace />;

  return <>{children}</>;
};

export const GuestGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, profile, loading } = useAuth();

  if (loading) return <div className="flex min-h-screen items-center justify-center">Loading...</div>;
  if (user) {
    if (profile?.role === 'patient') return <Navigate to="/patient/dashboard" replace />;
    if (profile?.role === 'doctor') return <Navigate to="/doctor/dashboard" replace />;
    return <Navigate to="/onboarding" replace />;
  }

  return <>{children}</>;
};
