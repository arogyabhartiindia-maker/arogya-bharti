import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { useAuth } from '../hooks/useAuth';

export function DoctorCard({ doctor }) {
  const { lang, t } = useLanguage();
  const { isAdmin } = useAuth();

  const displayName = doctor.getDisplayName ? doctor.getDisplayName(lang) : doctor.displayName;

  return (
    <div className="flex flex-col items-center text-center group">
      {/* Portrait Photo */}
      <div className="w-full aspect-square rounded-xl overflow-hidden bg-[#eef7f8] border border-[#dce8ec] shadow-xs">
        <img
          src={doctor.photo}
          alt={displayName}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
          onError={(e) => {
            e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
              doctor.fullName || 'Doctor'
            )}&background=159a87&color=ffffff&size=256`;
          }}
        />
      </div>

      {/* Name */}
      <h3 className="mt-2.5 text-sm sm:text-base font-semibold text-[#123b5d] group-hover:text-[#159a87] transition-colors leading-snug line-clamp-2">
        {displayName}
      </h3>

      {/* View Profile link - ONLY visible if user is admin */}
      {isAdmin && (
        <Link
          to={`/doctors/${doctor.id}`}
          className="mt-1.5 inline-flex items-center gap-1 text-xs font-bold text-[#159a87] hover:underline"
        >
          <span>{t('viewProfile')}</span>
          <ArrowRight className="w-3 h-3" />
        </Link>
      )}
    </div>
  );
}
