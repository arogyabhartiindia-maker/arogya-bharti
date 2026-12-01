import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { useAuth } from '../hooks/useAuth';

export function DoctorCard({ doctor }) {
  const { lang, t } = useLanguage();
  const { isAdmin } = useAuth();

  const displayName = doctor.getDisplayName ? doctor.getDisplayName(lang) : doctor.displayName;
  const isVerified = Boolean(doctor?.isVerified || doctor?.verificationStatus === 'VERIFIED');

  return (
    <div className="bg-white rounded-xl border border-[#dce8ec] p-2 sm:p-2.5 flex flex-col items-center text-center group sm:w-32 shadow-[0_2px_10px_-3px_rgba(18,59,93,0.07)] hover:shadow-[0_12px_26px_-8px_rgba(18,59,93,0.16)] hover:border-[#159a87]/45 hover:-translate-y-0.5 transition-all duration-200">
      {/* Portrait Photo */}
      <div className="relative w-full aspect-square rounded-lg overflow-hidden bg-white border border-[#e6eff2]">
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
        {isVerified && (
          <span
            title={t('verifiedMember')}
            className="absolute bottom-1.5 right-1.5 w-5 h-5 rounded-full bg-white text-[#159a87] border border-[#dce8ec] shadow-xs flex items-center justify-center"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
          </span>
        )}
      </div>

      {/* Name */}
      <h3 className="mt-2 text-[11px] sm:text-xs font-bold text-[#123b5d] group-hover:text-[#159a87] transition-colors leading-snug line-clamp-2">
        {displayName}
      </h3>

      {/* View Profile link - ONLY visible if user is admin */}
      {isAdmin && (
        <Link
          to={`/doctors/${doctor.id}`}
          className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white border border-[#dce8ec] text-[10px] sm:text-[11px] font-bold text-[#159a87] hover:border-[#159a87] hover:bg-[#159a87] hover:text-white transition-colors"
        >
          <span>{t('viewProfile')}</span>
          <ArrowRight className="w-3 h-3" />
        </Link>
      )}
    </div>
  );
}
