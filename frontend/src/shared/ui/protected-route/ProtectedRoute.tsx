import React from 'react';
import { Navigate } from 'react-router-dom';
import { ProtectedRouteProps } from './types';

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({
  children,
  isAllowed,
  redirectTo = '/login',
  fallback = null,
}) => {
  if (!isAllowed) {
    return redirectTo ? <Navigate to={redirectTo} replace /> : <>{fallback}</>;
  }

  return <>{children}</>;
};