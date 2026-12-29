import { useId } from 'react';
import { DoctorModel } from '../models/DoctorModel';
import { replaceStateAliasesInText } from '../data/geoData';

function parseDateValue(value) {
  if (!value) return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  if (typeof value?.toDate === 'function') {
    const d = value.toDate();
    return d instanceof Date && !Number.isNaN(d.getTime()) ? d : null;
  }
  if (typeof value === 'object' && typeof value.seconds === 'number') {
    const d = new Date(value.seconds * 1000);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  if (typeof value === 'string' || typeof value === 'number') {
    const d = new Date(value);
    return Number.isNaN(d.getTime()) ? null : d;
  }
  return null;
}

function getValidityExpiryLabel(doctor) {
  // Rely only on persisted timestamps — avoid DoctorModel's `new Date()` fallback when `createdAt` is absent
  const joiningDate =
    parseDateValue(doctor?.joiningDate) ||
    parseDateValue(doctor?.createdAt) ||
    parseDateValue(doctor?.paymentDetails?.paidAt) ||
    parseDateValue(doctor?.verifiedAt);

  if (!joiningDate) return '';

  const expiryDate = new Date(joiningDate.getTime());
  expiryDate.setFullYear(expiryDate.getFullYear() + 5);

  return new Intl.DateTimeFormat('en-IN', {
    month: 'short',
    year: 'numeric',
  }).format(expiryDate);
}

function formatDob(rawDob) {
  const value = String(rawDob || '').trim();
  if (!value) return '';
  const isoMatch = value.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) {
    return `${isoMatch[3]}-${isoMatch[2]}-${isoMatch[1]}`;
  }
  return value.replaceAll('/', '-');
}

