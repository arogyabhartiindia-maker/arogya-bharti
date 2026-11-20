import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Globe, UserCheck, Stethoscope, LogIn, LogOut, ShieldCheck } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { useDoctors } from '../hooks/useDoctors';
import { useAuth } from '../hooks/useAuth';
import { Button } from './Button';

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { lang, setLang, t } = useLanguage();
  const { getDoctorById } = useDoctors();
  const { currentUser, currentDoctor: authDoctor, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const currentDoctor = authDoctor || (currentUser?.doctorId ? getDoctorById(currentUser.doctorId) : null);
  const currentDoctorName = currentDoctor
    ? (currentDoctor.getDisplayName ? currentDoctor.getDisplayName(lang) : currentDoctor.displayName)
    : '';

  const navItems = [
    { label: t('home'), path: '/' },
    { label: t('doctors'), path: '/doctors' },
    { label: t('events'), path: '/events' },
    { label: t('about'), path: '/#about' },
    { label: t('features'), path: '/#services' },
    { label: t('committees'), path: '/#states' },
    { label: t('notices'), path: '/#notices' },
  ];

  const handleNavClick = (e, path) => {
    setMobileMenuOpen(false);

    if (path.startsWith('/#')) {
      if (e) e.preventDefault();
      const id = path.replace('/#', '');

      if (location.pathname === '/') {
        // Wait for the mobile drawer to collapse (100ms) before scrolling to the exact element position
        setTimeout(() => {
          const el = document.getElementById(id);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'start' });
            window.history.replaceState(null, '', `/#${id}`);
          }
        }, 100);
      } else {
        navigate(`/#${id}`);
      }
    } else {
      if (path === '/' && location.pathname === '/') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }
  };

  return (
    <>
      {/* 1. Organization Brand Header (Desktop only: scrolls away naturally) */}
      <div className="hidden lg:block w-full bg-white border-b border-[#dce8ec]/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-center text-center">
          <Link
            to="/"
            className="inline-flex items-center justify-center gap-3 group focus:outline-hidden"
          >
            {/* Medical Emblem / Official Logo */}
            <img
              src="/logo.png"
              alt="Arogya Bharti Logo"
              className="w-10 h-10 object-contain shrink-0 group-hover:scale-105 transition-transform"
            />

            {/* Organization Full Name */}
            <h1 className="text-2xl md:text-3xl font-black text-[#123b5d] tracking-tight leading-tight group-hover:text-[#159a87] transition-colors">
              {t('org')}
            </h1>
          </Link>
        </div>
      </div>

      {/* 2. Header Bar (Sticky) */}
      <header className="sticky top-0 z-50 w-full bg-white/95 backdrop-blur-md border-b border-[#dce8ec] shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14 sm:h-15 gap-4">
            {/* Small Devices (< lg): ONLY Logo + Org Name on Left */}
            <div className="lg:hidden flex items-center min-w-0 flex-1 mr-2">
              <Link to="/" className="flex items-center gap-2.5 min-w-0 group">
                <img
                  src="/logo.png"
                  alt="Arogya Bharti Logo"
                  className="w-8 h-8 object-contain shrink-0 group-hover:scale-105 transition-transform"
                />
                <span className="text-sm sm:text-base font-black text-[#123b5d] tracking-tight leading-tight truncate">
                  {t('org')}
                </span>
              </Link>
            </div>

            {/* Desktop (>= lg): Navigation Links */}
            <nav className="hidden lg:flex items-center gap-5 xl:gap-7 text-sm font-semibold text-[#38566b]">
              {navItems.map((item) => {
                const isInternalHash = item.path.startsWith('/#');
                if (isInternalHash) {
                  return (
                    <a
                      key={item.label}
                      href={item.path}
                      onClick={(e) => handleNavClick(e, item.path)}
                      className="hover:text-[#159a87] transition-colors whitespace-nowrap py-1 cursor-pointer"
                    >
                      {item.label}
                    </a>
                  );
                }
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.label}
                    to={item.path}
                    className={`hover:text-[#159a87] transition-colors whitespace-nowrap py-1 ${
                      isActive ? 'text-[#159a87] font-bold border-b-2 border-[#159a87]' : ''
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            {/* Desktop (>= lg): Language Selector, Doctor Profile & Register Button */}
            <div className="hidden lg:flex items-center gap-2.5 shrink-0">
              {/* Language Selector */}
              <div className="relative flex items-center">
                <Globe className="w-4 h-4 text-[#123b5d] absolute left-2.5 pointer-events-none" />
                <select
                  value={lang}
                  onChange={(e) => setLang(e.target.value)}
                  className="pl-8 pr-3 py-1.5 text-xs font-semibold text-[#123b5d] bg-white border border-[#dce8ec] rounded-xl hover:border-[#159a87] focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 transition-all cursor-pointer shadow-xs"
                  aria-label="Choose language"
                >
                  <option value="bn">বাংলা (BN)</option>
                  <option value="hi">हिन्दी (HI)</option>
                  <option value="en">English (EN)</option>
                </select>
              </div>

              {/* When User / Doctor is Logged In */}
              {currentUser || currentDoctor ? (
                <div className="flex items-center gap-2">
                  {currentUser?.isAdmin && (
                    <Link to="/admin">
                      <Button
                        variant="purpleOutline"
                        size="sm"
                        icon={ShieldCheck}
                      >
                        Admin Desk
                      </Button>
                    </Link>
                  )}

                  {currentDoctor ? (
                    <Link to={`/doctors/${currentDoctor.id}`}>
                      <Button
                        variant="tealOutline"
                        size="sm"
                        icon={UserCheck}
                      >
                        {currentDoctorName || t('myProfile')}
                      </Button>
                    </Link>
                  ) : null}

                  <Button
                    variant="dangerOutline"
                    size="sm"
                    icon={LogOut}
                    onClick={() => logout()}
                    title={t('signOut')}
                    aria-label={t('signOut')}
                  >
                    {t('signOut')}
                  </Button>
                </div>
              ) : (
                /* When NOT Logged In */
                <div className="flex items-center gap-2">
                  <Link to="/login">
                    <Button variant="outline" size="sm" icon={LogIn} className="shadow-xs">
                      {t('signIn')}
                    </Button>
                  </Link>
                  <Link to="/register-doctor">
                    <Button variant="primary" size="sm" icon={Stethoscope} className="shadow-xs">
                      {t('doctorRegister')}
                    </Button>
                  </Link>
                </div>
              )}
            </div>

            {/* Small Devices (< lg): ONLY 3-Bar Hamburger Menu Button on Right */}
            <div className="lg:hidden flex items-center shrink-0">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 rounded-xl border border-[#dce8ec] text-[#123b5d] hover:bg-[#eef7f8] transition-colors cursor-pointer"
                aria-label="Toggle navigation"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Drawer Menu & Overlay */}
        {mobileMenuOpen && (
          <>
            <div
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 top-14 sm:top-15 bg-slate-900/40 backdrop-blur-xs z-40 lg:hidden"
              aria-hidden="true"
            />
            <div className="lg:hidden absolute top-full left-0 right-0 bg-white border-b border-[#dce8ec] px-4 pt-3.5 pb-6 space-y-3.5 shadow-2xl z-50 max-h-[calc(100vh-4rem)] overflow-y-auto animate-in slide-in-from-top-2">
              {/* Language Selector inside Mobile Menu */}
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#eef7f8] border border-[#dce8ec]">
              <span className="text-xs font-bold text-[#123b5d] flex items-center gap-2">
                <Globe className="w-4 h-4 text-[#159a87]" />
                <span>ভাষা / Language:</span>
              </span>
              <select
                value={lang}
                onChange={(e) => setLang(e.target.value)}
                className="py-1 px-2.5 text-xs font-semibold text-[#123b5d] bg-white border border-[#dce8ec] rounded-lg focus:ring-2 focus:ring-[#159a87]/30 shadow-xs cursor-pointer"
                aria-label="Choose language"
              >
                <option value="bn">বাংলা (BN)</option>
                <option value="hi">हिन्दी (HI)</option>
                <option value="en">English (EN)</option>
              </select>
            </div>

            {/* Mobile Nav Links */}
            <nav className="flex flex-col space-y-1">
              {navItems.map((item) => {
                const isInternalHash = item.path.startsWith('/#');
                if (isInternalHash) {
                  return (
                    <a
                      key={item.label}
                      href={item.path}
                      onClick={(e) => handleNavClick(e, item.path)}
                      className="px-3 py-2.5 text-sm font-semibold text-[#38566b] hover:bg-[#eef7f8] hover:text-[#159a87] rounded-xl transition-colors cursor-pointer"
                    >
                      {item.label}
                    </a>
                  );
                }
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.label}
                    to={item.path}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`px-3 py-2.5 text-sm font-semibold rounded-xl transition-colors ${
                      isActive ? 'bg-[#eef7f8] text-[#159a87] font-bold' : 'text-[#38566b] hover:bg-[#eef7f8] hover:text-[#159a87]'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            {/* Mobile Actions */}
            <div className="pt-3 border-t border-[#dce8ec] flex flex-col gap-2">
              {currentUser || currentDoctor ? (
                <>
                  {currentUser?.isAdmin && (
                    <Link to="/admin" onClick={() => setMobileMenuOpen(false)}>
                      <Button
                        variant="purpleOutline"
                        size="md"
                        className="w-full justify-center"
                        icon={ShieldCheck}
                      >
                        Admin Desk
                      </Button>
                    </Link>
                  )}
                  {currentDoctor && (
                    <Link
                      to={`/doctors/${currentDoctor.id}`}
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      <Button
                        variant="tealOutline"
                        size="md"
                        className="w-full justify-center"
                        icon={UserCheck}
                      >
                        {t('myProfile')} ({currentDoctorName})
                      </Button>
                    </Link>
                  )}
                  <Button
                    variant="dangerOutline"
                    size="md"
                    className="w-full justify-center"
                    icon={LogOut}
                    onClick={() => {
                      logout();
                      setMobileMenuOpen(false);
                    }}
                  >
                    {t('signOut')}
                  </Button>
                </>
              ) : (
                <>
                  <Link to="/login" onClick={() => setMobileMenuOpen(false)}>
                    <Button variant="outline" size="md" className="w-full justify-center" icon={LogIn}>
                      {t('signIn')}
                    </Button>
                  </Link>
                  <Link to="/register-doctor" onClick={() => setMobileMenuOpen(false)}>
                    <Button variant="primary" size="md" className="w-full justify-center" icon={Stethoscope}>
                      {t('doctorRegister')}
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </>
      )}
    </header>
    </>
  );
}
