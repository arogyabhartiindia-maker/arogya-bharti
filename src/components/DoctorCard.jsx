import { Link } from 'react-router-dom';
import { MapPin, Briefcase, Award, CheckCircle2, ArrowRight } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { useAuth } from '../hooks/useAuth';

export function DoctorCard({ doctor }) {
  const { lang, t } = useLanguage();
  const { isAdmin } = useAuth();

  const displayName = doctor.getDisplayName ? doctor.getDisplayName(lang) : doctor.displayName;

  return (
    <div className="bg-white rounded-2xl border border-[#dce8ec] p-5 shadow-2xs hover:shadow-md hover:border-[#159a87]/40 transition-all flex flex-col items-center text-center gap-3 group">
      {/* Avatar */}
      <div className="relative shrink-0">
        <img
          src={doctor.photo}
          alt={displayName}
          className="w-20 h-20 rounded-2xl object-cover border-2 border-[#dce8ec] bg-[#eef7f8] shadow-2xs group-hover:scale-105 transition-transform"
          loading="lazy"
          onError={(e) => {
            e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
              doctor.fullName || 'Doctor'
            )}&background=159a87&color=ffffff&size=256`;
          }}
        />
        {doctor.isActive && (
          <span
            className="absolute -bottom-1 -right-1 w-5 h-5 bg-[#159a87] text-white rounded-full flex items-center justify-center text-[10px] shadow-xs border-2 border-white"
            title={t('verifiedMember')}
          >
            <CheckCircle2 className="w-3 h-3" />
          </span>
        )}
      </div>

      {/* Name */}
      <h3 className="text-sm sm:text-base font-bold text-[#123b5d] group-hover:text-[#159a87] transition-colors line-clamp-2">
        {displayName}
      </h3>

      {/* View Profile button - ONLY visible if user is admin */}
      {isAdmin && (
        <div className="w-full pt-2 border-t border-[#dce8ec]/70">
          <Link
            to={`/doctors/${doctor.id}`}
            className="w-full inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#eef7f8] text-[#123b5d] hover:bg-[#159a87] hover:text-white text-xs font-bold transition-all duration-200 cursor-pointer shadow-2xs"
          >
            <span>{t('viewProfile')}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}
