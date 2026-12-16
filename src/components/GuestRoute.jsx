import { Navigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Loader } from './Loader';

/**
 * Resolves the default landing route for an authenticated user.
 */
// eslint-disable-next-line react-refresh/only-export-components
export function getAuthenticatedHomePath(currentUser, currentDoctor, isAdmin) {
  if (currentDoctor?.id) {
    return `/doctors/${currentDoctor.id}`;
  }
  if (currentUser?.doctorId) {
    return `/doctors/${currentUser.doctorId}`;
  }
  if (isAdmin || currentUser?.isAdmin || currentUser?.isSuperAdmin) {
    return '/admin';
  }
  return '/';
}

/**
 * Route guard for guest-only pages (e.g. /login).
 * Redirects authenticated users away once auth state finishes loading.
 */
export function GuestRoute({ children }) {
  const { currentUser, currentDoctor, isAdmin, authLoading } = useAuth();

  if (authLoading) {
    return <Loader fullScreen size="lg" text="Checking session..." />;
  }

  if (currentUser || currentDoctor) {
    return (
      <Navigate
        to={getAuthenticatedHomePath(currentUser, currentDoctor, isAdmin)}
        replace
      />
    );
  }

  return children;
}
