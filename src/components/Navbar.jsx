import { useState, useEffect, useRef } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Menu,
  X,
  Globe,
  UserCheck,
  Stethoscope,
  LogIn,
  LogOut,
  ShieldCheck,
  ChevronDown,
  Mail,
  Phone,
  Megaphone,
} from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { useAuth } from '../hooks/useAuth';
import { useNoticeTicker, normalizeTickerItems, buildMarqueeItems } from '../hooks/useNoticeTicker';
import { Button } from './Button';

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState(null);
  const [mobileAccordion, setMobileAccordion] = useState(null);
  const { lang, setLang, t } = useLanguage();
  const { currentUser, currentDoctor, logout } = useAuth();
  const isLoggedIn = Boolean(currentUser || currentDoctor);
  const { noticeSettings } = useNoticeTicker();
  const tickerMarqueeItems = buildMarqueeItems(normalizeTickerItems(noticeSettings));
  const location = useLocation();
  const navRef = useRef(null);

  // Close menus on route change
  useEffect(() => {
    setOpenDropdown(null);
    setMobileMenuOpen(false);
  }, [location.pathname]);

  // Close desktop dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) {
        setOpenDropdown(null);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const navMenus = [
    {
      id: 'home',
      label: t('home'),
      path: '/',
    },
    {
      id: 'about',
      label: t('navAbout'),
      matchPrefix: ['/about', '/philosophy', '/leadership'],
      children: [
        { label: t('navAboutOrg'), path: '/about' },
        { label: t('navPhilosophy'), path: '/philosophy' },
        { label: t('navLeadership'), path: '/leadership' },
      ],
    },
    {
      id: 'organisation',
      label: t('navOrganisation'),
      matchPrefix: ['/organisation'],
      children: [
        { label: t('navNationalCommittee'), path: '/organisation/national-committee' },
        { label: t('navStateCommittees'), path: '/organisation/state-committees' },
        { label: t('navDistrictCommittees'), path: '/organisation/district-committees' },
        { label: t('navBlockCommittees'), path: '/organisation/block-committees' },
      ],
    },
    {
      id: 'membership',
      label: t('navMembership'),
      matchPrefix: ['/doctors', '/register-doctor', '/login'],
      children: [
        { label: t('navDoctorsDirectory'), path: '/doctors' },
        ...(isLoggedIn
          ? [
              ...(currentDoctor
                ? [{ label: t('myProfile'), path: `/doctors/${currentDoctor.id}` }]
                : []),
              ...(currentUser?.isAdmin
                ? [{ label: 'Admin Desk', path: '/admin' }]
                : []),
            ]
          : [
              { label: t('doctorRegister'), path: '/register-doctor' },
              { label: t('signIn'), path: '/login' },
            ]),
      ],
    },
    {
      id: 'media',
      label: t('navMediaCoverage'),
      matchPrefix: ['/events', '/media'],
      children: [
        { label: t('events'), path: '/events' },
        { label: t('navMediaGallery'), path: '/media/gallery' },
        { label: t('navVideoGallery'), path: '/media/videos' },
      ],
    },
    {
      id: 'downloads',
      label: t('navDownloads'),
      path: '/downloads',
    },
    {
      id: 'contact',
      label: t('contact'),
      path: '/contact',
    },
  ];

  const isMenuActive = (item) => {
    if (item.path) {
      return item.path === '/'
        ? location.pathname === '/'
        : location.pathname.startsWith(item.path);
    }
    if (item.matchPrefix) {
      return item.matchPrefix.some((prefix) => location.pathname.startsWith(prefix));
    }
    return false;
  };

  return (
    <div ref={navRef} className="sticky top-0 z-50 w-full">
      {/* 1. Top Organization Brand & Utility Header */}
      <div className="hidden lg:block w-full bg-white border-b border-[#dce8ec]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-6">
          {/* Left: Official Logo + Organization Name & Tagline */}
          <Link to="/" className="flex items-center gap-3.5 group focus:outline-hidden">
            <img
              src="/logo.png"
              alt="Arogya Bharti Grameen Swasthya Parisheba Logo"
              className="w-12 h-12 object-contain shrink-0 group-hover:scale-105 transition-transform"
            />
            <div>
              <h1 className="text-xl xl:text-2xl font-black text-[#123b5d] tracking-tight leading-tight group-hover:text-[#159a87] transition-colors">
                {t('org')}
              </h1>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#159a87] mt-0.5">
                {t('topline')}
              </p>
            </div>
          </Link>

          {/* Right: Support Info + Admin Desk / Language / Sign Out Line */}
          <div className="flex flex-col items-end gap-2">
            {/* Top utility row: Email & Support Desk */}
            <div className="flex items-center gap-3 text-xs text-[#607586]">
              <Link
                to="/contact"
                className="inline-flex items-center gap-1.5 font-semibold text-[#123b5d] hover:text-[#159a87] transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-[#159a87]" />
                <span>arogyabhartiindia@gmail.com</span>
              </Link>
              <span className="text-[#dce8ec]">|</span>
              <Link
                to="/contact"
                className="inline-flex items-center gap-1.5 font-semibold text-[#123b5d] hover:text-[#159a87] transition-colors"
              >
                <Phone className="w-3.5 h-3.5 text-[#159a87]" />
                <span>{t('topright')}</span>
              </Link>
            </div>

            {/* Second utility row: Language Selector + Admin Desk + Profile + Modern Sign Out */}
            <div className="flex items-center gap-2">
              {/* Language Selector */}
              <div className="relative flex items-center">
                <Globe className="w-3.5 h-3.5 text-[#123b5d] absolute left-2.5 pointer-events-none" />
                <select
                  value={lang}
                  onChange={(e) => setLang(e.target.value)}
                  className="pl-7 pr-2.5 py-1.5 text-xs font-semibold text-[#123b5d] bg-[#eef7f8] border border-[#dce8ec] rounded-xl hover:border-[#159a87] focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 transition-all cursor-pointer"
                  aria-label="Choose language"
                >
                  <option value="bn">বাংলা (BN)</option>
                  <option value="hi">हिन्दी (HI)</option>
                  <option value="en">English (EN)</option>
                </select>
              </div>

              {currentUser || currentDoctor ? (
                <>
                  {currentUser?.isAdmin && (
                    <Link
                      to="/admin"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-[#123b5d] bg-[#eef7f8] hover:bg-[#123b5d] hover:text-white border border-[#dce8ec] hover:border-[#123b5d] shadow-2xs transition-all duration-200 active:scale-[0.98]"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0 text-[#159a87] group-hover:text-white" />
                      <span>Admin Desk</span>
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => logout()}
                    title={t('signOut')}
                    aria-label={t('signOut')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-[#38566b] bg-[#f1f5f9] hover:bg-rose-50 hover:text-rose-600 border border-[#dce8ec] hover:border-rose-200 transition-all duration-200 cursor-pointer active:scale-[0.98]"
                  >
                    <LogOut className="w-3.5 h-3.5 shrink-0" />
                    <span>{t('signOut')}</span>
                  </button>
                </>
              ) : (
                <Link to="/login">
                  <Button variant="outline" size="sm" icon={LogIn}>
                    {t('signIn')}
                  </Button>
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* 2. Main Navigation Bar */}
      <header className="relative z-50 w-full bg-[#123b5d] text-white shadow-md border-b border-[#0d2d46]">
        <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-12 sm:h-14 lg:h-12">
            {/* Mobile (< lg): Logo + Org Name on Left */}
            <div className="lg:hidden flex items-center min-w-0 flex-1 mr-1.5 sm:mr-2">
              <Link to="/" className="flex items-center gap-1.5 sm:gap-2.5 min-w-0 group">
                <img
                  src="/logo.png"
                  alt="Arogya Bharti Grameen Swasthya Parisheba Logo"
                  className="w-6 h-6 sm:w-8 sm:h-8 object-contain shrink-0 bg-white rounded-md p-0.5"
                />
                <span className="text-[12.5px] min-[380px]:text-[13.5px] sm:text-base font-extrabold sm:font-black text-white tracking-tight leading-[1.15]">
                  {t('org')}
                </span>
              </Link>
            </div>

            {/* Desktop (>= lg): Dark Bar with Flush Teal Hover/Active Dropdowns */}
            <nav className="hidden lg:flex items-center h-full">
              {navMenus.map((item) => {
                const active = isMenuActive(item);
                const isOpen = openDropdown === item.id;

                if (!item.children) {
                  return (
                    <Link
                      key={item.id}
                      to={item.path}
                      className={`h-full flex items-center px-3.5 xl:px-4 text-[12px] xl:text-[13px] font-bold uppercase tracking-wide whitespace-nowrap transition-colors ${
                        active
                          ? 'bg-[#159a87] text-white'
                          : 'text-white/95 hover:bg-[#159a87] hover:text-white'
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                }

                return (
                  <div
                    key={item.id}
                    className="relative h-full"
                    onMouseEnter={() => setOpenDropdown(item.id)}
                    onMouseLeave={() => setOpenDropdown(null)}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenDropdown(isOpen ? null : item.id)}
                      className={`h-full flex items-center gap-1 px-3.5 xl:px-4 text-[12px] xl:text-[13px] font-bold uppercase tracking-wide whitespace-nowrap transition-colors cursor-pointer ${
                        isOpen || active
                          ? 'bg-[#159a87] text-white'
                          : 'text-white/95 hover:bg-[#159a87] hover:text-white'
                      }`}
                      aria-expanded={isOpen}
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        className={`w-3.5 h-3.5 transition-transform duration-150 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>

                    {/* Flush Dropdown Panel */}
                    {isOpen && (
                      <div className="absolute left-0 top-full min-w-[235px] bg-[#159a87] text-white shadow-xl border-t border-white/15 z-50">
                        {item.children.map((sub) => {
                          const subActive = location.pathname === sub.path;
                          return (
                            <Link
                              key={sub.path}
                              to={sub.path}
                              onClick={() => setOpenDropdown(null)}
                              className={`block px-4 py-2.5 text-[13px] font-semibold border-b border-white/15 last:border-b-0 transition-colors ${
                                subActive
                                  ? 'bg-[#0e7c6c] text-white font-bold'
                                  : 'text-white/95 hover:bg-[#0e7c6c] hover:text-white'
                              }`}
                            >
                              {sub.label}
                            </Link>
                          );
                        })}
                      </div>
                    )}
                  </div>
                );
              })}
            </nav>

            {/* Desktop (>= lg): Right-side Highlighted CTA Button (matching reference style) */}
            <div className="hidden lg:flex items-center h-full">
              {currentDoctor ? (
                <Link
                  to={`/doctors/${currentDoctor.id}`}
                  className="h-9 px-4 rounded-md bg-[#f2b84b] hover:bg-[#e5a835] text-[#123b5d] text-xs font-black uppercase tracking-wide inline-flex items-center gap-1.5 shadow-xs transition-colors whitespace-nowrap"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>{t('myProfile')}</span>
                </Link>
              ) : currentUser?.isAdmin ? (
                <Link
                  to="/admin"
                  className="h-9 px-4 rounded-md bg-[#f2b84b] hover:bg-[#e5a835] text-[#123b5d] text-xs font-black uppercase tracking-wide inline-flex items-center gap-1.5 shadow-xs transition-colors whitespace-nowrap"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  <span>Admin Desk</span>
                </Link>
              ) : !isLoggedIn ? (
                <Link
                  to="/register-doctor"
                  className="h-9 px-4 rounded-md bg-[#f2b84b] hover:bg-[#e5a835] text-[#123b5d] text-xs font-black uppercase tracking-wide inline-flex items-center gap-1.5 shadow-xs transition-colors whitespace-nowrap"
                >
                  <Stethoscope className="w-3.5 h-3.5" />
                  <span>{t('doctorRegister')}</span>
                </Link>
              ) : null}
            </div>

            {/* Mobile (< lg): Hamburger Button */}
            <div className="lg:hidden flex items-center shrink-0">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-1.5 sm:p-2 rounded-lg border border-white/20 text-white hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Toggle navigation"
              >
                {mobileMenuOpen ? <X className="w-4 h-4 sm:w-5 sm:h-5" /> : <Menu className="w-4 h-4 sm:w-5 sm:h-5" />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Drawer Menu & Overlay */}
        {mobileMenuOpen && (
          <>
            <div
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 top-14 bg-slate-900/50 backdrop-blur-xs z-40 lg:hidden"
              aria-hidden="true"
            />
            <div className="lg:hidden absolute top-full left-0 right-0 bg-white text-[#183247] border-b border-[#dce8ec] px-4 pt-3.5 pb-6 space-y-3 shadow-2xl z-50 max-h-[calc(100vh-3.5rem)] overflow-y-auto">
              {/* Language Selector */}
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

              {/* Mobile Nav Links with Accordions */}
              <nav className="flex flex-col space-y-1.5">
                {navMenus.map((item) => {
                  if (!item.children) {
                    const active = isMenuActive(item);
                    return (
                      <Link
                        key={item.id}
                        to={item.path}
                        onClick={() => setMobileMenuOpen(false)}
                        className={`flex items-center justify-between px-3.5 py-2.5 text-sm font-bold rounded-xl border transition-all duration-150 active:scale-[0.99] ${
                          active
                            ? 'bg-gradient-to-r from-[#159a87] to-[#176b87] text-white border-transparent shadow-sm'
                            : 'bg-[#fbfdfd] text-[#123b5d] border-[#dce8ec]/70 hover:bg-[#eef7f8] hover:border-[#159a87]/40 hover:text-[#159a87]'
                        }`}
                      >
                        <span>{item.label}</span>
                      </Link>
                    );
                  }

                  const expanded = mobileAccordion === item.id;
                  const active = isMenuActive(item);

                  return (
                    <div key={item.id} className="rounded-xl">
                      <button
                        type="button"
                        onClick={() => setMobileAccordion(expanded ? null : item.id)}
                        className={`w-full flex items-center justify-between px-3.5 py-2.5 text-sm font-bold rounded-xl border transition-all duration-150 cursor-pointer active:scale-[0.99] ${
                          active
                            ? 'bg-gradient-to-r from-[#159a87] to-[#176b87] text-white border-transparent shadow-sm'
                            : expanded
                            ? 'bg-[#eef7f8] text-[#159a87] border-[#159a87]/30'
                            : 'bg-[#fbfdfd] text-[#123b5d] border-[#dce8ec]/70 hover:bg-[#eef7f8] hover:border-[#159a87]/40'
                        }`}
                      >
                        <span>{item.label}</span>
                        <span
                          className={`w-6 h-6 rounded-lg flex items-center justify-center transition-colors ${
                            active
                              ? 'bg-white/20 text-white'
                              : expanded
                              ? 'bg-[#159a87]/15 text-[#159a87]'
                              : 'bg-slate-100 text-[#607586]'
                          }`}
                        >
                          <ChevronDown
                            className={`w-3.5 h-3.5 transition-transform duration-200 ${
                              expanded ? 'rotate-180' : ''
                            }`}
                          />
                        </span>
                      </button>
                      {expanded && (
                        <div className="mt-1.5 ml-3 pl-3 border-l-2 border-[#159a87]/30 space-y-1">
                          {item.children.map((sub) => (
                            <Link
                              key={sub.path}
                              to={sub.path}
                              onClick={() => setMobileMenuOpen(false)}
                              className={`block px-3 py-2 text-xs sm:text-sm font-semibold rounded-xl transition-all duration-150 ${
                                location.pathname === sub.path
                                  ? 'bg-[#159a87] text-white shadow-xs'
                                  : 'text-[#38566b] hover:bg-[#eef7f8] hover:text-[#159a87]'
                              }`}
                            >
                              {sub.label}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </nav>

              {/* Mobile Auth & CTA Actions */}
              <div className="pt-3.5 border-t border-[#dce8ec] flex flex-col gap-2.5">
                {currentUser || currentDoctor ? (
                  <>
                    {currentUser?.isAdmin && (
                      <Link
                        to="/admin"
                        onClick={() => setMobileMenuOpen(false)}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-[#123b5d] bg-[#eef7f8] hover:bg-[#123b5d] hover:text-white border border-[#dce8ec] shadow-2xs transition-all duration-200 active:scale-[0.98]"
                      >
                        <ShieldCheck className="w-4 h-4 text-[#159a87]" />
                        <span>Admin Desk</span>
                      </Link>
                    )}
                    {currentDoctor && (
                      <Link
                        to={`/doctors/${currentDoctor.id}`}
                        onClick={() => setMobileMenuOpen(false)}
                        className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-[#159a87] to-[#176b87] shadow-sm hover:opacity-95 transition-all duration-200 active:scale-[0.98]"
                      >
                        <UserCheck className="w-4 h-4" />
                        <span>{t('myProfile')}</span>
                      </Link>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        logout();
                        setMobileMenuOpen(false);
                      }}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-rose-600 bg-rose-50/80 hover:bg-rose-600 hover:text-white border border-rose-200/80 hover:border-rose-600 transition-all duration-200 cursor-pointer active:scale-[0.98]"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>{t('signOut')}</span>
                    </button>
                  </>
                ) : (
                  <>
                    <Link
                      to="/login"
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-[#123b5d] bg-[#f4f8f9] hover:bg-[#eef7f8] border border-[#dce8ec] hover:border-[#159a87] transition-all duration-200 active:scale-[0.98]"
                    >
                      <LogIn className="w-4 h-4 text-[#159a87]" />
                      <span>{t('signIn')}</span>
                    </Link>
                    <Link
                      to="/register-doctor"
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-gradient-to-r from-[#123b5d] via-[#176b87] to-[#159a87] shadow-sm hover:opacity-95 transition-all duration-200 active:scale-[0.98]"
                    >
                      <Stethoscope className="w-4 h-4" />
                      <span>{t('doctorRegister')}</span>
                    </Link>
                  </>
                )}
              </div>
            </div>
          </>
        )}
      </header>

      {/* 3. Fixed Scrolling Notice Bar (Home Page) */}
      {location.pathname === '/' && tickerMarqueeItems.length > 0 && (
        <div className="relative z-30 w-full bg-gradient-to-r from-[#123b5d] via-[#176b87] to-[#159a87] text-white border-b border-white/15 shadow-xs">
          <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2 flex items-center gap-3 overflow-hidden">
            <span
              className="inline-flex items-center justify-center p-1.5 rounded-md bg-white/15 text-[#f2b84b] shrink-0"
              aria-label="Announcement"
            >
              <Megaphone className="w-3.5 h-3.5" />
            </span>
            <div className="flex-1 overflow-hidden">
              <div className="animate-notice-marquee text-xs sm:text-sm font-semibold whitespace-nowrap">
                {[0, 1].map((half) => (
                  <div key={half} className="flex shrink-0 items-center" aria-hidden={half === 1}>
                    {tickerMarqueeItems.map((item, i) => (
                      <span key={i} className="inline-flex items-center gap-8 pr-8">
                        <span>{item}</span>
                        <span className="text-[#f2b84b]/80" aria-hidden="true">•</span>
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
