import { ReactNode } from 'react';

export interface ProtectedRouteProps {
  children: ReactNode;
  isAllowed: boolean;
  redirectTo?: string;
  fallback?: ReactNode;
}