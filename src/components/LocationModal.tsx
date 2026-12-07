import React, { useEffect, useState } from 'react';
import { Check, Copy, MapPin, X } from 'lucide-react';
import { EventOverrides, Language, resolveEventContent } from '../utils/invitationLogic';

interface LocationModalProps {
  open: boolean;
  language: Language;
  eventOverrides?: EventOverrides | null;
  onClose: () => void;
}

export const LocationModal: React.FC<LocationModalProps> = ({
  open,
  language,
  eventOverrides,
  onClose,
}) => {
  const [copied, setCopied] = useState(false);
  const t = resolveEventContent(language, eventOverrides);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const fullAddress = `${t.venueName}, ${t.streetAddress}, ${t.cityState}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(fullAddress);
    } catch {
      // Clipboard API fallback when headless or restricted
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2500);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#3C2F28]/35 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="location-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="paper-card relative w-full max-w-md rounded-[24px] p-6 sm:p-7">
        <button
          type="button"
          onClick={onClose}
          aria-label={t.closeLocationAria}
          className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full text-[#6B5A51] transition-colors hover:bg-[#EFE4D8] hover:text-[#4F423B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B88C7D]"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="text-center">
          <p className="text-xs font-bold tracking-[0.22em] text-[#7A685F] uppercase">
            {t.modalEyebrow}
          </p>
          <h3 id="location-modal-title" className="mt-1.5 text-xl font-bold text-[#4F423B]">
            {t.venueName}
          </h3>
          <p className="mt-1 text-sm text-[#6B5A51]">
            {t.streetAddress} · {t.cityState}
          </p>
        </div>

        <div className="mt-5 overflow-hidden rounded-2xl border border-[#E4D1C5] bg-[#F7F0E7] p-4">
          <svg
            viewBox="0 0 360 150"
            className="h-36 w-full rounded-xl bg-[#FCF8F2]"
            role="img"
            aria-label={t.venueName}
          >
            <path
              d="M0 112 Q90 88 180 105 T360 92"
              fill="none"
              stroke="#E6D5C6"
              strokeWidth="12"
              strokeLinecap="round"
            />
            <path
              d="M115 0 Q135 72 185 150"
              fill="none"
              stroke="#EADCCF"
              strokeWidth="9"
              strokeLinecap="round"
            />
            <circle cx="255" cy="46" r="26" fill="#E8EFE4" opacity="0.7" />
            <circle cx="80" cy="48" r="20" fill="#F4E3DC" opacity="0.65" />
            <g transform="translate(180, 68)">
              <circle cx="0" cy="18" r="14" fill="#EBB2A1" opacity="0.35" />
              <path
                d="M0 -18 C-11 -18 -19 -10 -19 1 C-19 13 0 24 0 24 C0 24 19 13 19 1 C19 -10 11 -18 0 -18 Z"
                fill="#E39F8C"
              />
              <circle cx="0" cy="0" r="6" fill="#FCF8F2" />
            </g>
            <text
              x="180"
              y="136"
              textAnchor="middle"
              fill="#6B5A51"
              fontSize="11"
              fontWeight="600"
            >
              {t.streetAddress.slice(0, 42)}
            </text>
          </svg>
          <p className="mt-3 text-center text-xs leading-relaxed text-[#6B5A51]">
            {t.parkingNote}
          </p>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex min-h-[44px] items-center gap-2 rounded-full bg-[#EBB2A1] px-6 py-2.5 text-sm font-bold text-[#3F312A] transition-colors hover:bg-[#E39F8C] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B88C7D]"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" aria-hidden="true" />
                <span>{t.addressCopiedLabel}</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" aria-hidden="true" />
                <span>{t.copyAddressLabel}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-[#DFC7BC] bg-[#FAF2EC] px-5 py-2.5 text-sm font-semibold text-[#5B4B43] transition-colors hover:bg-[#F2E3DA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B88C7D]"
          >
            <MapPin className="h-4 w-4 text-[#B77C6C]" aria-hidden="true" />
            <span>{t.doneLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
