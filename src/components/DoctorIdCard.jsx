import { useId } from 'react';
import { DoctorModel } from '../models/DoctorModel';
import { replaceStateAliasesInText } from '../data/geoData';

function CardCornerFiligree({ uid }) {
  const arcStroke = `url(#${uid}-filigree-grad)`;

  return (
    <svg
      viewBox="0 0 300 400"
      className="pointer-events-none absolute inset-0 w-full h-full"
      preserveAspectRatio="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${uid}-filigree-grad`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#b38632" stopOpacity="0.56" />
          <stop offset="50%" stopColor="#d0ac5a" stopOpacity="0.34" />
          <stop offset="100%" stopColor="#9b7024" stopOpacity="0.2" />
        </linearGradient>
        <radialGradient id={`${uid}-parchment-glow`} cx="50%" cy="44%" r="62%">
          <stop offset="0%" stopColor="#fffef9" stopOpacity="0.92" />
          <stop offset="68%" stopColor="#faf5e8" stopOpacity="0.55" />
          <stop offset="100%" stopColor="#efe4c9" stopOpacity="0.65" />
        </radialGradient>
      </defs>

      {/* Soft warm ivory parchment wash */}
      <rect x="0" y="0" width="300" height="400" fill={`url(#${uid}-parchment-glow)`} />

      {/* Top-Left Ornamental Mandala Arch */}
      <g stroke={arcStroke} fill="none">
        <path d="M 0 112 A 112 112 0 0 0 112 0" strokeWidth="1.2" />
        <path d="M 0 100 A 100 100 0 0 0 100 0" strokeWidth="0.65" strokeDasharray="3 2.5" />
        <path d="M 0 84 A 84 84 0 0 0 84 0" strokeWidth="1.05" />
        <path d="M 0 68 A 68 68 0 0 0 68 0" strokeWidth="0.7" />
        <path d="M 0 50 A 50 50 0 0 0 50 0" strokeWidth="0.9" />
        <path d="M 0 68 Q 28 60 36 36 Q 60 28 68 0" strokeWidth="0.8" />
        <path d="M 0 84 Q 36 74 52 52 Q 74 36 84 0" strokeWidth="0.7" />
        <path d="M 0 100 Q 48 82 68 62 Q 86 42 100 0" strokeWidth="0.55" />
        <line x1="0" y1="0" x2="78" y2="78" strokeWidth="0.55" opacity="0.55" />
        <line x1="0" y1="0" x2="40" y2="96" strokeWidth="0.5" opacity="0.45" />
        <line x1="0" y1="0" x2="96" y2="40" strokeWidth="0.5" opacity="0.45" />
        <circle cx="52" cy="52" r="2.2" fill="#c9a14a" fillOpacity="0.32" stroke="none" />
        <circle cx="24" cy="79" r="1.5" fill="#c9a14a" fillOpacity="0.28" stroke="none" />
        <circle cx="79" cy="24" r="1.5" fill="#c9a14a" fillOpacity="0.28" stroke="none" />
      </g>

      {/* Top-Right Ornamental Mandala Arch (mirrored) */}
      <g transform="translate(300, 0) scale(-1, 1)" stroke={arcStroke} fill="none">
        <path d="M 0 112 A 112 112 0 0 0 112 0" strokeWidth="1.2" />
        <path d="M 0 100 A 100 100 0 0 0 100 0" strokeWidth="0.65" strokeDasharray="3 2.5" />
        <path d="M 0 84 A 84 84 0 0 0 84 0" strokeWidth="1.05" />
        <path d="M 0 68 A 68 68 0 0 0 68 0" strokeWidth="0.7" />
        <path d="M 0 50 A 50 50 0 0 0 50 0" strokeWidth="0.9" />
        <path d="M 0 68 Q 28 60 36 36 Q 60 28 68 0" strokeWidth="0.8" />
        <path d="M 0 84 Q 36 74 52 52 Q 74 36 84 0" strokeWidth="0.7" />
        <path d="M 0 100 Q 48 82 68 62 Q 86 42 100 0" strokeWidth="0.55" />
        <line x1="0" y1="0" x2="78" y2="78" strokeWidth="0.55" opacity="0.55" />
        <line x1="0" y1="0" x2="40" y2="96" strokeWidth="0.5" opacity="0.45" />
        <line x1="0" y1="0" x2="96" y2="40" strokeWidth="0.5" opacity="0.45" />
        <circle cx="52" cy="52" r="2.2" fill="#c9a14a" fillOpacity="0.32" stroke="none" />
        <circle cx="24" cy="79" r="1.5" fill="#c9a14a" fillOpacity="0.28" stroke="none" />
        <circle cx="79" cy="24" r="1.5" fill="#c9a14a" fillOpacity="0.28" stroke="none" />
      </g>

      {/* Bottom-Left Subtle Corner Arch */}
      <g transform="translate(0, 380) scale(1, -1)" stroke={arcStroke} fill="none" opacity="0.62">
        <path d="M 0 74 A 74 74 0 0 0 74 0" strokeWidth="0.95" />
        <path d="M 0 58 A 58 58 0 0 0 58 0" strokeWidth="0.6" strokeDasharray="2.5 2.5" />
        <path d="M 0 42 A 42 42 0 0 0 42 0" strokeWidth="0.75" />
        <path d="M 0 58 Q 24 48 34 34 Q 48 24 58 0" strokeWidth="0.65" />
      </g>

      {/* Bottom-Right Subtle Corner Arch */}
      <g transform="translate(300, 380) scale(-1, -1)" stroke={arcStroke} fill="none" opacity="0.62">
        <path d="M 0 74 A 74 74 0 0 0 74 0" strokeWidth="0.95" />
        <path d="M 0 58 A 58 58 0 0 0 58 0" strokeWidth="0.6" strokeDasharray="2.5 2.5" />
        <path d="M 0 42 A 42 42 0 0 0 42 0" strokeWidth="0.75" />
        <path d="M 0 58 Q 24 48 34 34 Q 48 24 58 0" strokeWidth="0.65" />
      </g>

      {/* Subtle decorative outer hairlines along left & right edges */}
      <line x1="7" y1="108" x2="7" y2="312" stroke="#c9a14a" strokeOpacity="0.22" strokeWidth="0.6" />
      <line x1="293" y1="108" x2="293" y2="312" stroke="#c9a14a" strokeOpacity="0.22" strokeWidth="0.6" />

      {/* Faint center-side crest arcs framing portrait area */}
      <path
        d="M -22 192 Q 18 150 18 192 Q 18 234 -22 192"
        fill="none"
        stroke="#c9a14a"
        strokeOpacity="0.16"
        strokeWidth="0.8"
      />
      <path
        d="M 322 192 Q 282 150 282 192 Q 282 234 322 192"
        fill="none"
        stroke="#c9a14a"
        strokeOpacity="0.16"
        strokeWidth="0.8"
      />
    </svg>
  );
}

