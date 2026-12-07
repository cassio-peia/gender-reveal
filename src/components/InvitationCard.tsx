import React, { useEffect, useState } from 'react';
import {
  CalendarPlus,
  CheckCircle2,
  Heart,
  Lock,
  MapPin,
  Minus,
  Pencil,
  Plus,
  Ticket,
  Users,
} from 'lucide-react';
import {
  AttendanceChoice,
  DEFAULT_HERO_IMAGE,
  EventOverrides,
  Language,
  RsvpInput,
  RsvpSubmission,
  ValidationResult,
  buildCalendarIcs,
  resolveEventContent,
  validateRsvpInput,
} from '../utils/invitationLogic';
import { ScatteredQuestionMarks } from './ScatteredQuestionMarks';

interface InvitationCardProps {
  language: Language;
  onChangeLanguage: (lang: Language) => void;
  eventOverrides?: EventOverrides | null;
  submittedRsvp: RsvpSubmission | null;
  onOpenMap: () => void;
  onOpenOrganizer: () => void;
  onSubmitRsvp: (input: RsvpInput, existingRsvp?: RsvpSubmission | null) => Promise<void>;
  onResetSubmitted: () => void;
  submitting: boolean;
  submitError: string | null;
}

export const InvitationCard: React.FC<InvitationCardProps> = ({
  language,
  onChangeLanguage,
  eventOverrides,
  submittedRsvp,
  onOpenMap,
  onOpenOrganizer,
  onSubmitRsvp,
  onResetSubmitted,
  submitting,
  submitError,
}) => {
  const t = resolveEventContent(language, eventOverrides);

  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [buntingImgFailed, setBuntingImgFailed] = useState(false);
  const [footerImgFailed, setFooterImgFailed] = useState(false);
  const [activeSwatchId, setActiveSwatchId] = useState<string | null>(null);
  const [calendarSaved, setCalendarSaved] = useState(false);
  const [showWishes, setShowWishes] = useState(false);

  const [isEditingResponse, setIsEditingResponse] = useState(false);
  const [fullName, setFullName] = useState('');
  const [attendance, setAttendance] = useState<AttendanceChoice | ''>('attending');
  const [guestCount, setGuestCount] = useState<number>(1);
  const [comment, setComment] = useState('');
  const [validationErrors, setValidationErrors] = useState<ValidationResult['errors']>({});

  useEffect(() => {
    setHeroImgFailed(false);
  }, [t.heroImageUrl]);

  useEffect(() => {
    if (!submittedRsvp) {
      setIsEditingResponse(false);
    }
  }, [submittedRsvp]);

  const handleDownloadCalendar = () => {
    const icsContent = buildCalendarIcs(t);
    const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'gender-party-2026-09-21.ics';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
    URL.revokeObjectURL(url);
    setCalendarSaved(true);
    window.setTimeout(() => setCalendarSaved(false), 3000);
  };

  const handleStartEditResponse = () => {
    if (!submittedRsvp) return;
    setFullName(submittedRsvp.fullName);
    setAttendance(submittedRsvp.attendance);
    setGuestCount(
      submittedRsvp.attendance === 'attending'
        ? Math.max(1, submittedRsvp.guestCount || 1)
        : 1
    );
    setComment(submittedRsvp.comment);
    setValidationErrors({});
    setIsEditingResponse(true);
  };

  const handleCancelEdit = () => {
    setIsEditingResponse(false);
    setValidationErrors({});
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const payload: RsvpInput = {
      fullName,
      attendance,
      guestCount: attendance === 'attending' ? guestCount : 0,
      comment,
    };
    const validation = validateRsvpInput(payload, language);
    if (!validation.valid) {
      setValidationErrors(validation.errors);
      return;
    }
    setValidationErrors({});
    await onSubmitRsvp(payload, isEditingResponse ? submittedRsvp : null);
    setIsEditingResponse(false);
  };

  const renderBunting = (label: string) => {
    if (buntingImgFailed) {
      return (
        <svg
          viewBox="0 0 360 54"
          className="mx-auto w-full max-w-[340px]"
          role="img"
          aria-label={label}
        >
          <path
            d="M12 12 Q180 28 348 12"
            fill="none"
            stroke="#B29D90"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          {[
            { x: 40, y: 15, c: '#F2CFD1' },
            { x: 74, y: 18, c: '#F4CBBD' },
            { x: 108, y: 20, c: '#F5E9DA' },
            { x: 142, y: 21, c: '#E6D6C7' },
            { x: 176, y: 22, c: '#F2CFD1' },
            { x: 210, y: 21, c: '#F4CBBD' },
            { x: 244, y: 20, c: '#F5E9DA' },
            { x: 278, y: 18, c: '#E6D6C7' },
            { x: 312, y: 15, c: '#F2CFD1' },
          ].map((flag, i) => (
            <polygon
              key={i}
              points={`${flag.x - 11},${flag.y} ${flag.x + 11},${flag.y} ${flag.x},${flag.y + 24}`}
              fill={flag.c}
              opacity="0.9"
            />
          ))}
        </svg>
      );
    }

    return (
      <div className="w-full max-w-[340px] overflow-hidden">
        <img
          src="/src/assets/images/watercolor_bunting_banner_1796633966218.jpg"
          alt={label}
          referrerPolicy="no-referrer"
          onError={() => setBuntingImgFailed(true)}
          className="mx-auto aspect-[3.6/1] w-full object-cover object-center mix-blend-multiply brightness-[1.03] contrast-[1.04] select-none"
        />
      </div>
    );
  };

  const selectedSwatch = t.swatches.find((s) => s.id === activeSwatchId);
  const isCustomHero = t.heroImageUrl !== DEFAULT_HERO_IMAGE;
  const showTicket = Boolean(submittedRsvp && !isEditingResponse);

  return (
    <article
      aria-label={t.title}
      className="paper-card relative flex flex-col items-center overflow-hidden rounded-[28px] px-7 py-8 text-center sm:px-10 sm:py-10"
    >
      <ScatteredQuestionMarks />

      {/* Subtle Language Switcher (EN | ქარ) */}
      <div className="relative flex w-full justify-end">
        <div
          role="group"
          aria-label="Language"
          className="inline-flex items-center gap-1 rounded-full border border-[#E4D1C5] bg-[#FAF2EA] p-1"
        >
          <button
            type="button"
            onClick={() => {
              onChangeLanguage('en');
              setValidationErrors({});
            }}
            aria-pressed={language === 'en'}
            className={`min-h-[32px] rounded-full px-3 py-1 text-xs font-bold tracking-wide transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B88C7D] ${
              language === 'en'
                ? 'bg-[#EBB2A1] text-[#3F312A]'
                : 'text-[#6B5A51] hover:text-[#4F423B]'
            }`}
          >
            EN
          </button>
          <button
            type="button"
            onClick={() => {
              onChangeLanguage('ka');
              setValidationErrors({});
            }}
            aria-pressed={language === 'ka'}
            className={`min-h-[32px] rounded-full px-3 py-1 text-xs font-bold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B88C7D] ${
              language === 'ka'
                ? 'bg-[#EBB2A1] text-[#3F312A]'
                : 'text-[#6B5A51] hover:text-[#4F423B]'
            }`}
          >
            ქარ
          </button>
        </div>
      </div>

      {/* Top Hero Watercolor Elephant & Balloons (or Organizer Custom Photo) */}
      <div className="relative mt-1 flex flex-col items-center">
        <div className="w-full max-w-[300px]">
          {!heroImgFailed ? (
            <img
              src={t.heroImageUrl}
              alt="Gender Party main celebration illustration"
              referrerPolicy="no-referrer"
              onError={() => setHeroImgFailed(true)}
              className={
                isCustomHero
                  ? 'mx-auto aspect-[4/3] w-full rounded-2xl border border-[#E4D1C5] object-cover shadow-xs select-none'
                  : 'mx-auto aspect-[3/4] w-full object-contain mix-blend-multiply brightness-[1.03] contrast-[1.04] select-none'
              }
            />
          ) : (
            <div className="mx-auto flex aspect-[3/4] w-full flex-col items-center justify-center rounded-2xl bg-[#F6EFE6] p-6">
              <div className="flex items-end gap-3">
                <div className="flex h-20 w-16 items-center justify-center rounded-full bg-[#B9D6E8] text-sm font-bold text-[#4F423B]">
                  BOY
                </div>
                <div className="-translate-y-4 flex h-22 w-18 items-center justify-center rounded-full bg-[#EFE2D2] text-xl font-bold text-[#4F423B]">
                  ?
                </div>
                <div className="flex h-20 w-16 items-center justify-center rounded-full bg-[#F3C6CF] text-sm font-bold text-[#4F423B]">
                  GIRL
                </div>
              </div>
            </div>
          )}
        </div>

        <h1
          className={`${isCustomHero ? 'mt-4' : '-mt-2'} font-bold tracking-tight text-[#4F423B] ${
            language === 'en'
              ? 'font-script text-5xl sm:text-[3.4rem]'
              : 'text-3xl sm:text-[2.3rem]'
          }`}
        >
          {t.title}
        </h1>

        {/* Greeting */}
        <div className="mt-6 max-w-[350px]">
          <h2 className="text-xs font-bold tracking-[0.2em] text-[#6B5A51] uppercase sm:text-[13px]">
            {t.greetingHeading}
          </h2>
          <p className="mt-2.5 text-[15px] leading-relaxed text-[#5E4F47]">
            {t.greetingLineOne} {t.greetingLineTwo}
          </p>
        </div>

        {/* Date & Time */}
        <div className="mt-7 flex flex-col items-center">
          <div className="relative inline-flex items-center justify-center">
            <div className="flex flex-col items-center leading-none tabular-nums">
              <span className="text-[2.85rem] font-bold tracking-[0.06em] text-[#4F423B] sm:text-[3.15rem]">
                {t.dayMonth}
              </span>
              <span className="mt-1 text-2xl font-semibold tracking-[0.24em] text-[#7A685F] sm:text-[1.65rem]">
                {t.year}
              </span>
            </div>
            <span
              aria-hidden="true"
              className="font-script absolute -right-8 -top-2 text-4xl font-semibold text-[#C9A89C] select-none"
            >
              ?
            </span>
          </div>

          <div className="mt-4 space-y-1 text-sm font-medium text-[#6B5A51]">
            <p>{t.arrivalTime}</p>
            <p>{t.celebrationTime}</p>
          </div>

          <button
            type="button"
            onClick={handleDownloadCalendar}
            className="mt-3 inline-flex min-h-[36px] items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold text-[#7A655B] underline decoration-[#D4BEB2] underline-offset-4 transition-colors hover:text-[#4F423B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B88C7D]"
          >
            <CalendarPlus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{calendarSaved ? t.calendarSavedLabel : t.saveCalendarLabel}</span>
          </button>
        </div>

        {/* First Bunting */}
        <div className="my-6 w-full">{renderBunting('Watercolor pastel pennant bunting banner')}</div>

        {/* Location */}
        <div className="flex flex-col items-center">
          <h2 className="text-sm font-bold tracking-[0.22em] text-[#5B4B43] uppercase">
            {t.locationHeading}
          </h2>
          <p className="mt-2 text-[15px] font-medium text-[#5E4F47]">{t.venueName}</p>
          <p className="mt-0.5 text-sm text-[#726158]">
            {t.streetAddress} · {t.cityState}
          </p>
          <button
            type="button"
            onClick={onOpenMap}
            className="mt-4 inline-flex min-h-[42px] items-center gap-2 rounded-full border border-[#DFC7BC] bg-[#F7ECE6] px-6 py-2 text-sm font-semibold text-[#4F423B] shadow-xs transition-all duration-150 hover:bg-[#F1DDD4] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B88C7D] whitespace-nowrap shrink-0"
          >
            <MapPin className="h-4 w-4 text-[#B77C6C]" aria-hidden="true" />
            <span>{t.viewOnMapLabel}</span>
          </button>
        </div>

        {/* Second Bunting */}
        <div className="my-6 w-full">{renderBunting('Decorative watercolor pennant banner')}</div>

        {/* Dress Code */}
        <div className="flex flex-col items-center">
          <h2 className="text-sm font-bold tracking-[0.22em] text-[#5B4B43] uppercase">
            {t.dressCodeHeading}
          </h2>
          <p className="mt-2 max-w-[320px] text-sm leading-relaxed text-[#6B5A51]">
            {t.dressCodeNote}
          </p>

          <div
            className="mt-4 flex items-center justify-center gap-4"
            role="group"
            aria-label={t.dressCodeHeading}
          >
            {t.swatches.map((swatch) => {
              const isSelected = activeSwatchId === swatch.id;
              return (
                <button
                  key={swatch.id}
                  type="button"
                  onClick={() => setActiveSwatchId(isSelected ? null : swatch.id)}
                  onMouseEnter={() => setActiveSwatchId(swatch.id)}
                  aria-label={`${swatch.name}: ${swatch.description}`}
                  aria-pressed={isSelected}
                  className={`relative flex h-11 w-11 items-center justify-center rounded-full border transition-transform duration-150 hover:scale-105 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B88C7D] ${
                    isSelected ? 'border-[#8D6E62] ring-2 ring-[#E8C5B8]' : 'border-[#D9C7BA]'
                  }`}
                  style={{ backgroundColor: swatch.hex }}
                  title={`${swatch.name} — ${swatch.description}`}
                >
                  <span className="sr-only">{swatch.name}</span>
                </button>
              );
            })}
          </div>
          <p className="mt-2.5 min-h-[18px] text-xs font-medium text-[#7A685F]">
            {selectedSwatch
              ? `${selectedSwatch.name} · ${selectedSwatch.description}`
              : t.dressCodeDefaultCaption}
          </p>
        </div>

        {/* Seamless Divider */}
        <div
          aria-hidden="true"
          className="my-8 h-px w-3/4 bg-gradient-to-r from-transparent via-[#DFCBBF] to-transparent"
        />

        {/* Wishlist Visual Section (Warm Wishes Only — No Gifts or Money) */}
        <div className="flex flex-col items-center text-center">
          <h2 className="text-sm font-bold tracking-[0.22em] text-[#5B4B43] uppercase">
            {t.wishlistHeading}
          </h2>
          <p className="mt-2.5 max-w-[330px] text-sm leading-relaxed text-[#6B5A51]">
            {t.wishlistNote}
          </p>

          <div className="relative mt-5 inline-flex items-center justify-center">
            <button
              type="button"
              onClick={() => setShowWishes((prev) => !prev)}
              aria-expanded={showWishes}
              className="group relative inline-flex min-h-[68px] min-w-[205px] items-center justify-center px-8 py-3 text-sm font-bold tracking-[0.16em] text-[#4F423B] uppercase transition-transform duration-150 hover:scale-[1.03] active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B88C7D]"
            >
              <svg
                viewBox="0 0 230 86"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full drop-shadow-[0_6px_14px_rgba(148,116,102,0.14)]"
              >
                <path
                  d="M48 68 C22 68 10 53 16 38 C20 26 33 22 44 25 C50 11 69 5 86 12 C98 4 123 4 137 14 C153 7 175 13 182 28 C198 26 214 35 215 49 C216 62 201 69 183 68 Z"
                  fill="#FBF2EC"
                  stroke="#E5C8BC"
                  strokeWidth="2"
                />
              </svg>
              <span className="relative z-10 inline-flex items-center gap-2 whitespace-nowrap shrink-0">
                <Heart className="h-4 w-4 text-[#C38474]" aria-hidden="true" />
                <span>{t.wishlistButtonLabel}</span>
              </span>
            </button>
            <span
              aria-hidden="true"
              className="font-script -ml-2 -mt-8 text-3xl font-semibold text-[#C9A89C] select-none"
            >
              ?
            </span>
          </div>

          {showWishes && (
            <div className="mt-3 max-w-[310px] rounded-2xl border border-[#E6D4C8] bg-[#FFFDF9] px-4 py-3 text-xs leading-relaxed text-[#6B5A51]">
              <p className="font-semibold text-[#4F423B]">{t.wishesRevealTitle}</p>
              <p className="mt-1">{t.wishesRevealText}</p>
            </div>
          )}
        </div>

        {/* Seamless Divider */}
        <div
          aria-hidden="true"
          className="my-8 h-px w-3/4 bg-gradient-to-r from-transparent via-[#DFCBBF] to-transparent"
        />

        {/* RSVP Form or Confirmation Ticket Section */}
        <div className="w-full max-w-[370px]">
          <div className="text-center">
            <h2 className="text-sm font-bold tracking-[0.22em] text-[#5B4B43] uppercase">
              {t.rsvpHeading}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#6B5A51]">
              {t.rsvpLeadBeforeDate}{' '}
              <span className="font-semibold text-[#4F423B]">{t.replyByDate}</span>.
            </p>
          </div>

          {showTicket && submittedRsvp ? (
            <div
              data-testid="rsvp-confirmation"
              className="relative mt-6 overflow-hidden rounded-[22px] border border-[#DFC7BC] bg-[#FFFDF9] text-left shadow-[0_10px_28px_rgba(128,98,82,0.08)]"
            >
              {/* Ticket Header Band */}
              <div className="bg-[#FAF0E8] px-5 py-4 text-center">
                <p className="inline-flex items-center gap-1.5 text-[11px] font-bold tracking-[0.18em] text-[#8A695B] uppercase">
                  <Ticket className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{t.ticketEyebrow}</span>
                </p>
                <div className="mt-2.5 flex items-center justify-center gap-2">
                  <CheckCircle2 className="h-5 w-5 text-[#8F5546] shrink-0" aria-hidden="true" />
                  <h3 className="text-base font-bold text-[#4F423B]">
                    {t.thankYouPrefix} {submittedRsvp.fullName}!
                  </h3>
                </div>
                <div className="mt-2 flex justify-center">
                  <span
                    className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-bold ${
                      submittedRsvp.attendance === 'attending'
                        ? 'bg-[#E8F2EB] text-[#3C5644]'
                        : 'bg-[#F4E6E2] text-[#7A493F]'
                    }`}
                  >
                    {submittedRsvp.attendance === 'attending'
                      ? t.attendingOptionLabel
                      : t.decliningOptionLabel}
                  </span>
                </div>
              </div>

              {/* Perforated Ticket Edge */}
              <div className="relative flex items-center" aria-hidden="true">
                <span className="-ml-2.5 h-5 w-5 rounded-full border border-[#DFC7BC] bg-[#FCF8F2]" />
                <div className="flex-1 border-t border-dashed border-[#DFC7BC]" />
                <span className="-mr-2.5 h-5 w-5 rounded-full border border-[#DFC7BC] bg-[#FCF8F2]" />
              </div>

              {/* Ticket Body Details */}
              <div className="space-y-3 px-5 py-4 text-sm">
                <div className="flex items-start justify-between gap-3">
                  <span className="text-xs font-bold tracking-wider text-[#8B766C] uppercase">
                    {t.ticketDateTimeLabel}
                  </span>
                  <span className="text-right text-xs font-semibold text-[#4F423B] tabular-nums">
                    {t.dayMonth}.{t.year}
                  </span>
                </div>

                {submittedRsvp.attendance === 'attending' && (
                  <div className="flex items-start justify-between gap-3">
                    <span className="text-xs font-bold tracking-wider text-[#8B766C] uppercase">
                      {t.ticketGuestsCountLabel}
                    </span>
                    <span className="text-right text-xs font-bold text-[#4F423B] tabular-nums">
                      {submittedRsvp.guestCount || 1}{' '}
                      {(submittedRsvp.guestCount || 1) === 1
                        ? t.ticketPersonSingular
                        : t.ticketPersonPlural}
                    </span>
                  </div>
                )}

                <div className="flex items-start justify-between gap-3">
                  <span className="text-xs font-bold tracking-wider text-[#8B766C] uppercase shrink-0">
                    {t.ticketLocationLabel}
                  </span>
                  <span className="text-right text-xs font-semibold text-[#4F423B]">
                    {t.venueName}
                  </span>
                </div>

                {submittedRsvp.comment && (
                  <div className="rounded-xl bg-[#FAF4EC] px-3.5 py-2.5">
                    <p className="text-[11px] font-bold tracking-wider text-[#8B766C] uppercase">
                      {t.ticketWishLabel}
                    </p>
                    <p className="mt-1 text-xs italic leading-relaxed text-[#5E4F47]">
                      “{submittedRsvp.comment}”
                    </p>
                  </div>
                )}

                <div className="flex flex-col gap-2 pt-2">
                  <button
                    type="button"
                    onClick={handleStartEditResponse}
                    className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-full border border-[#DFC7BC] bg-[#FAF2EC] px-5 py-2 text-xs font-bold text-[#4F423B] transition-colors hover:bg-[#F2E3DA] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B88C7D]"
                  >
                    <Pencil className="h-3.5 w-3.5 text-[#A46D5E]" aria-hidden="true" />
                    <span>{t.editResponseLabel}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setFullName('');
                      setAttendance('attending');
                      setGuestCount(1);
                      setComment('');
                      onResetSubmitted();
                    }}
                    className="inline-flex min-h-[34px] items-center justify-center text-xs font-semibold text-[#8A766C] underline decoration-[#D4BEB2] underline-offset-4 transition-colors hover:text-[#4F423B]"
                  >
                    {t.sendAnotherLabel}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4 text-left">
              <div>
                <label
                  htmlFor="rsvp-full-name"
                  className="block text-xs font-bold tracking-[0.12em] text-[#6B5A51] uppercase"
                >
                  {t.fullNameLabel}
                </label>
                <input
                  id="rsvp-full-name"
                  name="fullName"
                  type="text"
                  value={fullName}
                  onChange={(e) => {
                    setFullName(e.target.value);
                    if (validationErrors.fullName) {
                      setValidationErrors((prev) => ({ ...prev, fullName: undefined }));
                    }
                  }}
                  placeholder={t.fullNamePlaceholder}
                  aria-invalid={Boolean(validationErrors.fullName)}
                  aria-describedby={validationErrors.fullName ? 'rsvp-fullname-error' : undefined}
                  className="mt-1.5 min-h-[44px] w-full rounded-xl border border-[#DFCDC1] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#4F423B] placeholder:text-[#A49389] transition-colors focus:border-[#C99B8C] focus:outline-none focus:ring-2 focus:ring-[#F0D3C8]"
                />
                {validationErrors.fullName && (
                  <p
                    id="rsvp-fullname-error"
                    role="alert"
                    className="mt-1.5 text-xs font-medium text-[#A84E3E]"
                  >
                    {validationErrors.fullName}
                  </p>
                )}
              </div>

              <fieldset>
                <legend className="text-xs font-bold tracking-[0.12em] text-[#6B5A51] uppercase">
                  {t.attendanceLabel}
                </legend>
                <div className="mt-2 space-y-2">
                  <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border border-[#E5D5CA] bg-[#FFFDF9] px-3.5 py-2 transition-colors hover:border-[#D3B6A9] has-[:checked]:border-[#D39E8E] has-[:checked]:bg-[#FCF1EC]">
                    <input
                      type="radio"
                      name="attendance"
                      value="attending"
                      checked={attendance === 'attending'}
                      onChange={() => {
                        setAttendance('attending');
                        setValidationErrors((prev) => ({
                          ...prev,
                          attendance: undefined,
                          guestCount: undefined,
                        }));
                      }}
                      className="h-4 w-4 accent-[#C98574]"
                    />
                    <span className="text-sm font-medium text-[#4F423B]">
                      {t.attendingOptionLabel}
                    </span>
                  </label>

                  <label className="flex min-h-[44px] cursor-pointer items-center gap-3 rounded-xl border border-[#E5D5CA] bg-[#FFFDF9] px-3.5 py-2 transition-colors hover:border-[#D3B6A9] has-[:checked]:border-[#D39E8E] has-[:checked]:bg-[#FCF1EC]">
                    <input
                      type="radio"
                      name="attendance"
                      value="declining"
                      checked={attendance === 'declining'}
                      onChange={() => {
                        setAttendance('declining');
                        setValidationErrors((prev) => ({
                          ...prev,
                          attendance: undefined,
                          guestCount: undefined,
                        }));
                      }}
                      className="h-4 w-4 accent-[#C98574]"
                    />
                    <span className="text-sm font-medium text-[#4F423B]">
                      {t.decliningOptionLabel}
                    </span>
                  </label>
                </div>
                {validationErrors.attendance && (
                  <p role="alert" className="mt-1.5 text-xs font-medium text-[#A84E3E]">
                    {validationErrors.attendance}
                  </p>
                )}
              </fieldset>

              {/* Conditional Guest Count when Attending */}
              {attendance === 'attending' && (
                <div className="rounded-xl border border-[#E5D5CA] bg-[#FFFDF9] px-3.5 py-3">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <label
                        htmlFor="rsvp-guest-count"
                        className="flex items-center gap-1.5 text-xs font-bold tracking-[0.1em] text-[#6B5A51] uppercase"
                      >
                        <Users className="h-3.5 w-3.5 text-[#B77C6C]" aria-hidden="true" />
                        <span>{t.guestCountLabel}</span>
                      </label>
                      <p className="mt-0.5 text-[11px] text-[#8A766C]">{t.guestCountHint}</p>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setGuestCount((c) => Math.max(1, c - 1))}
                        disabled={guestCount <= 1}
                        aria-label={`${t.guestCountLabel} -`}
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-[#DFC7BC] bg-[#FAF2EC] text-[#4F423B] transition-colors hover:bg-[#F2E3DA] disabled:opacity-40"
                      >
                        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>

                      <input
                        id="rsvp-guest-count"
                        type="number"
                        min={1}
                        max={20}
                        value={guestCount}
                        onChange={(e) => {
                          const parsed = Number.parseInt(e.target.value, 10);
                          setGuestCount(Number.isNaN(parsed) ? 1 : Math.max(1, Math.min(20, parsed)));
                        }}
                        className="h-9 w-12 rounded-lg border border-[#DFCDC1] bg-white text-center text-sm font-bold text-[#4F423B] tabular-nums focus:border-[#C99B8C] focus:outline-none"
                      />

                      <button
                        type="button"
                        onClick={() => setGuestCount((c) => Math.min(20, c + 1))}
                        disabled={guestCount >= 20}
                        aria-label={`${t.guestCountLabel} +`}
                        className="flex h-9 w-9 items-center justify-center rounded-full border border-[#DFC7BC] bg-[#FAF2EC] text-[#4F423B] transition-colors hover:bg-[#F2E3DA] disabled:opacity-40"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                  {validationErrors.guestCount && (
                    <p role="alert" className="mt-1.5 text-xs font-medium text-[#A84E3E]">
                      {validationErrors.guestCount}
                    </p>
                  )}
                </div>
              )}

              <div>
                <label
                  htmlFor="rsvp-comment"
                  className="block text-xs font-bold tracking-[0.12em] text-[#6B5A51] uppercase"
                >
                  {t.commentLabel}{' '}
                  <span className="font-normal lowercase text-[#8D7A70]">
                    {t.commentOptionalSuffix}
                  </span>
                </label>
                <textarea
                  id="rsvp-comment"
                  name="comment"
                  rows={3}
                  value={comment}
                  onChange={(e) => {
                    setComment(e.target.value);
                    if (validationErrors.comment) {
                      setValidationErrors((prev) => ({ ...prev, comment: undefined }));
                    }
                  }}
                  placeholder={t.commentPlaceholder}
                  aria-invalid={Boolean(validationErrors.comment)}
                  className="mt-1.5 w-full resize-none rounded-xl border border-[#DFCDC1] bg-[#FFFDF9] px-3.5 py-2.5 text-sm text-[#4F423B] placeholder:text-[#A49389] transition-colors focus:border-[#C99B8C] focus:outline-none focus:ring-2 focus:ring-[#F0D3C8]"
                />
                {validationErrors.comment && (
                  <p role="alert" className="mt-1 text-xs font-medium text-[#A84E3E]">
                    {validationErrors.comment}
                  </p>
                )}
              </div>

              {submitError && (
                <p role="alert" className="text-center text-xs font-medium text-[#A84E3E]">
                  {submitError}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1 text-center">
                {isEditingResponse && (
                  <button
                    type="button"
                    onClick={handleCancelEdit}
                    className="inline-flex min-h-[44px] items-center justify-center rounded-full border border-[#DFC7BC] bg-[#FAF2EC] px-5 py-2.5 text-xs font-bold text-[#5B4B43] transition-colors hover:bg-[#F2E3DA]"
                  >
                    {t.cancelEditLabel}
                  </button>
                )}
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex min-h-[44px] min-w-[150px] items-center justify-center rounded-full bg-[#EBB2A1] px-8 py-2.5 text-sm font-bold tracking-[0.12em] text-[#3F312A] uppercase shadow-xs transition-all duration-150 hover:bg-[#E39F8C] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B88C7D] whitespace-nowrap shrink-0"
                >
                  {submitting
                    ? t.sendingLabel
                    : isEditingResponse
                      ? t.saveChangesLabel
                      : t.sendLabel}
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Footer Closing Line & Sleeping Baby Elephant on Cloud */}
        <footer className="mt-10 flex flex-col items-center text-center">
          <p className="max-w-[320px] text-xs font-bold tracking-[0.2em] text-[#5B4B43] uppercase sm:text-[13px]">
            {t.closingLine}
          </p>

          <div className="mt-2 w-full max-w-[285px]">
            {!footerImgFailed ? (
              <img
                src="/src/assets/images/elephant_sleeping_cloud_1796633965706.jpg"
                alt="Watercolor baby elephant wearing a tiny party hat sleeping peacefully on a fluffy cloud"
                referrerPolicy="no-referrer"
                onError={() => setFooterImgFailed(true)}
                className="mx-auto aspect-[4/3] w-full object-contain mix-blend-multiply brightness-[1.03] contrast-[1.04] select-none"
              />
            ) : (
              <div className="mx-auto flex aspect-[4/3] w-full items-center justify-center rounded-2xl bg-[#F6EFE6] p-4 text-xs text-[#726158]">
                Sleeping baby elephant on a watercolor cloud
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onOpenOrganizer}
            className="mt-3 inline-flex min-h-[40px] items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-semibold text-[#8A756B] transition-colors hover:bg-[#F5EBE0] hover:text-[#4F423B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B88C7D]"
          >
            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{t.organizerButtonLabel}</span>
          </button>
        </footer>
      </div>
    </article>
  );
};
