import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import type { Role } from '../lib/api';
import { useAuth } from '../lib/auth-context';
import NotFoundPage from '../pages/NotFoundPage';

export default function RequireAuth({ role, children }: { role?: Role; children: ReactNode }) {
  const { user, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <p className="text-neutral-500">กำลังโหลด...</p>;
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />;
  if (role && user.role !== role) return <NotFoundPage />;
  return children;
}