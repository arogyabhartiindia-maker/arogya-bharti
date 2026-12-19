import { Link } from 'react-router-dom';
import { useLanguage } from '../hooks/useLanguage';
import { useAuth } from '../hooks/useAuth';
import { SOCIAL_LINKS } from './SocialIcons';

export function Footer() {
  const { t } = useLanguage();
  const { currentUser, currentDoctor } = useAuth();
  const isLoggedIn = Boolean(currentUser || currentDoctor);
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-[#0d2d46] text-[#d5e5ed] pt-12 sm:pt-16 pb-8 border-t border-[#123b5d]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 sm:gap-10">
          {/* Org details */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <img
                src="/logo.png"
                alt="Arogya Bharti Grameen Swasthya Parisheba Logo"
                className="w-10 h-10 object-contain shrink-0"
              />
              <h3 className="text-white font-extrabold text-base sm:text-lg leading-snug">
                {t('org')}
              </h3>
            </div>
            <p className="text-xs sm:text-sm text-[#bfd1dc] leading-relaxed max-w-sm">
              {t('footerDesc')}
            </p>
            <div className="pt-1">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#176b87]/40 border border-[#176b87] text-xs text-[#d9f0eb]">
                <span className="w-2 h-2 rounded-full bg-[#159a87]" />
                {t('topline')}
              </span>
            </div>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="text-[#159a87] font-bold text-xs uppercase tracking-wider mb-4">
              {t('quickLinks')}
            </h4>
            <ul className="space-y-2.5 text-xs sm:text-sm text-[#bfd1dc]">
              <li>
                <Link to="/doctors" className="hover:text-white hover:underline transition-colors">
                  {t('doctors')}
                </Link>
              </li>
              <li>
                <Link to="/events" className="hover:text-white hover:underline transition-colors">
                  {t('events')}
                </Link>
              </li>
              {!isLoggedIn && (
                <li>
                  <Link to="/register-doctor" className="hover:text-white hover:underline transition-colors">
                    {t('doctorRegister')}
                  </Link>
                </li>
              )}
              <li>
                <Link to="/about" className="hover:text-white hover:underline transition-colors">
                  {t('about')}
                </Link>
              </li>
              <li>
                <Link to="/organisation/national-committee" className="hover:text-white hover:underline transition-colors">
                  {t('navNationalCommittee')}
                </Link>
              </li>
              <li>
                <Link to="/organisation/state-committees" className="hover:text-white hover:underline transition-colors">
                  {t('navStateCommittees')}
                </Link>
              </li>
              <li>
                <Link to="/contact" className="hover:text-white hover:underline transition-colors">
                  {t('contact')}
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact details */}
          <div>
            <h4 className="text-[#159a87] font-bold text-xs uppercase tracking-wider mb-4">
              {t('contact')}
            </h4>
            <div className="space-y-2.5 text-xs sm:text-sm text-[#bfd1dc]">
              <p className="flex items-start gap-2">
                <span className="text-[#f2b84b] font-bold">✉</span>
                <span>arogyabhartiindia@gmail.com</span>
              </p>
              <p className="flex items-start gap-2">
                <span className="text-[#f2b84b] font-bold">📍</span>
                <span>{t('addressPlaceholder')}</span>
              </p>
              <p className="text-xs text-[#8aaabf] pt-2 leading-relaxed">
                {t('footerOffices')}
              </p>

              {/* Social Media Links */}
              <div className="pt-3">
                <span className="block text-[11px] font-bold uppercase tracking-wider text-[#159a87] mb-2.5">
                  {t('followUs')}
                </span>
                <div className="flex flex-wrap items-center gap-2.5">
                  {SOCIAL_LINKS.map(({ name, handle, href, color, Icon }) => (
                    <a
                      key={name}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={name}
                      title={`${name} (${handle})`}
                      className={`w-8 h-8 rounded-lg ${color} text-white flex items-center justify-center hover:opacity-90 hover:-translate-y-0.5 transition-all shadow-xs`}
                    >
                      <Icon className="w-4 h-4" />
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Disclaimer */}
        <div className="mt-10 pt-6 border-t border-white/10 text-[11px] sm:text-xs text-[#a9c0ce] leading-relaxed">
          <p>{t('disclaimer')}</p>
        </div>

        {/* Copyright */}
        <div className="mt-4 pt-4 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center gap-3 text-xs text-[#8aaabf] text-center sm:text-left">
          <p>© {currentYear} {t('org')}. {t('copyrightRights')}</p>
          <p>{t('footerBottomTag')}</p>
        </div>
      </div>
    </footer>
  );
}
