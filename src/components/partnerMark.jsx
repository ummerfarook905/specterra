import { getUploadUrl } from "../api/uploadApi";

// A partner's uploaded logo, or a styled wordmark when there is no logo.
// Used by the public website and by the admin preview.
export default function PartnerMark({ partner }) {
  if (partner.logo) {
    return (
      <img
        src={getUploadUrl(partner.logo)}
        alt={partner.name}
        className="max-h-20 max-w-full object-contain"
      />
    );
  }

  const wordmark = (
    <span
      className={`font-extrabold tracking-tight ${
        partner.isItalic ? "italic" : ""
      }`}
      style={{ color: partner.color, fontSize: `${partner.fontSize}px` }}
    >
      {partner.name}
    </span>
  );

  return (
    <div className="flex max-w-full flex-col items-center justify-center">
      <div className="flex items-center justify-center gap-2">
        {partner.symbol && (
          <span
            className="font-bold"
            style={{
              color: partner.symbolColor || partner.color,
              fontSize: `${partner.symbolSize}px`,
            }}
          >
            {partner.symbol}
          </span>
        )}

        {partner.badgeColor ? (
          <span
            className="flex h-14 min-w-32 items-center justify-center px-6 [clip-path:polygon(50%_0%,100%_50%,50%_100%,0%_50%)]"
            style={{ backgroundColor: partner.badgeColor }}
          >
            {wordmark}
          </span>
        ) : (
          wordmark
        )}
      </div>

      {partner.subtitle && (
        <span className="mt-0.5 text-center text-[12px] font-semibold tracking-[3px] text-[#343b40]">
          {partner.subtitle}
        </span>
      )}
    </div>
  );
}
