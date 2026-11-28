import { useState, useRef, useEffect } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  UserCheck,
  Users,
  Building2,
  CalendarDays,
  Image as ImageIcon,
  ShieldCheck,
  LogOut,
  ExternalLink,
  Menu,
  X,
  QrCode,
  Megaphone,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { useDoctors } from '../../hooks/useDoctors';

export function AdminLayout() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { currentUser, logout, isSuperAdmin } = useAuth();
  const { doctors } = useDoctors();
  const location = useLocation();
  const mainRef = useRef(null);

  // Automatically reset admin content scroll to top on section navigation
  useEffect(() => {
    if (mainRef.current) {
      mainRef.current.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
    window.scrollTo(0, 0);
  }, [location.pathname]);

  const pendingDoctorsCount = doctors.filter((d) => d.verificationStatus === 'PENDING').length;
  const activeMembersCount = doctors.filter(
    (d) => d.isBlockMember && (d.isVerified || d.verificationStatus === 'VERIFIED')
  ).length;

  const navLinks = [
    {
      to: '/admin',
      label: 'Dashboard',
      icon: LayoutDashboard,
      end: true,
    },
    {
      to: '/admin/doctors',
      label: 'Doctor Verifications',
      icon: UserCheck,
      badge: pendingDoctorsCount > 0 ? pendingDoctorsCount : null,
      badgeColor: 'bg-amber-500 text-white',
    },
    {
      to: '/admin/members',
      label: 'Block Members',
      icon: Users,
      badge: activeMembersCount > 0 ? activeMembersCount : null,
      badgeColor: 'bg-[#d9f0eb] text-[#087865]',
    },
    {
      to: '/admin/committees',
      label: 'Committees',
      icon: Building2,
    },
    {
      to: '/admin/events',
      label: 'Events & Camps',
      icon: CalendarDays,
    },
    {
      to: '/admin/banners',
      label: 'Hero Banners',
      icon: ImageIcon,
    },
    {
      to: '/admin/notice',
      label: 'Notice Manager',
      icon: Megaphone,
    },
    {
      to: '/admin/payment-qr',
      label: 'Payment QR Code',
      icon: QrCode,
    },
    ...(isSuperAdmin
      ? [
          {
            to: '/admin/roles',
            label: 'Admin Team & Roles',
            icon: ShieldCheck,
            badge: 'Superadmin',
            badgeColor: 'bg-purple-100 text-purple-700 font-bold',
          },
        ]
      : []),
  ];

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden bg-[#f4f7f8] flex flex-col lg:flex-row">
      {/* Mobile Header Bar */}
      <div className="lg:hidden bg-white border-b border-[#dce8ec] px-4 py-3 flex items-center justify-between sticky top-0 z-40 shadow-xs">
        <Link to="/admin" className="flex items-center gap-2.5">
          <img
            src="/logo.png"
            alt="Arogya Bharti Logo"
            className="w-8 h-8 object-contain shrink-0"
          />
          <div>
            <h1 className="text-sm font-black text-[#123b5d] leading-none">Arogya Bharti</h1>
            <span className="text-[10px] font-bold text-[#159a87] uppercase tracking-wider">Admin Console</span>
          </div>
        </Link>

        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-xl border border-[#dce8ec] text-[#123b5d]"
          aria-label="Toggle Navigation"
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Sidebar Navigation */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-72 bg-white border-r border-[#dce8ec] flex flex-col overflow-hidden transition-transform duration-200 lg:static lg:h-screen lg:shrink-0 lg:translate-x-0 ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand Header */}
        <div className="p-5 border-b border-[#dce8ec] flex items-center justify-between shrink-0">
          <Link to="/" className="flex items-center gap-3 group">
            <img
              src="/logo.png"
              alt="Arogya Bharti Logo"
              className="w-10 h-10 object-contain shrink-0 group-hover:scale-105 transition-transform"
            />
            <div>
              <h2 className="text-base font-black text-[#123b5d] leading-tight">Arogya Bharti</h2>
              <span className="text-[10px] font-bold text-[#159a87] uppercase tracking-wider block">
                Administrative Desk
              </span>
            </div>
          </Link>

          <button
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:text-slate-600"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Current Admin Identity Card */}
        <div className="p-3.5 mx-4 my-3 rounded-2xl bg-[#f8fbfa] border border-[#dce8ec] shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#123b5d] to-[#159a87] text-white flex items-center justify-center font-bold text-sm shadow-sm shrink-0">
              {currentUser?.displayName?.charAt(0)?.toUpperCase() || 'A'}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-[#123b5d] truncate">
                {currentUser?.displayName || 'Administrator'}
              </p>
              <p className="text-[10px] text-[#607586] truncate">{currentUser?.email}</p>
              <div className="mt-1 flex items-center gap-1.5">
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase tracking-wide ${
                    isSuperAdmin
                      ? 'bg-purple-100 text-purple-700 border border-purple-200'
                      : 'bg-emerald-100 text-emerald-700 border border-emerald-200'
                  }`}
                >
                  {isSuperAdmin ? '👑 Super Admin' : '🛡️ Admin'}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Items */}
        <nav className="flex-1 px-3 space-y-1 overflow-hidden">
          {navLinks.map((link) => {
            const Icon = link.icon;
            const isActive = link.end
              ? location.pathname === link.to
              : location.pathname.startsWith(link.to);

            return (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center justify-between px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
                  isActive
                    ? 'bg-[#159a87] text-white shadow-sm'
                    : 'text-[#38566b] hover:bg-[#eef7f8] hover:text-[#159a87]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-[#607586]'}`} />
                  <span>{link.label}</span>
                </div>
                {link.badge !== null && link.badge !== undefined && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-black ${
                      isActive ? 'bg-white text-[#159a87]' : link.badgeColor || 'bg-slate-200 text-slate-700'
                    }`}
                  >
                    {link.badge}
                  </span>
                )}
              </NavLink>
            );
          })}
        </nav>

        {/* Footer Actions */}
        <div className="p-4 border-t border-[#dce8ec] space-y-2 shrink-0">
          <Link
            to="/"
            target="_blank"
            className="flex items-center justify-between w-full px-3 py-2 text-xs font-bold text-[#38566b] hover:bg-[#eef7f8] rounded-xl transition-colors"
          >
            <span className="flex items-center gap-2">
              <ExternalLink className="w-4 h-4 text-[#607586]" />
              <span>View Public Portal</span>
            </span>
            <span className="text-[10px] text-slate-400">Live</span>
          </Link>

          <button
            onClick={() => logout()}
            className="flex items-center justify-center gap-2 w-full px-3 py-2.5 text-xs font-bold text-rose-600 bg-rose-50/80 hover:bg-rose-600 hover:text-white border border-rose-200/80 hover:border-rose-600 rounded-xl transition-all cursor-pointer shadow-2xs active:scale-[0.98]"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main ref={mainRef} className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 lg:h-screen overflow-y-auto">
        <Outlet />
      </main>

      {/* Mobile Backdrop */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs z-40 lg:hidden"
        />
      )}
    </div>
  );
}