function LaurelSprig({ side = 'left' }) {
  const transform = side === 'right' ? 'translate(26, 0) scale(-1, 1)' : undefined;
  return (
    <svg
      viewBox="0 0 26 42"
      className="shrink-0"
      style={{ width: '3.6mm', height: '5.2mm' }}
      aria-hidden="true"
    >
      <g transform={transform} fill="#5c3e0b" fillOpacity="0.82" stroke="#3f2804" strokeWidth="0.35">
        <path d="M 18 37 Q 8 28 7 18 Q 7 10 13 5" fill="none" stroke="#533708" strokeWidth="0.85" />
        <ellipse cx="13" cy="34" rx="2.7" ry="1.2" transform="rotate(-18 13 34)" />
        <ellipse cx="10" cy="30" rx="2.7" ry="1.2" transform="rotate(-38 10 30)" />
        <ellipse cx="13.5" cy="28" rx="2.5" ry="1.1" transform="rotate(14 13.5 28)" />
        <ellipse cx="7.4" cy="25" rx="2.6" ry="1.15" transform="rotate(-58 7.4 25)" />
        <ellipse cx="11.2" cy="23" rx="2.4" ry="1.05" transform="rotate(2 11.2 23)" />
        <ellipse cx="6.2" cy="19.5" rx="2.5" ry="1.1" transform="rotate(-72 6.2 19.5)" />
        <ellipse cx="10.2" cy="17.5" rx="2.3" ry="1.0" transform="rotate(-14 10.2 17.5)" />
        <ellipse cx="7.0" cy="13.5" rx="2.4" ry="1.05" transform="rotate(-54 7.0 13.5)" />
        <ellipse cx="11.0" cy="12" rx="2.2" ry="0.95" transform="rotate(-24 11.0 12)" />
        <ellipse cx="9.6" cy="8.5" rx="2.3" ry="1.0" transform="rotate(-34 9.6 8.5)" />
        <ellipse cx="13.2" cy="5.6" rx="2.0" ry="0.9" transform="rotate(-8 13.2 5.6)" />
      </g>
    </svg>
  );
}

