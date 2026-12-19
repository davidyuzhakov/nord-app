import { matchPath, Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAppSelector } from '@/store/hooks';
import { Loading } from './Loading';

export function ProtectedRoute() {
  const { current, loading } = useAppSelector((state) => state.user);
  const location = useLocation();

  if (loading && !current) return <Loading />;

  if (!current) {
    const from =
      location.pathname === '/welcome'
        ? '/'
        : `${location.pathname}${location.search}${location.hash}`;

    return <Navigate to="/login" replace state={{ from }} />;
  }

  const isOnboarding =
    location.pathname === '/welcome' ||
    matchPath('/connect/:inviteToken', location.pathname);

  if (!current.activeChurchId && !isOnboarding) {
    return <Navigate to="/welcome" replace />;
  }

  return <Outlet />;
}
