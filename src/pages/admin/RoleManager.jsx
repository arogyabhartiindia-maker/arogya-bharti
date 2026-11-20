import { useState } from 'react';
import {
  ShieldCheck,
  UserPlus,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  Sparkles,
  Lock,
  Mail,
  User,
} from 'lucide-react';
import { useAdminRoles } from '../../hooks/useAdminRoles';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../../components/Button';
import { Loader } from '../../components/Loader';

export function RoleManager() {
  const { admins, loading, error, assignAdmin, revokeAdmin } = useAdminRoles();
  const { currentUser, isSuperAdmin, bootstrapSuperAdmin } = useAuth();

  const [modalOpen, setModalOpen] = useState(false);
  const [successBanner, setSuccessBanner] = useState('');
  const [formError, setFormError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [form, setForm] = useState({
    email: '',
    name: '',
    role: 'admin',
  });

  const showNotification = (msg) => {
    setSuccessBanner(msg);
    setTimeout(() => setSuccessBanner(''), 4000);
  };

  const handleOpenAdd = () => {
    setForm({
      email: '',
      name: '',
      role: 'admin',
    });
    setFormError('');
    setModalOpen(true);
  };

  const handleAssign = async (e) => {
    e.preventDefault();
    setFormError('');
    setIsSubmitting(true);

    try {
      if (!form.email.trim()) throw new Error('Please provide an email address.');
      await assignAdmin(form);
      showNotification(`Successfully granted ${form.role.toUpperCase()} privileges to ${form.email.trim()}.`);
      setModalOpen(false);
    } catch (err) {
      setFormError(err.message || 'Failed to assign administrator role.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRevoke = async (admin) => {
    if (admin.email === currentUser.email || admin.id === currentUser.uid) {
      alert('Security Protection: You cannot revoke your own account.');
      return;
    }

    if (
      !window.confirm(
        `Are you sure you want to revoke administrative access for ${admin.name || admin.email}? They will immediately lose access to the Admin Desk.`
      )
    ) {
      return;
    }

    try {
      await revokeAdmin(admin.id, admin);
      showNotification(`Revoked administrator privileges for ${admin.email}.`);
    } catch (err) {
      alert(err.message || 'Failed to revoke administrator.');
    }
  };

  const handleClaimRoot = async () => {
    try {
      await bootstrapSuperAdmin();
      showNotification('Your account has been designated as Superadmin.');
    } catch (err) {
      alert(err.message || 'Failed to bootstrap superadmin.');
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#dce8ec]">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-black text-[#123b5d]">Administrative Team & Role Management</h1>
            <span className="px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-700 text-[10px] font-black uppercase tracking-wider border border-purple-200">
              Superadmin Area
            </span>
          </div>
          <p className="text-xs sm:text-sm text-[#607586] mt-0.5">
            Assign and oversee platform administrators. Regular admins can manage doctors, events, and banners, but cannot alter administrative roles.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {!isSuperAdmin && (
            <Button
              variant="outline"
              size="sm"
              icon={Sparkles}
              onClick={handleClaimRoot}
            >
              Claim Root Superadmin
            </Button>
          )}

          <Button
            variant="primary"
            size="sm"
            icon={UserPlus}
            onClick={handleOpenAdd}
          >
            Assign New Admin
          </Button>
        </div>
      </div>

      {/* Success Notification Alert */}
      {successBanner && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm flex items-center justify-between shadow-xs animate-in slide-in-from-top-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-semibold">{successBanner}</span>
          </div>
          <button onClick={() => setSuccessBanner('')} className="text-emerald-700 hover:text-emerald-900 font-bold text-xs">
            ✕
          </button>
        </div>
      )}

      {/* Security Architecture Callout */}
      <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-purple-50 via-slate-50 to-[#eef7f8] border border-purple-200 flex flex-col sm:flex-row items-start sm:items-center gap-4">
        <div className="w-12 h-12 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0 shadow-sm">
          <Lock className="w-6 h-6" />
        </div>
        <div className="text-xs space-y-1">
          <p className="font-black text-[#123b5d] text-sm">Strict Role Hierarchy Enforced</p>
          <p className="text-[#38566b] leading-relaxed">
            • <strong>Superadmin</strong>: Complete control over the system, doctor verifications, events, banners, and team role assignments.<br />
            • <strong>Admin</strong>: Operational access (review doctors, manage banners & events). <em>Admins cannot see or edit role permissions.</em>
          </p>
        </div>
      </div>

      {/* Admins Table / Roster */}
      <div className="bg-white rounded-3xl border border-[#dce8ec] overflow-hidden shadow-xs">
        <div className="p-4 sm:p-5 border-b border-[#dce8ec] flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#123b5d] uppercase tracking-wider">
            Active Administrators ({admins.length})
          </h3>
        </div>

        {loading ? (
          <div className="p-12 text-center">
            <Loader size="lg" text="Loading administrator roster..." />
          </div>
        ) : admins.length === 0 ? (
          <div className="p-10 text-center text-slate-400">
            <ShieldAlert className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-xs font-semibold">No administrator documents currently in database.</p>
            <Button
              variant="outline"
              size="sm"
              icon={Sparkles}
              onClick={handleClaimRoot}
              className="mt-3"
            >
              Set My Account as Root Superadmin
            </Button>
          </div>
        ) : (
          <div className="divide-y divide-[#dce8ec]">
            {admins.map((adm) => {
              const isSuper = adm.role === 'superadmin';
              const isSelf = adm.email === currentUser.email || adm.id === currentUser.uid;

              return (
                <div
                  key={adm.id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-[#fbfdfd] transition-colors"
                >
                  <div className="flex items-center gap-3.5">
                    <div
                      className={`w-11 h-11 rounded-2xl flex items-center justify-center font-bold text-sm shadow-xs ${
                        isSuper
                          ? 'bg-gradient-to-br from-purple-600 to-indigo-700 text-white'
                          : 'bg-gradient-to-br from-[#123b5d] to-[#159a87] text-white'
                      }`}
                    >
                      {adm.name?.charAt(0)?.toUpperCase() || 'A'}
                    </div>

                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="text-sm font-bold text-[#123b5d]">
                          {adm.name || adm.email?.split('@')[0]}
                        </h4>
                        {isSelf && (
                          <span className="px-2 py-0.5 rounded-full bg-slate-100 text-slate-600 text-[10px] font-bold">
                            You
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-[#607586]">{adm.email}</p>
                      {adm.assignedBy && (
                        <p className="text-[10px] text-slate-400 mt-0.5">
                          Assigned by: {adm.assignedBy}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-center">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider ${
                        isSuper
                          ? 'bg-purple-100 text-purple-700 border border-purple-200'
                          : 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                      }`}
                    >
                      {isSuper ? '👑 Super Admin' : '🛡️ Admin'}
                    </span>

                    {!isSelf && (
                      <button
                        type="button"
                        onClick={() => handleRevoke(adm)}
                        className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-xl transition-colors cursor-pointer"
                        title="Revoke Admin Access"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Assign Admin Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl sm:rounded-3xl max-w-md w-full p-4 sm:p-6 shadow-2xl border border-[#dce8ec] animate-in fade-in-50 zoom-in-95 max-h-[92vh] overflow-y-auto my-auto">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-xl bg-purple-100 text-purple-700 flex items-center justify-center">
                <UserPlus className="w-4 h-4" />
              </div>
              <h3 className="text-lg font-black text-[#123b5d]">Assign Administrator</h3>
            </div>

            {formError && (
              <div className="mb-4 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs">
                {formError}
              </div>
            )}

            <form onSubmit={handleAssign} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-[#123b5d] mb-1">User Email Address *</label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="user@example.com"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#dce8ec] focus:ring-2 focus:ring-purple-400 text-xs"
                  />
                </div>
                <span className="text-[10px] text-[#607586] mt-1 block">
                  Must match the email address the user registers or logs in with.
                </span>
              </div>

              <div>
                <label className="block font-bold text-[#123b5d] mb-1">Admin Display Name</label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Dr. Rajesh Kumar"
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl border border-[#dce8ec] focus:ring-2 focus:ring-purple-400 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-[#123b5d] mb-1">Administrative Role *</label>
                <select
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-[#dce8ec] focus:ring-2 focus:ring-purple-400 text-xs font-semibold"
                >
                  <option value="admin">Admin (Operational: Verify doctors, manage events & banners)</option>
                  <option value="superadmin">Superadmin (Full control + assign other admins)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-[#dce8ec]">
                <Button variant="outline" size="sm" type="button" onClick={() => setModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" disabled={isSubmitting}>
                  {isSubmitting ? 'Granting...' : 'Grant Privileges'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