function DesignationPlaque({ uid }) {
  return (
    <div
      className="relative flex items-center justify-center shrink-0"
      style={{ width: '48mm', height: '7.2mm' }}
    >
      <svg
        viewBox="0 0 240 42"
        className="absolute inset-0 w-full h-full"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`${uid}-plaque-gold`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#6c4911" />
            <stop offset="12%" stopColor="#b98e35" />
            <stop offset="30%" stopColor="#efd78f" />
            <stop offset="50%" stopColor="#f8e8b0" />
            <stop offset="70%" stopColor="#ecd07d" />
            <stop offset="88%" stopColor="#b58931" />
            <stop offset="100%" stopColor="#64420e" />
          </linearGradient>
          <linearGradient id={`${uid}-plaque-sheen`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fff9df" stopOpacity="0.45" />
            <stop offset="48%" stopColor="#ffffff" stopOpacity="0.06" />
            <stop offset="100%" stopColor="#5b3d0b" stopOpacity="0.28" />
          </linearGradient>
        </defs>

        <polygon points="8,4 11,7 8,10 5,7" fill="#7c5618" opacity="0.88" />
        <polygon points="232,4 235,7 232,10 229,7" fill="#7c5618" opacity="0.88" />
        <polygon points="8,32 11,35 8,38 5,35" fill="#7c5618" opacity="0.88" />
        <polygon points="232,32 235,35 232,38 229,35" fill="#7c5618" opacity="0.88" />

        <path
          d="M 16 2 L 224 2 A 10 10 0 0 0 234 12 L 234 16 L 238 21 L 234 26 L 234 30 A 10 10 0 0 0 224 40 L 16 40 A 10 10 0 0 0 6 30 L 6 26 L 2 21 L 6 16 L 6 12 A 10 10 0 0 0 16 2 Z"
          fill={`url(#${uid}-plaque-gold)`}
          stroke="#4c3108"
          strokeWidth="1.2"
        />
        <path
          d="M 16 2 L 224 2 A 10 10 0 0 0 234 12 L 234 16 L 238 21 L 234 26 L 234 30 A 10 10 0 0 0 224 40 L 16 40 A 10 10 0 0 0 6 30 L 6 26 L 2 21 L 6 16 L 6 12 A 10 10 0 0 0 16 2 Z"
          fill={`url(#${uid}-plaque-sheen)`}
        />
        <path
          d="M 19 5 L 221 5 A 12 12 0 0 0 231 15 L 231 27 A 12 12 0 0 0 221 37 L 19 37 A 12 12 0 0 0 9 27 L 9 15 A 12 12 0 0 0 19 5 Z"
          fill="none"
          stroke="#fdf0be"
          strokeWidth="0.7"
          strokeOpacity="0.88"
        />
        <path
          d="M 20.5 6.4 L 219.5 6.4 A 12.5 12.5 0 0 0 229.5 16.4 L 229.5 25.6 A 12.5 12.5 0 0 0 219.5 35.6 L 20.5 35.6 A 12.5 12.5 0 0 0 10.5 25.6 L 10.5 16.4 A 12.5 12.5 0 0 0 20.5 6.4 Z"
          fill="none"
          stroke="#593a09"
          strokeWidth="0.65"
          strokeOpacity="0.72"
        />
      </svg>

      <div className="relative z-10 w-full h-full flex items-center justify-between" style={{ paddingLeft: '2.6mm', paddingRight: '2.6mm' }}>
        <LaurelSprig side="left" />
        <div className="flex flex-col items-center justify-center text-center leading-none min-w-0 flex-1 px-0.5">
          <span
            className="print-card-bn-serif font-extrabold tracking-[0.01em] whitespace-nowrap"
            style={{
              fontSize: '7.9px',
              lineHeight: 1.28,
              color: '#2a1803',
              textShadow: '0 0.35px 0 rgba(255, 248, 222, 0.85)',
            }}
          >
            স্বাস্থ্য পরিসেবক
          </span>
          <span
            className="print-card-en-sans font-extrabold uppercase tracking-[0.06em] whitespace-nowrap"
            style={{
              fontSize: '5.6px',
              lineHeight: 1.15,
              marginTop: '0.1mm',
              color: '#2d1c05',
              textShadow: '0 0.3px 0 rgba(255, 248, 222, 0.72)',
            }}
          >
            SWASTHYA PARISHEBAK
          </span>
        </div>
        <LaurelSprig side="right" />
      </div>
    </div>
  );
}

function PortraitWreathFrame({ uid, photo, displayName, cleanName }) {
  return (
    <div
      className="relative flex items-center justify-center shrink-0"
      style={{ width: '38mm', height: '38mm' }}
    >
      <svg
        viewBox="0 0 120 120"
        className="pointer-events-none absolute inset-0 w-full h-full"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`${uid}-ring-gold`} x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#8c631c" />
            <stop offset="32%" stopColor="#e2c069" />
            <stop offset="55%" stopColor="#a77c27" />
            <stop offset="78%" stopColor="#f0d88d" />
            <stop offset="100%" stopColor="#7a5514" />
          </linearGradient>
        </defs>

        <circle cx="60" cy="60" r="50.5" fill="none" stroke={`url(#${uid}-ring-gold)`} strokeWidth="0.95" />
        <circle cx="60" cy="60" r="48.2" fill="none" stroke={`url(#${uid}-ring-gold)`} strokeWidth="1.35" />
        <circle cx="60" cy="60" r="46.2" fill="#ffffff" stroke="#8d661e" strokeWidth="0.5" />

        {[0, 90, 180, 270].map((angle) => (
          <g key={angle} transform={`rotate(${angle} 60 60)`}>
            <path
              d="M 60 4.5 C 57 7.5 54 9 50 9 C 47 9 45.5 7 47 5.6 C 48.5 4.2 51 6.4 53 7.8"
              fill="none"
              stroke={`url(#${uid}-ring-gold)`}
              strokeWidth="1.1"
              strokeLinecap="round"
            />
            <path
              d="M 60 4.5 C 63 7.5 66 9 70 9 C 73 9 74.5 7 73 5.6 C 71.5 4.2 69 6.4 67 7.8"
              fill="none"
              stroke={`url(#${uid}-ring-gold)`}
              strokeWidth="1.1"
              strokeLinecap="round"
            />
            <path
              d="M 60 1.8 L 62.2 5.4 L 60 8.6 L 57.8 5.4 Z"
              fill="#c9a043"
              stroke="#7e5a17"
              strokeWidth="0.4"
            />
            <circle cx="43.5" cy="9.2" r="1.2" fill="#c9a043" />
            <circle cx="76.5" cy="9.2" r="1.2" fill="#c9a043" />
          </g>
        ))}

        {[45, 135, 225, 315].map((angle) => (
          <g key={angle} transform={`rotate(${angle} 60 60)`}>
            <path
              d="M 60 5.5 Q 56 8.2 54.5 10.5 M 60 5.5 Q 64 8.2 65.5 10.5"
              fill="none"
              stroke="#b78c33"
              strokeWidth="0.85"
              strokeLinecap="round"
            />
            <circle cx="60" cy="4.4" r="1.45" fill="#d4ae55" stroke="#7d5816" strokeWidth="0.35" />
          </g>
        ))}
      </svg>

      <div
        className="relative rounded-full overflow-hidden bg-slate-100 border border-[#e6d19a]"
        style={{ width: '29.5mm', height: '29.5mm' }}
      >
        <img
          src={photo}
          alt={displayName}
          className="w-full h-full object-cover object-top"
          onError={(e) => {
            e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
              cleanName || 'Practitioner'
            )}&background=0d472b&color=f6e7b8&size=256`;
          }}
        />
      </div>
    </div>
  );
}

export function DoctorIdCard({ doctor }) {
  const reactId = useId();
  const uid = reactId.replace(/:/g, '');

  if (!doctor) return null;

  const rawName = String(doctor.fullName || doctor.name || '').trim();
  const cleanName = DoctorModel.stripDoctorPrefix(rawName);
  const displayName = (cleanName || 'Practitioner').toUpperCase();

  // Exact details matching the previous card only
  const at = replaceStateAliasesInText(doctor.permanentAddress?.at || doctor.chamberAddress?.at || '', 'en');
  const po = replaceStateAliasesInText(doctor.permanentAddress?.po || doctor.chamberAddress?.po || '', 'en');
  const ps = replaceStateAliasesInText(doctor.permanentAddress?.ps || doctor.chamberAddress?.ps || '', 'en');
  const dist = doctor.permanentAddress?.dist || doctor.chamberAddress?.dist || doctor.district || '';
  const pin = doctor.permanentAddress?.pin || doctor.chamberAddress?.pin || '';
  const mob = String(doctor.phone || '').trim();
  const bloodGroup = String(doctor.bloodGroup || 'O+').trim().toUpperCase();
  const membershipId = String(doctor.membershipId || '').trim();
  const photo = doctor.photo || doctor.avatarUrl;

  const detailRows = [
    { label: 'At', value: at || '—' },
    { label: 'P.O.', value: po || '—' },
    { label: 'P.S.', value: ps || '—' },
    { label: 'Dist.', value: dist || '—' },
    { label: 'Phone', value: mob || '—', isPhone: true },
    {
      label: 'PIN',
      value: pin || '—',
      secondaryLabel: 'Blood Grp',
      secondaryValue: bloodGroup,
      isCombined: true,
    },
  ];

  const notchedPath =
    'M 12 2 L 240 2 A 10 10 0 0 0 250 12 L 250 86 A 10 10 0 0 0 240 96 L 12 96 A 10 10 0 0 0 2 86 L 2 12 A 10 10 0 0 0 12 2 Z';
  const innerNotchedPath =
    'M 14 4.2 L 238 4.2 A 12.2 12.2 0 0 0 247.8 14 L 247.8 84 A 12.2 12.2 0 0 0 238 93.8 L 14 93.8 A 12.2 12.2 0 0 0 4.2 84 L 4.2 14 A 12.2 12.2 0 0 0 14 4.2 Z';

  return (
    <div
      id="printable-doctor-card"
      className="print-doctor-card print-card-en-sans relative overflow-hidden select-none flex flex-col justify-between"
      style={{
        width: '75mm',
        height: '100mm',
        maxWidth: '75mm',
        maxHeight: '100mm',
        boxSizing: 'border-box',
        backgroundColor: '#fbf8ef',
        border: '0.35mm solid #c5a35a',
        borderRadius: '1.2mm',
      }}
    >
      {/* Parchment background & golden mandala corner filigree */}
      <CardCornerFiligree uid={uid} />

      {/* Main content stack */}
      <div
        className="relative z-10 flex-1 min-h-0 flex flex-col items-center"
        style={{ padding: '3mm 3.6mm 1.2mm 3.6mm' }}
      >
        {/* 1. Bengali & English Organization Title (no top logo) */}
        <div className="text-center shrink-0 w-full">
          <h1
            className="print-card-bn-serif font-extrabold tracking-[0.005em]"
            style={{
              fontSize: '10.6px',
              lineHeight: 1.32,
              color: '#8e6520',
              textShadow: '0 0.35px 0 rgba(255, 245, 208, 0.9)',
            }}
          >
            আরোগ্য ভারতী গ্রামীণ স্বাস্থ্য পরিসেবক
          </h1>
          <p
            className="print-card-en-sans font-bold uppercase tracking-[0.05em] leading-none"
            style={{
              fontSize: '5.85px',
              marginTop: '0.4mm',
              color: '#8c6626',
            }}
          >
            AROGYA BHARTI GRAMIN SWASTHYA PARISHEBAK
          </p>
        </div>

        {/* 2. Ornate Metallic Gold Designation Plaque */}
        <div className="shrink-0 flex justify-center w-full" style={{ marginTop: '1mm' }}>
          <DesignationPlaque uid={uid} />
        </div>

        {/* 3. Circular Portrait inside Ornate Golden Floral Wreath */}
        <div className="shrink-0 flex justify-center" style={{ marginTop: '0.6mm' }}>
          <PortraitWreathFrame
            uid={uid}
            photo={photo}
            displayName={displayName}
            cleanName={cleanName}
          />
        </div>

        {/* 4. Doctor Name */}
        <div className="text-center w-full shrink-0 px-1" style={{ marginTop: '0.2mm' }}>
          <h2
            className="print-card-en-sans font-black uppercase tracking-[0.025em] leading-[1.12] break-words"
            style={{
              fontSize: displayName.length > 22 ? '9px' : displayName.length > 17 ? '10.2px' : '11.4px',
              color: '#0c4328',
            }}
          >
            {displayName}
          </h2>
        </div>

        {/* 5. Reg. No. & Membership ID Strip (matching previous card) */}
        <div
          className="w-full flex items-center justify-between shrink-0 font-bold"
          style={{
            maxWidth: '67.4mm',
            marginTop: '0.9mm',
            paddingLeft: '1.2mm',
            paddingRight: '1.2mm',
            fontSize: '6.3px',
            lineHeight: 1.1,
            color: '#5a4318',
          }}
        >
          <span className="font-extrabold tracking-[0.02em]" style={{ color: '#5a4318' }}>
            Reg. No. : <span style={{ color: '#0c4328' }}>IV - 160300984/ 2026</span>
          </span>
          {membershipId && (
            <span className="font-extrabold tracking-[0.03em]" style={{ color: '#0c4328' }}>
              ID: {membershipId}
            </span>
          )}
        </div>

        {/* 6. Notched Tonal Parchment Doctor Details Box WITH Logo Watermark */}
        <div
          className="relative w-full flex-1 min-h-0 flex flex-col justify-center overflow-hidden"
          style={{
            marginTop: '0.85mm',
            padding: '1.6mm 3.4mm 1.6mm 4.6mm',
            maxWidth: '67.4mm',
          }}
        >
          <svg
            viewBox="0 0 252 98"
            className="pointer-events-none absolute inset-0 w-full h-full"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id={`${uid}-details-fill`} x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#f1e4c6" stopOpacity="0.92" />
                <stop offset="50%" stopColor="#ebd8b0" stopOpacity="0.9" />
                <stop offset="100%" stopColor="#f0e2c2" stopOpacity="0.92" />
              </linearGradient>
            </defs>

            <path d={notchedPath} fill={`url(#${uid}-details-fill)`} />
            <path d={notchedPath} fill="none" stroke="#a77e2c" strokeWidth="1.25" />
            <path d={innerNotchedPath} fill="none" stroke="#fcf2d4" strokeWidth="0.65" strokeOpacity="0.88" />
            <path d={innerNotchedPath} fill="none" stroke="#85601a" strokeWidth="0.5" strokeOpacity="0.72" />
          </svg>

          {/* Logo Watermark positioned on the right inside details box */}
          <div
            className="pointer-events-none absolute inset-[1.2mm] flex items-center justify-end overflow-hidden"
            style={{ paddingRight: '3mm' }}
            aria-hidden="true"
          >
            <img
              src="/logo.png"
              alt=""
              className="object-contain select-none"
              style={{
                width: '20.2mm',
                height: '20.2mm',
                opacity: 0.24,
                mixBlendMode: 'multiply',
                filter: 'saturate(0.95) contrast(1.08)',
              }}
            />
          </div>

          {/* Crisp left-aligned previous-card details */}
          <div
            className="relative z-10 w-full text-left flex flex-col items-start justify-center"
            style={{
              fontSize: '7.25px',
              lineHeight: 1.42,
              color: '#0e1f14',
            }}
          >
            {detailRows.map((row) => (
              <div
                key={row.label}
                className="w-full font-bold tracking-[0.015em] break-words"
              >
                {row.isCombined ? (
                  <span className="inline-flex flex-wrap items-center gap-x-[2mm]">
                    <span>
                      <span className="font-extrabold uppercase">{row.label} : </span>
                      <span className="uppercase font-bold">{row.value}</span>
                    </span>
                    <span style={{ color: '#9c7830', fontWeight: 600 }}>|</span>
                    <span>
                      <span className="font-extrabold uppercase">{row.secondaryLabel} : </span>
                      <span className="font-black" style={{ color: '#be123c' }}>
                        {row.secondaryValue}
                      </span>
                    </span>
                  </span>
                ) : (
                  <>
                    <span className="font-extrabold uppercase">{row.label} : </span>
                    <span
                      className="uppercase font-bold"
                      style={row.isPhone ? { color: '#0c4328' } : undefined}
                    >
                      {row.value}
                    </span>
                  </>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* 7. President Signature (compact) */}
        <div
          className="w-full flex justify-end shrink-0"
          style={{
            maxWidth: '67.4mm',
            marginTop: '0.85mm',
            paddingRight: '1.4mm',
          }}
        >
          <div className="flex flex-col items-center text-center">
            <img
              src="/president-signature.png"
              alt="President Signature"
              className="object-contain select-none pointer-events-none"
              style={{
                height: '4.1mm',
                width: 'auto',
                maxWidth: '20mm',
                mixBlendMode: 'multiply',
              }}
            />
            <span
              className="block font-bold tracking-[0.05em] uppercase"
              style={{
                minWidth: '15mm',
                borderTop: '0.25mm solid rgba(142, 109, 44, 0.85)',
                paddingTop: '0.45mm',
                marginTop: '0.25mm',
                fontSize: '4.8px',
                lineHeight: 1,
                color: '#0c4328',
              }}
            >
              President
            </span>
          </div>
        </div>
      </div>

      {/* 8. Full-width Deep Forest Green Footer Bar with Gold Top Trim */}
      <div className="relative z-10 w-full shrink-0">
        <div
          className="w-full"
          style={{
            height: '0.45mm',
            background: 'linear-gradient(90deg, #8b631b 0%, #dfc06a 50%, #8b631b 100%)',
          }}
        />
        <div
          className="w-full flex items-center justify-center px-2"
          style={{
            height: '4.8mm',
            backgroundColor: '#0b472b',
          }}
        >
          <p
            className="print-card-en-sans font-bold uppercase tracking-[0.055em] text-center whitespace-nowrap"
            style={{
              fontSize: '5.1px',
              color: '#efe2b8',
              lineHeight: 1,
            }}
          >
            AROGYA BHARTI GRAMIN SWASTHYA PARISHEBAK - INDIA
          </p>
        </div>
      </div>
    </div>
  );
}
