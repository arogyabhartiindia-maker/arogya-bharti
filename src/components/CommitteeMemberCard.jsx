import { useState, useEffect } from 'react';
import { fetchDoctorById } from '../hooks/useDoctors';
import { useLanguage } from '../hooks/useLanguage';
import { DoctorModel } from '../models/DoctorModel';

/**
 * Displays a committee person card with a left portrait frame and right details panel
 * (Designation header, Name, Address, Phone, Email) following the website theme.
 */
export function CommitteeMemberCard({ member }) {
  const { lang } = useLanguage();
  const [linkedDoctor, setLinkedDoctor] = useState(null);

  useEffect(() => {
    let active = true;
    const needsLookup =
      Boolean(member.doctorId) &&
      (!member.name || !member.photo || !member.phone || !member.address);

    if (!needsLookup) {
      setLinkedDoctor(null);
      return () => {
        active = false;
      };
    }

    fetchDoctorById(member.doctorId)
      .then((docModel) => {
        if (active) setLinkedDoctor(docModel);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [member.doctorId, member.name, member.photo, member.phone, member.address]);

  const resolvedName = DoctorModel.stripDoctorPrefix(member.name || linkedDoctor?.fullName || '');
  const resolvedPhoto =
    member.photo ||
    linkedDoctor?.photo ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(
      resolvedName || 'Member'
    )}&background=159a87&color=ffffff&size=256`;

  const resolvedPhone = member.phone || linkedDoctor?.phone || '';
  const resolvedEmail = member.email || linkedDoctor?.email || '';
  const resolvedAddress =
    (linkedDoctor?.getFormattedPermanentAddress
      ? linkedDoctor.getFormattedPermanentAddress(lang)
      : '') ||
    (linkedDoctor?.getFormattedChamberAddress
      ? linkedDoctor.getFormattedChamberAddress(lang)
      : '') ||
    member.address ||
    [member.block, member.district, member.state].filter(Boolean).join(', ');

  return (
    <div className="bg-white rounded-2xl border border-[#dce8ec] shadow-xs p-3 sm:p-5 flex flex-row gap-3 sm:gap-6 items-stretch hover:border-[#159a87]/60 transition-colors">
      {/* Left: Framed Portrait */}
      <div className="w-24 sm:w-44 md:w-48 aspect-square rounded-xl overflow-hidden bg-[#eef7f8] border border-[#dce8ec] shrink-0 self-start sm:self-stretch">
        <img
          src={resolvedPhoto}
          alt={resolvedName}
          className="w-full h-full object-cover"
          loading="lazy"
          onError={(e) => {
            e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
              resolvedName || 'Member'
            )}&background=159a87&color=ffffff&size=256`;
          }}
        />
      </div>

      {/* Right: Designation & Contact Details */}
      <div className="flex-1 bg-[#fbfdfd] rounded-xl border border-[#dce8ec]/90 p-3 sm:p-5 flex flex-col justify-center min-w-0">
        <div className="flex items-center gap-1.5 sm:gap-2 pb-1.5 sm:pb-2.5 mb-2 sm:mb-3 border-b-2 border-[#159a87]/75">
          <img
            src="/logo.png"
            alt=""
            className="w-4 h-4 sm:w-5 sm:h-5 object-contain shrink-0"
          />
          <span className="text-xs sm:text-base font-black uppercase tracking-wide text-[#159a87] truncate">
            {member.designation}
          </span>
        </div>

        <h3 className="text-sm sm:text-lg font-extrabold text-[#123b5d] mb-1.5 sm:mb-2.5">
          {resolvedName}
        </h3>

        <div className="space-y-1 sm:space-y-1.5 text-[11px] sm:text-sm text-[#38566b]">
          <p className="leading-snug sm:leading-relaxed">
            <strong className="font-semibold text-[#123b5d]">Address :</strong>{' '}
            <span>{resolvedAddress || '—'}</span>
          </p>
          <p>
            <strong className="font-semibold text-[#123b5d]">Phone :</strong>{' '}
            <span>{resolvedPhone || '—'}</span>
          </p>
          <p className="break-all">
            <strong className="font-semibold text-[#123b5d]">Email Id :</strong>{' '}
            <span>{resolvedEmail || '—'}</span>
          </p>
        </div>
      </div>
    </div>
  );
}