function CardCornerFiligree({ uid }) {
  const arcStroke = `url(#${uid}-filigree-grad)`;

  return (
    <svg
      viewBox="0 0 342 216"
      className="pointer-events-none absolute inset-0 w-full h-full"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={`${uid}-filigree-grad`} x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#b38632" stopOpacity="0.52" />
          <stop offset="50%" stopColor="#d0ac5a" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#9b7024" stopOpacity="0.16" />
        </linearGradient>
        <radialGradient id={`${uid}-parchment-glow`} cx="50%" cy="46%" r="64%">
          <stop offset="0%" stopColor="#fffef9" stopOpacity="0.95" />
          <stop offset="68%" stopColor="#fbf6ea" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#f2e8cf" stopOpacity="0.68" />
        </radialGradient>
      </defs>

      {/* Soft warm ivory parchment wash */}
      <rect x="0" y="0" width="342" height="216" fill={`url(#${uid}-parchment-glow)`} />

      {/* Top-Left Ornamental Mandala Arch */}
      <g stroke={arcStroke} fill="none">
        <path d="M 0 78 A 78 78 0 0 0 78 0" strokeWidth="1.05" />
        <path d="M 0 68 A 68 68 0 0 0 68 0" strokeWidth="0.6" strokeDasharray="2.8 2.2" />
        <path d="M 0 56 A 56 56 0 0 0 56 0" strokeWidth="0.9" />
        <path d="M 0 44 A 44 44 0 0 0 44 0" strokeWidth="0.6" />
        <path d="M 0 32 A 32 32 0 0 0 32 0" strokeWidth="0.8" />
        <path d="M 0 44 Q 20 38 26 26 Q 38 20 44 0" strokeWidth="0.7" />
        <path d="M 0 56 Q 26 48 36 36 Q 48 26 56 0" strokeWidth="0.6" />
        <path d="M 0 68 Q 34 55 48 42 Q 58 29 68 0" strokeWidth="0.5" />
        <line x1="0" y1="0" x2="54" y2="54" strokeWidth="0.45" opacity="0.5" />
        <circle cx="36" cy="36" r="1.8" fill="#c9a14a" fillOpacity="0.3" stroke="none" />
        <circle cx="17" cy="54" r="1.2" fill="#c9a14a" fillOpacity="0.25" stroke="none" />
        <circle cx="54" cy="17" r="1.2" fill="#c9a14a" fillOpacity="0.25" stroke="none" />
      </g>

      {/* Top-Right Ornamental Mandala Arch (mirrored) */}
      <g transform="translate(342, 0) scale(-1, 1)" stroke={arcStroke} fill="none">
        <path d="M 0 78 A 78 78 0 0 0 78 0" strokeWidth="1.05" />
        <path d="M 0 68 A 68 68 0 0 0 68 0" strokeWidth="0.6" strokeDasharray="2.8 2.2" />
        <path d="M 0 56 A 56 56 0 0 0 56 0" strokeWidth="0.9" />
        <path d="M 0 44 A 44 44 0 0 0 44 0" strokeWidth="0.6" />
        <path d="M 0 32 A 32 32 0 0 0 32 0" strokeWidth="0.8" />
        <path d="M 0 44 Q 20 38 26 26 Q 38 20 44 0" strokeWidth="0.7" />
        <path d="M 0 56 Q 26 48 36 36 Q 48 26 56 0" strokeWidth="0.6" />
        <path d="M 0 68 Q 34 55 48 42 Q 58 29 68 0" strokeWidth="0.5" />
        <line x1="0" y1="0" x2="54" y2="54" strokeWidth="0.45" opacity="0.5" />
        <circle cx="36" cy="36" r="1.8" fill="#c9a14a" fillOpacity="0.3" stroke="none" />
        <circle cx="17" cy="54" r="1.2" fill="#c9a14a" fillOpacity="0.25" stroke="none" />
        <circle cx="54" cy="17" r="1.2" fill="#c9a14a" fillOpacity="0.25" stroke="none" />
      </g>

      {/* Bottom-Left Subtle Corner Arch */}
      <g transform="translate(0, 202) scale(1, -1)" stroke={arcStroke} fill="none" opacity="0.52">
        <path d="M 0 48 A 48 48 0 0 0 48 0" strokeWidth="0.8" />
        <path d="M 0 36 A 36 36 0 0 0 36 0" strokeWidth="0.55" strokeDasharray="2.2 2.2" />
        <path d="M 0 24 A 24 24 0 0 0 24 0" strokeWidth="0.65" />
      </g>

      {/* Bottom-Right Subtle Corner Arch */}
      <g transform="translate(342, 202) scale(-1, -1)" stroke={arcStroke} fill="none" opacity="0.52">
        <path d="M 0 48 A 48 48 0 0 0 48 0" strokeWidth="0.8" />
        <path d="M 0 36 A 36 36 0 0 0 36 0" strokeWidth="0.55" strokeDasharray="2.2 2.2" />
        <path d="M 0 24 A 24 24 0 0 0 24 0" strokeWidth="0.65" />
      </g>

      {/* Fine vertical side accents */}
      <line x1="7.5" y1="74" x2="7.5" y2="160" stroke="#c9a14a" strokeOpacity="0.22" strokeWidth="0.55" />
      <line x1="334.5" y1="74" x2="334.5" y2="160" stroke="#c9a14a" strokeOpacity="0.22" strokeWidth="0.55" />

      {/* Subtle inner frame hairline */}
      <rect
        x="4.5"
        y="4.5"
        width="333"
        height="194"
        rx="8"
        fill="none"
        stroke="#c9a14a"
        strokeOpacity="0.16"
        strokeWidth="0.55"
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
      style={{ width: '2.2mm', height: '3.3mm' }}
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
      style={{ width: '40mm', height: '5.5mm' }}
    >
      <svg
        viewBox="0 0 248 36"
        className="absolute inset-0 w-full h-full"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`${uid}-plaque-gold`} x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8c641f" stopOpacity="0.46" />
            <stop offset="12%" stopColor="#c49a40" stopOpacity="0.44" />
            <stop offset="30%" stopColor="#efd78f" stopOpacity="0.42" />
            <stop offset="50%" stopColor="#f8e8b0" stopOpacity="0.4" />
            <stop offset="70%" stopColor="#ecd07d" stopOpacity="0.42" />
            <stop offset="88%" stopColor="#bf953b" stopOpacity="0.44" />
            <stop offset="100%" stopColor="#855d1c" stopOpacity="0.46" />
          </linearGradient>
          <linearGradient id={`${uid}-plaque-sheen`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#fff9df" stopOpacity="0.22" />
            <stop offset="48%" stopColor="#ffffff" stopOpacity="0.03" />
            <stop offset="100%" stopColor="#5b3d0b" stopOpacity="0.12" />
          </linearGradient>
        </defs>

        <polygon points="7,3 9.5,5.5 7,8 4.5,5.5" fill="#7c5618" opacity="0.52" />
        <polygon points="241,3 243.5,5.5 241,8 238.5,5.5" fill="#7c5618" opacity="0.52" />
        <polygon points="7,28 9.5,30.5 7,33 4.5,30.5" fill="#7c5618" opacity="0.52" />
        <polygon points="241,28 243.5,30.5 241,33 238.5,30.5" fill="#7c5618" opacity="0.52" />

        <path
          d="M 15 1.5 L 233 1.5 A 9 9 0 0 0 242 10.5 L 242 13.5 L 246 18 L 242 22.5 L 242 25.5 A 9 9 0 0 0 233 34.5 L 15 34.5 A 9 9 0 0 0 6 25.5 L 6 22.5 L 2 18 L 6 13.5 L 6 10.5 A 9 9 0 0 0 15 1.5 Z"
          fill={`url(#${uid}-plaque-gold)`}
          stroke="#4c3108"
          strokeOpacity="0.52"
          strokeWidth="1.15"
        />
        <path
          d="M 15 1.5 L 233 1.5 A 9 9 0 0 0 242 10.5 L 242 13.5 L 246 18 L 242 22.5 L 242 25.5 A 9 9 0 0 0 233 34.5 L 15 34.5 A 9 9 0 0 0 6 25.5 L 6 22.5 L 2 18 L 6 13.5 L 6 10.5 A 9 9 0 0 0 15 1.5 Z"
          fill={`url(#${uid}-plaque-sheen)`}
        />
        <path
          d="M 17.8 4.4 L 230.2 4.4 A 10.2 10.2 0 0 0 239.2 13.2 L 239.2 22.8 A 10.2 10.2 0 0 0 230.2 31.6 L 17.8 31.6 A 10.2 10.2 0 0 0 8.8 22.8 L 8.8 13.2 A 10.2 10.2 0 0 0 17.8 4.4 Z"
          fill="none"
          stroke="#fdf0be"
          strokeWidth="0.7"
          strokeOpacity="0.55"
        />
        <path
          d="M 19.2 5.6 L 228.8 5.6 A 10.6 10.6 0 0 0 237.8 14.4 L 237.8 21.6 A 10.6 10.6 0 0 0 228.8 30.4 L 19.2 30.4 A 10.6 10.6 0 0 0 10.2 21.6 L 10.2 14.4 A 10.6 10.6 0 0 0 19.2 5.6 Z"
          fill="none"
          stroke="#593a09"
          strokeWidth="0.6"
          strokeOpacity="0.4"
        />
      </svg>

      <div
        className="relative z-10 w-full h-full flex items-center justify-between"
        style={{ paddingLeft: '2.2mm', paddingRight: '2.2mm' }}
      >
        <LaurelSprig side="left" />
        <div className="flex flex-col items-center justify-center text-center leading-none min-w-0 flex-1 px-0.5">
          <span
            className="print-card-bn-serif font-extrabold tracking-[0.008em] whitespace-nowrap"
            style={{
              fontSize: '6.15px',
              lineHeight: 1.24,
              color: '#2a1803',
              textShadow: '0 0.25px 0 rgba(255, 248, 222, 0.85)',
            }}
          >
            স্বাস্থ্য পরিসেবক
          </span>
          <span
            className="print-card-en-sans font-extrabold uppercase tracking-[0.045em] whitespace-nowrap"
            style={{
              fontSize: '4.1px',
              lineHeight: 1.12,
              marginTop: '0.1mm',
              color: '#2d1c05',
              textShadow: '0 0.2px 0 rgba(255, 248, 222, 0.72)',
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

export function DoctorIdCard({ doctor }) {
  const reactId = useId();
  const uid = reactId.replace(/:/g, '');

  if (!doctor) return null;

  const rawName = String(doctor.fullName || doctor.name || '').trim();
  const cleanName = DoctorModel.stripDoctorPrefix(rawName);
  const displayName = (cleanName || 'Practitioner').toUpperCase();
  const fatherName = String(
    doctor.fatherName || doctor.guardianName || doctor.so || doctor.parentName || ''
  ).trim();

  const at = replaceStateAliasesInText(doctor.permanentAddress?.at || doctor.chamberAddress?.at || '', 'en');
  const po = replaceStateAliasesInText(doctor.permanentAddress?.po || doctor.chamberAddress?.po || '', 'en');
  const ps = replaceStateAliasesInText(doctor.permanentAddress?.ps || doctor.chamberAddress?.ps || '', 'en');
  const dist = doctor.permanentAddress?.dist || doctor.chamberAddress?.dist || doctor.district || '';
  const dob = formatDob(doctor.dob);
  const mob = String(doctor.phone || '').trim();
  const pin = doctor.permanentAddress?.pin || doctor.chamberAddress?.pin || '';
  const bloodGroup = String(doctor.bloodGroup || 'O+').trim().toUpperCase();
  const membershipId = String(doctor.membershipId || '').trim();
  const photo = doctor.photo || doctor.avatarUrl;
  const expiryLabel = getValidityExpiryLabel(doctor);

  const detailRows = [
    { label: 'At', value: at || '—' },
    { label: 'P.O.', value: po || '—' },
    { label: 'P.S.', value: ps || '—' },
    { label: 'Dist.', value: dist || '—' },
    { label: 'D.O.B.', value: dob || '—', isDob: true },
    { label: 'Phone', value: mob || '—', isPhone: true },
    {
      label: 'PIN',
      value: pin || '—',
      secondaryLabel: 'Blood Grp',
      secondaryValue: bloodGroup,
      isCombined: true,
    },
  ];

  // Landscape notched details box SVG path (matches ~46.8mm × 25.5mm box ratio)
  const notchedPath =
    'M 10 2 L 230 2 A 8 8 0 0 0 238 10 L 238 118 A 8 8 0 0 0 230 126 L 10 126 A 8 8 0 0 0 2 118 L 2 10 A 8 8 0 0 0 10 2 Z';
  const innerNotchedPath =
    'M 12 4.2 L 228 4.2 A 10 10 0 0 0 235.8 12 L 235.8 116 A 10 10 0 0 0 228 123.8 L 12 123.8 A 10 10 0 0 0 4.2 116 L 4.2 12 A 10 10 0 0 0 12 4.2 Z';

  return (
    <div
      id="printable-doctor-card"
      className="print-doctor-card print-card-en-sans relative overflow-hidden select-none flex flex-col justify-between"
      style={{
        width: '85.6mm',
        height: '53.98mm',
        maxWidth: '85.6mm',
        maxHeight: '53.98mm',
        boxSizing: 'border-box',
        backgroundColor: '#fbf8ef',
        border: '0.28mm solid #c5a35a',
        borderRadius: '3.18mm',
      }}
    >
      {/* Parchment background & golden mandala corner filigree */}
      <CardCornerFiligree uid={uid} />

      {/* Main Content Stack */}
      <div
        className="relative z-10 flex-1 min-h-0 flex flex-col"
        style={{ padding: '1.7mm 3.2mm 0.85mm 3.2mm' }}
      >
        {/* 1. Centered Header: Org Title + Reg. No. & ID Strip */}
        <div className="w-full flex flex-col items-center text-center shrink-0">
          <h1
            className="print-card-bn-serif font-extrabold tracking-[0.005em] whitespace-nowrap"
            style={{
              fontSize: '9.4px',
              lineHeight: 1.24,
              color: '#8e6520',
              textShadow: '0 0.3px 0 rgba(255, 245, 208, 0.9)',
            }}
          >
            আরোগ্য ভারতী গ্রামীণ স্বাস্থ্য পরিসেবক
          </h1>
          <p
            className="print-card-en-sans font-bold uppercase tracking-[0.06em] leading-none whitespace-nowrap"
            style={{
              fontSize: '4.85px',
              marginTop: '0.24mm',
              color: '#8c6626',
            }}
          >
            AROGYA BHARTI GRAMIN SWASTHYA PARISHEBAK
          </p>

          {/* Reg. No. & ID directly below organization name */}
          <div
            className="w-full flex items-center justify-center gap-2 font-bold"
            style={{
              marginTop: '0.68mm',
              paddingBottom: '0.52mm',
              borderBottom: '0.22mm solid rgba(182, 144, 63, 0.5)',
              fontSize: '5.15px',
              lineHeight: 1.15,
              color: '#5a4318',
            }}
          >
            <span className="font-extrabold tracking-[0.02em] whitespace-nowrap">
              Reg. No. : <span style={{ color: '#0c4328' }}>IV - 160300984/ 2026</span>
            </span>
            {membershipId && (
              <>
                <span style={{ color: '#b58d3b', fontWeight: 600 }}>|</span>
                <span className="font-extrabold tracking-[0.03em] whitespace-nowrap">
                  ID : <span style={{ color: '#0c4328' }}>{membershipId}</span>
                </span>
              </>
            )}
          </div>
        </div>

        {/* 2. CR80 Landscape Body: Left Rounded-Rect Portrait + Valid up to | Right Plaque + Details + Signature */}
        <div
          className="flex-1 min-h-0 flex items-stretch"
          style={{ gap: '2.8mm', marginTop: '1mm' }}
        >
          {/* Left Column: Double Gold Rounded-Rectangle Photo Frame + Validity Expiry */}
          <div
            className="shrink-0 flex flex-col items-center justify-between"
            style={{ width: '28.8mm', paddingTop: '0.3mm', paddingBottom: '0.5mm' }}
          >
            <div
              className="w-full flex-1 min-h-0 flex items-center justify-center"
              style={{
                border: '0.45mm solid #9e7628',
                borderRadius: '3.2mm',
                padding: '0.65mm',
                backgroundColor: '#fffdf7',
                boxShadow: 'inset 0 0 0 0.25mm rgba(212, 174, 85, 0.4)',
              }}
            >
              <div
                className="w-full h-full overflow-hidden bg-slate-100"
                style={{ borderRadius: '2.5mm' }}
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

            {/* Validity line showing expire month & year (joining date + 5 years) */}
            <p
              className="print-card-en-sans font-extrabold text-center whitespace-nowrap shrink-0"
              style={{
                marginTop: '1.2mm',
                fontSize: '6.35px',
                lineHeight: 1.15,
                color: '#b91c1c',
                letterSpacing: '0.015em',
              }}
            >
              {expiryLabel ? `Valid up to ${expiryLabel}` : 'Valid up to —'}
            </p>
          </div>

          {/* Right Column: Soft Gold Plaque + Compact Details Box + President Signature */}
          <div className="flex-1 min-w-0 flex flex-col justify-between items-end">
            {/* Soft Gold Plaque centered above compact details box */}
            <div
              className="w-full flex justify-center shrink-0"
              style={{ maxWidth: '47.6mm', marginTop: '0.15mm' }}
            >
              <DesignationPlaque uid={uid} />
            </div>

            {/* Notched Light Cream Details Panel with Subtle Right-Side Logo Watermark */}
            <div
              className="w-full flex-1 min-h-0 flex items-center justify-end"
              style={{ marginTop: '0.7mm' }}
            >
              <div
                className="relative w-full flex flex-col justify-center overflow-hidden"
                style={{
                  padding: '1.7mm 2.2mm 1.55mm 2.8mm',
                  maxWidth: '47.6mm',
                }}
              >
                <svg
                  viewBox="0 0 240 128"
                  className="pointer-events-none absolute inset-0 w-full h-full"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <defs>
                    <linearGradient id={`${uid}-details-fill`} x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#fdf7e7" stopOpacity="0.96" />
                      <stop offset="50%" stopColor="#faf1d9" stopOpacity="0.95" />
                      <stop offset="100%" stopColor="#fdf6e4" stopOpacity="0.96" />
                    </linearGradient>
                  </defs>

                  <path d={notchedPath} fill={`url(#${uid}-details-fill)`} />
                  <path d={notchedPath} fill="none" stroke="#a77e2c" strokeWidth="1.25" />
                  <path d={innerNotchedPath} fill="none" stroke="#fcf2d4" strokeWidth="0.65" strokeOpacity="0.88" />
                  <path d={innerNotchedPath} fill="none" stroke="#85601a" strokeWidth="0.5" strokeOpacity="0.7" />
                </svg>

                {/* Subtle Logo Watermark positioned on the right inside details box (reduced opacity) */}
                <div
                  className="pointer-events-none absolute inset-[0.9mm] flex items-center justify-end overflow-hidden"
                  style={{ paddingRight: '1.4mm' }}
                  aria-hidden="true"
                >
                  <img
                    src="/logo.png"
                    alt=""
                    className="object-contain select-none"
                    style={{
                      width: '16.2mm',
                      height: '16.2mm',
                      opacity: 0.14,
                      mixBlendMode: 'multiply',
                      filter: 'saturate(0.95) contrast(1.05)',
                    }}
                  />
                </div>

                {/* Crisp left-aligned details table */}
                <div
                  className="relative z-10 w-full text-left flex flex-col items-start justify-center"
                  style={{ color: '#0e1f14' }}
                >
                  {/* Name & Father section */}
                  <div
                    className="w-full"
                    style={{
                      paddingBottom: '0.65mm',
                      marginBottom: '0.65mm',
                      borderBottom: '0.2mm solid rgba(156, 120, 48, 0.42)',
                      lineHeight: 1.24,
                    }}
                  >
                    <div className="break-words">
                      <span
                        className="font-extrabold uppercase tracking-[0.02em]"
                        style={{ fontSize: '5px', color: '#5a4318' }}
                      >
                        NAME :{' '}
                      </span>
                      <span
                        className="font-black uppercase tracking-[0.02em]"
                        style={{
                          fontSize: displayName.length > 22 ? '5.8px' : displayName.length > 17 ? '6.3px' : '6.8px',
                          color: '#0c4328',
                        }}
                      >
                        {displayName}
                      </span>
                    </div>
                    <div className="break-words" style={{ fontSize: '5px', marginTop: '0.18mm' }}>
                      <span className="font-extrabold" style={{ color: '#2b2010' }}>
                        Father :{' '}
                      </span>
                      {fatherName && (
                        <span className="font-bold uppercase" style={{ color: '#0e1f14' }}>
                          {fatherName}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Address, D.O.B., Phone, PIN & Blood Group (decreased font size) */}
                  <div
                    className="w-full flex flex-col items-start"
                    style={{
                      fontSize: '5.05px',
                      lineHeight: 1.38,
                    }}
                  >
                    {detailRows.map((row) => (
                      <div
                        key={row.label}
                        className="w-full font-bold tracking-[0.015em] break-words"
                      >
                        {row.isCombined ? (
                          <span className="inline-flex flex-wrap items-center" style={{ columnGap: '1.25mm' }}>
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
                            <span
                              className="font-extrabold uppercase"
                              style={row.isDob ? { color: '#c81e1e' } : undefined}
                            >
                              {row.label} :{' '}
                            </span>
                            <span
                              className="uppercase font-bold"
                              style={
                                row.isDob
                                  ? { color: '#c81e1e', fontWeight: 800 }
                                  : row.isPhone
                                    ? { color: '#0c4328', fontWeight: 800 }
                                    : undefined
                              }
                            >
                              {row.value}
                            </span>
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Compact President Signature */}
            <div
              className="w-full flex justify-end shrink-0"
              style={{ marginTop: '0.5mm', paddingRight: '0.7mm' }}
            >
              <div className="flex flex-col items-center text-center">
                <img
                  src="/president-signature.png"
                  alt="President Signature"
                  className="object-contain select-none pointer-events-none"
                  style={{
                    height: '3.6mm',
                    width: 'auto',
                    maxWidth: '17.5mm',
                    mixBlendMode: 'multiply',
                  }}
                />
                <span
                  className="block font-bold tracking-[0.05em] uppercase"
                  style={{
                    minWidth: '13.5mm',
                    borderTop: '0.22mm solid rgba(142, 109, 44, 0.85)',
                    paddingTop: '0.35mm',
                    marginTop: '0.2mm',
                    fontSize: '4.1px',
                    lineHeight: 1,
                    color: '#0c4328',
                  }}
                >
                  President
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Full-width Deep Forest Green Footer Bar with Gold Top Trim */}
      <div className="relative z-10 w-full shrink-0">
        <div
          className="w-full"
          style={{
            height: '0.4mm',
            background: 'linear-gradient(90deg, #8b631b 0%, #dfc06a 50%, #8b631b 100%)',
          }}
        />
        <div
          className="w-full flex items-center justify-center px-3"
          style={{
            height: '3.4mm',
            backgroundColor: '#0b472b',
          }}
        >
          <p
            className="print-card-en-sans font-bold uppercase tracking-[0.065em] text-center whitespace-nowrap"
            style={{
              fontSize: '4.4px',
              color: '#efe2b8',
              lineHeight: 1,
            }}
          >
            AROGYA BHARTI GRAMIN SWASTHYA PARISHEBAK – INDIA
          </p>
        </div>
      </div>
    </div>
  );
}
