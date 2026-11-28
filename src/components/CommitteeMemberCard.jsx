import { Link } from 'react-router-dom';

/**
 * Displays a committee person tile matching the home page Block Members portrait grid style.
 */
export function CommitteeMemberCard({ member, hideLocation = false }) {
  const locationText =
    hideLocation || member.level === 'national'
      ? ''
      : [member.district, member.state].filter(Boolean).join(', ');

  const avatarSrc =
    member.photo ||
    `https://ui-avatars.com/api/?name=${encodeURIComponent(
      member.name || 'Member'
    )}&background=159a87&color=ffffff&size=256`;

  const tileContent = (
    <>
      <div className="w-full aspect-square rounded-md overflow-hidden bg-[#eef7f8] border border-[#dce8ec]">
        <img
          src={avatarSrc}
          alt={member.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
          onError={(e) => {
            e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
              member.name || 'Member'
            )}&background=159a87&color=ffffff&size=256`;
          }}
        />
      </div>

      <h3 className="mt-1.5 sm:mt-2 text-[11px] sm:text-xs font-semibold text-[#123b5d] group-hover:text-[#159a87] transition-colors leading-snug line-clamp-2">
        {member.name}
      </h3>

      {member.designation && (
        <p className="mt-0.5 text-[10px] sm:text-[11px] font-bold text-[#159a87] leading-tight line-clamp-1">
          {member.designation}
        </p>
      )}

      {locationText && (
        <p className="mt-0.5 text-[10px] text-[#607586] leading-tight line-clamp-1">
          {locationText}
        </p>
      )}
    </>
  );

  const tileClasses = 'flex flex-col items-center text-center group sm:w-28';

  if (member.doctorId) {
    return (
      <Link to={`/doctors/${member.doctorId}`} className={tileClasses}>
        {tileContent}
      </Link>
    );
  }

  return <div className={tileClasses}>{tileContent}</div>;
}
