export function DoctorIdCard({ doctor }) {
  if (!doctor) return null;

  const cleanName = String(doctor.fullName || doctor.name || '').trim();
  const displayName = cleanName
    ? cleanName.toLowerCase().startsWith('dr.') || cleanName.toLowerCase().startsWith('dr ')
      ? cleanName
      : `Dr. ${cleanName}`
    : 'Dr. Practitioner';

  // Address fields in English
  const at = doctor.permanentAddress?.at || doctor.chamberAddress?.at || '';
  const po = doctor.permanentAddress?.po || doctor.chamberAddress?.po || '';
  const ps = doctor.permanentAddress?.ps || doctor.chamberAddress?.ps || '';
  const dist = doctor.permanentAddress?.dist || doctor.chamberAddress?.dist || doctor.district || '';
  const pin = doctor.permanentAddress?.pin || doctor.chamberAddress?.pin || '';
  const mob = doctor.phone || '';
  const bloodGroup = doctor.bloodGroup || 'O+';
  const photo = doctor.photo || doctor.avatarUrl;

  return (
    <div
      id="printable-doctor-card"
      className="print-doctor-card relative overflow-hidden bg-white text-slate-900 border border-[#0020c2] select-none flex flex-col justify-between"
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
      {/* 1. Top Header Banner - Full Width Royal Blue */}
      <div
        className="w-full bg-[#0020c2] text-white py-1 px-1.5 text-center shrink-0 flex items-center justify-center"
        style={{ backgroundColor: '#0020c2' }}
      >
        <h1 className="text-[9.5px] font-black uppercase tracking-normal whitespace-nowrap text-white leading-none">
          Arogya Bharti Swasthya Parishebak
        </h1>
      </div>

      {/* 2. Sub-header Line - Reg. No. (empty space for now) */}
      <div className="px-2 pt-0.5 text-[7.5px] font-bold text-black flex items-center shrink-0 leading-tight">
        <span>Reg. No. : </span>
      </div>

      {/* 3. Main Section: Left Photo + Right Details */}
      <div className="px-2 py-0.5 flex items-stretch gap-2.5 flex-1 min-h-0">
        {/* Left: Doctor Photo */}
        <div className="w-[24.5mm] h-[33mm] shrink-0 border border-slate-300 rounded-[2px] overflow-hidden bg-slate-50 flex items-center justify-center my-auto">
          <img
            src={photo}
            alt={displayName}
            className="w-full h-full object-cover"
            onError={(e) => {
              e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                cleanName || 'Doctor'
              )}&background=0020c2&color=ffffff&size=256`;
            }}
          />
        </div>

        {/* Right: IDENTITY CARD Badge, Doctor Name & Address Details */}
        <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
          {/* Badge & Doctor Name */}
          <div>
            <div className="text-center mb-0.5">
              <span
                className="inline-block bg-[#0020c2] text-white text-[7.5px] font-black uppercase px-2.5 py-0.5 rounded-[2px] tracking-wider leading-none shadow-2xs"
                style={{ backgroundColor: '#0020c2' }}
              >
                IDENTITY CARD
              </span>
            </div>

            <h2 className="text-[10.5px] font-black text-[#0020c2] leading-tight truncate tracking-tight">
              {displayName}
            </h2>
          </div>

          {/* Address List & Blood Group / Signature */}
          <div className="flex items-end justify-between gap-1 mt-0.5">
            {/* Address lines in Royal Blue */}
            <div className="text-[7px] font-bold text-[#0020c2] leading-[1.3] space-y-0 min-w-0 flex-1">
              <div className="truncate">At- {at || '—'}</div>
              <div className="truncate">P.O. {po || '—'}</div>
              <div className="truncate">P.S. - {ps || '—'}</div>
              <div className="truncate">Dist. - {dist || '—'}</div>
              <div className="truncate">Pin - {pin || '—'}</div>
              <div className="truncate">Mob- {mob || '—'}</div>
            </div>

            {/* Blood Group Pill & District Secretary Signature */}
            <div className="flex flex-col items-center justify-end shrink-0 pl-1 pb-0.5">
              {/* Red Blood Group Pill */}
              <div className="border border-red-600 rounded-[3px] overflow-hidden flex items-center mb-1 bg-white">
                <div className="bg-red-600 text-white font-bold text-[5px] uppercase px-1 py-0.5 leading-[1.1] text-center flex flex-col justify-center">
                  <span>Blood</span>
                  <span>Group</span>
                </div>
                <div className="bg-white text-red-600 font-black text-[8.5px] px-1.5 py-0.5 leading-none">
                  {bloodGroup}
                </div>
              </div>

              {/* District Secretary Signature */}
              <div className="text-center flex flex-col items-center">
                <svg
                  className="w-14 h-3.5 text-slate-800"
                  viewBox="0 0 100 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                >
                  <path d="M4 17 C 10 5, 16 20, 22 8 C 26 2, 30 18, 36 10 C 42 6, 46 16, 52 9 C 58 5, 70 14, 82 8 C 88 5, 93 11, 97 9" />
                </svg>
                <span className="block text-[5.5px] font-black text-slate-900 tracking-tighter leading-none mt-0.5 whitespace-nowrap">
                  District Secretary
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. Bottom Solid Stripe - Royal Blue */}
      <div
        className="w-full h-[2.5mm] bg-[#0020c2] shrink-0"
        style={{ backgroundColor: '#0020c2' }}
      />
    </div>
  );
}
