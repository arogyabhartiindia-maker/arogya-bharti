import { Link } from 'react-router-dom';
import { MapPin, Briefcase, Award, CheckCircle2, ArrowRight } from 'lucide-react';
import { useLanguage } from '../hooks/useLanguage';
import { useAuth } from '../hooks/useAuth';

export function DoctorCard({ doctor }) {
  const { lang, t } = useLanguage();
  const { currentUser, currentDoctor, isAdmin } = useAuth();

  const canViewFullInfo = Boolean(
    isAdmin ||
    currentUser?.isAdmin ||
    currentUser?.isSuperAdmin ||
    (currentUser?.doctorId && currentUser.doctorId === doctor?.id) ||
    (currentUser?.uid && currentUser.uid === doctor?.id) ||
    (currentDoctor?.id && currentDoctor.id === doctor?.id)
  );

  const displayName = doctor.getDisplayName ? doctor.getDisplayName(lang) : doctor.displayName;
  const specialization = doctor.getSpecialization ? doctor.getSpecialization(lang) : doctor.specialization;
  const location = doctor.getLocation ? doctor.getLocation(lang) : doctor.location;
  const experienceLabel = doctor.getExperienceLabel ? doctor.getExperienceLabel(lang) : doctor.experienceLabel;

  // Normal users: only show doctor's name and photo
  if (!canViewFullInfo) {
    return (
      <Link
        to={`/doctors/${doctor.id}`}
        className="bg-white rounded-2xl border border-[#dce8ec] overflow-hidden shadow-xs hover:shadow-xl hover:border-[#159a87]/40 transition-all duration-300 flex flex-col group"
      >
        <div className="relative aspect-square w-full overflow-hidden bg-[#eef7f8]">
          <img
            src={doctor.photo}
            alt={displayName}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            loading="lazy"
            onError={(e) => {
              e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                doctor.fullName || 'Doctor'
              )}&background=159a87&color=ffffff&size=256`;
            }}
          />
          {doctor.isActive && (
            <span
              className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-md bg-[#159a87] text-white text-[10px] font-bold shadow-xs flex items-center gap-1"
              title={t('verifiedMember')}
            >
              <CheckCircle2 className="w-3 h-3" />
              <span>Verified</span>
            </span>
          )}
        </div>
        <div className="p-3.5 text-center flex-1 flex flex-col justify-between">
          <h3 className="text-sm sm:text-base font-bold text-[#123b5d] group-hover:text-[#159a87] transition-colors truncate">
            {displayName}
          </h3>
          <div className="pt-2 text-xs font-bold text-[#159a87] inline-flex items-center justify-center gap-1 group-hover:translate-x-0.5 transition-transform">
            <span>{t('viewProfile')}</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
        </div>
      </Link>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-[#dce8ec] p-5 shadow-xs hover:shadow-xl hover:border-[#159a87]/50 transition-all duration-300 flex flex-col justify-between group">
      <div>
        {/* Header with Photo & Status */}
        <div className="flex items-start gap-4">
          <div className="relative shrink-0">
            <img
              src={doctor.photo}
              alt={displayName}
              className="w-16 h-16 rounded-2xl object-cover border-2 border-[#dce8ec] shadow-xs group-hover:scale-105 transition-transform"
              onError={(e) => {
                e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(doctor.fullName || 'Doctor')}&background=159a87&color=ffffff`;
              }}
            />
            {doctor.isActive && (
              <span
                className="absolute -bottom-1 -right-1 w-5 h-5 bg-[#159a87] text-white rounded-full flex items-center justify-center text-xs shadow-xs"
                title={t('verifiedMember')}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
              </span>
            )}
          </div>

          <div className="flex-1 min-w-0">
            <span className="inline-block px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded-md bg-[#eef7f8] text-[#176b87] border border-[#dce8ec] mb-1">
              {doctor.membershipId}
            </span>
            <h3 className="text-base font-bold text-[#123b5d] group-hover:text-[#159a87] transition-colors truncate">
              {displayName}
            </h3>
            <p className="text-xs text-[#159a87] font-semibold flex items-center gap-1 truncate">
              <Award className="w-3.5 h-3.5 shrink-0" />
              <span className="truncate">{specialization}</span>
            </p>
          </div>
        </div>

        {/* Details list */}
        <div className="mt-4 pt-3 border-t border-[#dce8ec]/70 space-y-2 text-xs text-[#607586]">
          <div className="flex items-center gap-2">
            <MapPin className="w-3.5 h-3.5 text-[#176b87] shrink-0" />
            <span className="truncate">{location}</span>
          </div>

          <div className="flex items-center gap-2">
            <Briefcase className="w-3.5 h-3.5 text-[#176b87] shrink-0" />
            <span>{experienceLabel}</span>
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="mt-4 pt-3 border-t border-[#dce8ec]">
        <Link
          to={`/doctors/${doctor.id}`}
          className="w-full inline-flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-[#eef7f8] text-[#123b5d] hover:bg-[#159a87] hover:text-white text-xs font-bold transition-all duration-200"
        >
          <span>{t('viewProfile')}</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}
