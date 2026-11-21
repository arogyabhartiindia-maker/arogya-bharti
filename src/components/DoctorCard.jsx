import { Link } from 'react-router-dom';
import { MapPin, Briefcase, Award, CheckCircle2, ArrowRight } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { useAuth } from '../hooks/useAuth';

export function DoctorCard({ doctor }) {
  const { lang, t } = useLanguage();
  const { isAdmin } = useAuth();

  const displayName = doctor.getDisplayName ? doctor.getDisplayName(lang) : doctor.displayName;
  const specialization = doctor.getSpecialization ? doctor.getSpecialization(lang) : doctor.specialization;
  const location = doctor.getLocation ? doctor.getLocation(lang) : doctor.location;
  const experienceLabel = doctor.getExperienceLabel ? doctor.getExperienceLabel(lang) : doctor.experienceLabel;

  return (
    <div className="bg-white rounded-2xl border border-[#dce8ec] p-3.5 sm:p-4 shadow-2xs hover:shadow-md hover:border-[#159a87]/40 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 group">
      {/* Left: Avatar + Core Doctor Info */}
      <div className="flex items-center gap-3.5 sm:gap-4 min-w-0 flex-1">
        <div className="relative shrink-0">
          <img
            src={doctor.photo}
            alt={displayName}
            className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl object-cover border-2 border-[#dce8ec] bg-[#eef7f8] shadow-2xs group-hover:scale-105 transition-transform"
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

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 mb-0.5">
            <h3 className="text-sm sm:text-base font-bold text-[#123b5d] group-hover:text-[#159a87] transition-colors truncate">
              {displayName}
            </h3>
            {isAdmin && doctor.membershipId && (
              <span className="px-1.5 py-0.5 rounded-md bg-[#eef7f8] text-[#176b87] border border-[#dce8ec] text-[10px] font-bold">
                {doctor.membershipId}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#607586]">
            {specialization && (
              <span className="inline-flex items-center gap-1 text-[#159a87] font-semibold">
                <Award className="w-3.5 h-3.5 shrink-0" />
                <span className="truncate">{specialization}</span>
              </span>
            )}
            {location && (
              <span className="inline-flex items-center gap-1 truncate">
                <MapPin className="w-3.5 h-3.5 text-[#176b87] shrink-0" />
                <span className="truncate">{location}</span>
              </span>
            )}
            {isAdmin && experienceLabel && (
              <span className="inline-flex items-center gap-1 hidden md:inline-flex">
                <Briefcase className="w-3.5 h-3.5 text-[#176b87] shrink-0" />
                <span>{experienceLabel}</span>
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Right: View Profile button - ONLY visible if user is admin */}
      {isAdmin && (
        <div className="sm:self-center shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-[#dce8ec]/70">
          <Link
            to={`/doctors/${doctor.id}`}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#eef7f8] text-[#123b5d] hover:bg-[#159a87] hover:text-white text-xs font-bold transition-all duration-200 cursor-pointer shadow-2xs"
          >
            <span>{t('viewProfile')}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}
