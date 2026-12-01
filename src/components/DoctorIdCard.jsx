export function DoctorIdCard({ doctor }) {
  if (!doctor) return null;

  const rawName = String(doctor.fullName || doctor.name || '').trim();
  // Strip honorific prefixes like "Mr.", "Mrs.", "Ms." before prepending "Dr."
  const strippedHonorific = rawName.replace(/^(mr\.?|mrs\.?|ms\.?|shri|sri)\s+/i, '').trim();
  const displayName = strippedHonorific
    ? /^dr\.?\s/i.test(strippedHonorific)
      ? strippedHonorific
      : `Dr. ${strippedHonorific}`
    : 'Dr. Practitioner';

  // Address fields in English
  const at = doctor.permanentAddress?.at || doctor.chamberAddress?.at || '';
  const po = doctor.permanentAddress?.po || doctor.chamberAddress?.po || '';
  const ps = doctor.permanentAddress?.ps || doctor.chamberAddress?.ps || '';
  const dist = doctor.permanentAddress?.dist || doctor.chamberAddress?.dist || doctor.district || '';
  const pin = doctor.permanentAddress?.pin || doctor.chamberAddress?.pin || '';
  const mob = doctor.phone || '';
  const bloodGroup = doctor.bloodGroup || 'O+';
  const membershipId = doctor.membershipId || '';
  const photo = doctor.photo || doctor.avatarUrl;

  return (
    <div
      id="printable-doctor-card"
      className="print-doctor-card relative overflow-hidden bg-white text-slate-900 border border-slate-300 rounded-[4px] select-none flex flex-col justify-between"
      style={{
        width: '85.6mm',
        height: '54mm',
        maxWidth: '85.6mm',
        maxHeight: '54mm',
        boxSizing: 'border-box',
        backgroundColor: '#ffffff',
        fontFamily: 'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      }}
    >
      {/* Subtle Logo Watermark */}
      <img
        src="/logo.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 w-[28mm] h-[28mm] object-contain opacity-[0.055]"
      />

      {/* 1. Top Slim Brand Accent Bar (Emerald -> Teal -> Saffron) */}
      <div
        className="w-full h-[1.4mm] shrink-0 flex"
      >
        <div className="flex-1 h-full bg-[#123b5d]" style={{ backgroundColor: '#123b5d' }} />
        <div className="flex-1 h-full bg-[#159a87]" style={{ backgroundColor: '#159a87' }} />
        <div className="w-[18mm] h-full bg-[#e67e22]" style={{ backgroundColor: '#e67e22' }} />
      </div>

      {/* 2. White Header with Emblem, Org Name & Identity Card Pill */}
      <div className="relative z-10 px-2.5 pt-1 pb-1 bg-white border-b border-slate-200 flex items-center justify-between gap-1.5 shrink-0">
        <div className="flex items-center gap-1.5 min-w-0">
          <img
            src="/logo.png"
            alt="Arogya Bharti Logo"
            className="w-[6.2mm] h-[6.2mm] object-contain shrink-0"
          />
          <div className="min-w-0">
            <h1 className="text-[7.5px] font-black uppercase tracking-tight text-[#123b5d] leading-none truncate">
              Arogya Bharti Swasthya Parishebak
            </h1>
            <p className="text-[5px] font-bold uppercase tracking-wider text-[#159a87] leading-none mt-[1.5px]">
              India • Community Healthcare Network
            </p>
          </div>
        </div>

        <span
          className="shrink-0 bg-[#123b5d] text-white text-[5.8px] font-extrabold uppercase px-1.5 py-[2px] rounded-[2px] tracking-wider leading-none"
          style={{ backgroundColor: '#123b5d', color: '#ffffff' }}
        >
          IDENTITY CARD
        </span>
      </div>

      {/* 3. Sub-header Strip: Reg. No. & Membership ID */}
      <div className="relative z-10 px-2.5 py-[2px] bg-slate-50/80 border-b border-slate-100 flex items-center justify-between text-[6.5px] font-bold text-slate-700 shrink-0 leading-none">
        <span>Reg. No. : </span>
        {membershipId && (
          <span className="font-extrabold text-[#123b5d] tracking-wide">
            ID: {membershipId}
          </span>
        )}
      </div>

      {/* 4. Main Content: Left Photo + Blood Group | Right Name + Details + Signature */}
      <div className="relative z-10 px-2.5 py-1.5 flex items-stretch gap-2.5 flex-1 min-h-0">
        {/* Left Column: Portrait & Blood Group Badge */}
        <div className="w-[21mm] shrink-0 flex flex-col items-center justify-between gap-1">
          <div className="w-full flex-1 min-h-0 p-[1.5px] bg-white border border-slate-300 rounded-[3px] shadow-2xs overflow-hidden flex items-center justify-center">
            <img
              src={photo}
              alt={displayName}
              className="w-full h-full object-cover rounded-[2px]"
              onError={(e) => {
                e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                  strippedHonorific || 'Doctor'
                )}&background=159a87&color=ffffff&size=256`;
              }}
            />
          </div>

          {/* Compact Blood Group Pill */}
          <div className="w-full border border-rose-500 rounded-[2.5px] overflow-hidden flex items-center bg-white shrink-0">
            <div
              className="bg-rose-600 text-white font-bold text-[4.8px] uppercase px-1 py-[1.5px] leading-none tracking-tight flex-1 text-center"
              style={{ backgroundColor: '#e11d48', color: '#ffffff' }}
            >
              Blood Grp
            </div>
            <div className="bg-white text-rose-600 font-black text-[7.5px] px-1.5 py-[1px] leading-none text-center">
              {bloodGroup}
            </div>
          </div>
        </div>

        {/* Right Column: Name, Details & Signature */}
        <div className="flex-1 min-w-0 flex flex-col">
          {/* Doctor Name */}
          <div className="pb-0.5 border-b border-slate-200/80 shrink-0">
            <h2 className="text-[10px] font-black text-[#123b5d] leading-tight truncate tracking-tight">
              {displayName}
            </h2>
          </div>

          {/* Address & Contact Details starting immediately after Name */}
          <div className="mt-1 text-[6.5px] leading-[1.28] text-slate-800 space-y-[1px]">
            <div className="break-words">
              <span className="font-semibold text-slate-500">At : </span>
              <span className="font-bold text-[#123b5d]">{at || '—'}</span>
            </div>
            <div className="break-words">
              <span className="font-semibold text-slate-500">P.O. : </span>
              <span className="font-bold text-[#123b5d]">{po || '—'}</span>
            </div>
            <div className="break-words">
              <span className="font-semibold text-slate-500">P.S. : </span>
              <span className="font-bold text-[#123b5d]">{ps || '—'}</span>
            </div>
            <div className="break-words">
              <span className="font-semibold text-slate-500">Dist. : </span>
              <span className="font-bold text-[#123b5d]">{dist || '—'}</span>
            </div>
            <div className="flex items-center gap-3 flex-wrap">
              <div>
                <span className="font-semibold text-slate-500">PIN : </span>
                <span className="font-bold text-[#123b5d]">{pin || '—'}</span>
              </div>
              <div>
                <span className="font-semibold text-slate-500">Mob. : </span>
                <span className="font-extrabold text-[#159a87]">{mob || '—'}</span>
              </div>
            </div>
          </div>

          {/* District Secretary Signature after Details */}
          <div className="mt-auto pt-1 flex justify-end shrink-0">
            <div className="text-center flex flex-col items-center">
              <svg
                className="w-13 h-3 text-slate-800"
                viewBox="0 0 100 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
              >
                <path d="M4 17 C 10 5, 16 20, 22 8 C 26 2, 30 18, 36 10 C 42 6, 46 16, 52 9 C 58 5, 70 14, 82 8 C 88 5, 93 11, 97 9" />
              </svg>
              <span className="w-15 border-t border-slate-300 pt-[1.5px] block text-[5.2px] font-bold text-[#123b5d] tracking-tight leading-none whitespace-nowrap">
                District Secretary
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 5. Bottom Slim Brand Footer Accent */}
      <div
        className="w-full h-[1.4mm] bg-[#159a87] shrink-0"
        style={{ backgroundColor: '#159a87' }}
      />
    </div>
  );
}
