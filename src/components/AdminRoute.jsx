import { Navigate, useLocation } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { Loader } from './Loader';
import { Button } from './Button';

export function AdminRoute({ children, requireSuperAdmin = false }) {
  const { currentUser, authLoading, isAdmin, isSuperAdmin } = useAuth();
  const location = useLocation();

  if (authLoading) {
    return <Loader fullScreen size="lg" text="Verifying administrative credentials..." />;
  }

  // Not logged in
  if (!currentUser) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Requires Superadmin, but user is only normal admin
  if (requireSuperAdmin && !isSuperAdmin) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-6 text-center">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-amber-200 shadow-xl">
          <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-2xl mx-auto flex items-center justify-center mb-4">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-black text-[#123b5d]">Superadmin Clearance Required</h2>
          <p className="text-xs sm:text-sm text-[#607586] mt-2 mb-6">
            This module (Team & Role Management) is restricted to primary Superadmins only. Regular administrators cannot modify or assign roles.
          </p>
          <Navigate to="/admin" replace />
        </div>
      </div>
    );
  }

  // Not an admin at all
  if (!isAdmin) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-6 text-center">
        <div className="max-w-md w-full bg-white rounded-3xl p-8 border border-rose-200 shadow-xl">
          <div className="w-16 h-16 bg-rose-50 text-rose-600 rounded-2xl mx-auto flex items-center justify-center mb-4">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black text-[#123b5d]">Access Restricted</h2>
          <p className="text-xs sm:text-sm text-[#607586] mt-2 mb-6">
            You do not have administrative privileges to view this section. Please log in with an authorized administrative account.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            {currentUser?.doctorId && (
              <Button
                variant="outline"
                size="md"
                onClick={() => window.location.href = `/doctors/${currentUser.doctorId}`}
              >
                My Doctor Profile
              </Button>
            )}
            <Button variant="primary" size="md" icon={ArrowLeft} onClick={() => window.location.href = '/'}>
              Return to Public Portal
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return children;
}
