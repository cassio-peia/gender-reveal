import React, { useEffect, useRef, useState } from 'react';
import {
  Check,
  Cloud,
  Copy,
  Database,
  HardDrive,
  ImagePlus,
  Lock,
  MapPin,
  Pencil,
  RotateCcw,
  Search,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import {
  AttendanceChoice,
  DEFAULT_HERO_IMAGE,
  EventOverrides,
  Language,
  ORGANIZER_PIN,
  RsvpFilter,
  RsvpInput,
  RsvpSubmission,
  TRANSLATIONS,
  filterAndSearchRsvps,
  formatGuestListForCopy,
  isSafeImageUrl,
  resolveEventContent,
  summarizeAttendance,
  validateRsvpInput,
} from '../utils/invitationLogic';
import { SyncMode, compressImageFileToDataUrl } from '../services/partyStore';

interface OrganizerModalProps {
  open: boolean;
  unlocked: boolean;
  language: Language;
  rsvps: RsvpSubmission[];
  eventOverrides: EventOverrides | null;
  syncMode: SyncMode;
  onUnlock: () => void;
  onLock: () => void;
  onClose: () => void;
  onUpdateRsvp: (existing: RsvpSubmission, input: RsvpInput) => Promise<void>;
  onDeleteRsvp: (id: string) => Promise<void>;
  onSaveOverrides: (overrides: EventOverrides) => Promise<void>;
}

type OrganizerTab = 'guests' | 'customization' | 'database';

export const OrganizerModal: React.FC<OrganizerModalProps> = ({
  open,
  unlocked,
  language,
  rsvps,
  eventOverrides,
  syncMode,
  onUnlock,
  onLock,
  onClose,
  onUpdateRsvp,
  onDeleteRsvp,
  onSaveOverrides,
}) => {
  const t = TRANSLATIONS[language];
  const resolved = resolveEventContent(language, eventOverrides);

  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<OrganizerTab>('guests');

  // Guest list filters & actions
  const [filter, setFilter] = useState<RsvpFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedList, setCopiedList] = useState(false);

  // Inline edit state
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState('');
  const [editAttendance, setEditAttendance] = useState<AttendanceChoice>('attending');
  const [editGuestCount, setEditGuestCount] = useState(1);
  const [editComment, setEditComment] = useState('');
  const [editError, setEditError] = useState<string | null>(null);
  const [savingRow, setSavingRow] = useState(false);

  // Delete confirmation state
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  // Event location & hero photo customization state
  const [venueName, setVenueName] = useState(resolved.venueName);
  const [streetAddress, setStreetAddress] = useState(resolved.streetAddress);
  const [cityState, setCityState] = useState(resolved.cityState);
  const [parkingNote, setParkingNote] = useState(resolved.parkingNote);
  const [heroImageUrl, setHeroImageUrl] = useState(
    eventOverrides?.heroImageUrl || DEFAULT_HERO_IMAGE
  );
  const [customError, setCustomError] = useState<string | null>(null);
  const [savingCustom, setSavingCustom] = useState(false);
  const [savedCustomFeedback, setSavedCustomFeedback] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setVenueName(resolved.venueName);
    setStreetAddress(resolved.streetAddress);
    setCityState(resolved.cityState);
    setParkingNote(resolved.parkingNote);
    setHeroImageUrl(eventOverrides?.heroImageUrl || DEFAULT_HERO_IMAGE);
    setCustomError(null);
    setSavedCustomFeedback(false);
  }, [
    open,
    eventOverrides,
    resolved.venueName,
    resolved.streetAddress,
    resolved.cityState,
    resolved.parkingNote,
  ]);

  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const summary = summarizeAttendance(rsvps);
  const filteredRsvps = filterAndSearchRsvps(rsvps, filter, searchQuery);

  const handlePinSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (pinInput.trim() === ORGANIZER_PIN) {
      setPinError(null);
      setPinInput('');
      onUnlock();
    } else {
      setPinError(t.pinError);
    }
  };

  const handleCopyGuestList = async () => {
    const text = formatGuestListForCopy(filteredRsvps, language);
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      // Clipboard fallback
    }
    setCopiedList(true);
    window.setTimeout(() => setCopiedList(false), 2500);
  };

  const startEditingRow = (item: RsvpSubmission) => {
    setConfirmDeleteId(null);
    setEditingId(item.id);
    setEditName(item.fullName);
    setEditAttendance(item.attendance);
    setEditGuestCount(item.attendance === 'attending' ? Math.max(1, item.guestCount || 1) : 1);
    setEditComment(item.comment);
    setEditError(null);
  };

  const handleSaveRowEdit = async (item: RsvpSubmission) => {
    const input: RsvpInput = {
      fullName: editName,
      attendance: editAttendance,
      guestCount: editAttendance === 'attending' ? editGuestCount : 0,
      comment: editComment,
    };
    const validation = validateRsvpInput(input, language);
    if (!validation.valid) {
      const firstErr =
        validation.errors.fullName ||
        validation.errors.attendance ||
        validation.errors.guestCount ||
        validation.errors.comment ||
        'Invalid input';
      setEditError(firstErr);
      return;
    }

    setSavingRow(true);
    setEditError(null);
    try {
      await onUpdateRsvp(item, input);
      setEditingId(null);
    } finally {
      setSavingRow(false);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCustomError(null);
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      setHeroImageUrl(dataUrl);
    } catch {
      setCustomError(t.heroPhotoInvalidError);
    } finally {
      e.target.value = '';
    }
  };

  const handleSaveCustomization = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setCustomError(null);
    if (!venueName.trim() || !streetAddress.trim() || !cityState.trim()) {
      setCustomError(
        language === 'ka'
          ? 'გთხოვთ შეავსოთ ადგილის დასახელება, მისამართი და ქალაქი.'
          : 'Please complete venue name, street address, and city.'
      );
      return;
    }
    if (!isSafeImageUrl(heroImageUrl)) {
      setCustomError(t.heroPhotoInvalidError);
      return;
    }

    setSavingCustom(true);
    try {
      await onSaveOverrides({
        venueName: venueName.trim(),
        streetAddress: streetAddress.trim(),
        cityState: cityState.trim(),
        parkingNote: parkingNote.trim(),
        heroImageUrl: heroImageUrl.trim(),
      });
      setSavedCustomFeedback(true);
      window.setTimeout(() => setSavedCustomFeedback(false), 3000);
    } finally {
      setSavingCustom(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#3C2F28]/45 p-3 sm:p-5 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="organizer-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="paper-card relative flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-[24px] p-5 sm:p-7">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-[#E8D7CB] pb-4">
          <div className="text-left">
            <h2 id="organizer-modal-title" className="text-lg font-bold text-[#4F423B] sm:text-xl">
              {t.organizerTitle}
            </h2>
            {unlocked && (
              <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-medium text-[#7A685F]">
                {syncMode === 'cloud' ? (
                  <Cloud className="h-3.5 w-3.5 text-[#759B82]" aria-hidden="true" />
                ) : (
                  <HardDrive className="h-3.5 w-3.5 text-[#B88C7D]" aria-hidden="true" />
                )}
                <span>{syncMode === 'cloud' ? t.syncModeCloud : t.syncModeLocal}</span>
              </p>
            )}
          </div>

          <div className="flex items-center gap-2">
            {unlocked && (
              <button
                type="button"
                onClick={onLock}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#DFC7BC] bg-[#FAF2EC] px-3.5 py-1.5 text-xs font-semibold text-[#5B4B43] transition-colors hover:bg-[#F2E3DA]"
              >
                <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.organizerLockLabel}</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={t.closeOrganizerAria}
              className="flex h-10 w-10 items-center justify-center rounded-full text-[#6B5A51] transition-colors hover:bg-[#EFE4D8] hover:text-[#4F423B]"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Body */}
        {!unlocked ? (
          <form onSubmit={handlePinSubmit} className="mx-auto my-6 w-full max-w-xs text-center">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#F5E1D8] text-[#8F5546]">
              <Lock className="h-5 w-5" aria-hidden="true" />
            </div>
            <p className="mt-3 text-sm leading-relaxed text-[#6B5A51]">{t.organizerPinSubtitle}</p>

            <div className="mt-5 text-left">
              <label
                htmlFor="organizer-pin-input"
                className="block text-xs font-bold tracking-[0.14em] text-[#6B5A51] uppercase"
              >
                {t.pinLabel}
              </label>
              <input
                id="organizer-pin-input"
                type="password"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={8}
                value={pinInput}
                onChange={(e) => {
                  setPinInput(e.target.value);
                  if (pinError) setPinError(null);
                }}
                placeholder={t.pinPlaceholder}
                className="mt-1.5 min-h-[46px] w-full rounded-xl border border-[#DFCDC1] bg-[#FFFDF9] px-4 py-2 text-center text-lg font-bold tracking-[0.35em] text-[#4F423B] placeholder:tracking-widest focus:border-[#C99B8C] focus:outline-none focus:ring-2 focus:ring-[#F0D3C8]"
              />
              {pinError && (
                <p role="alert" className="mt-2 text-center text-xs font-medium text-[#A84E3E]">
                  {pinError}
                </p>
              )}
            </div>

            <button
              type="submit"
              className="mt-5 inline-flex min-h-[44px] w-full items-center justify-center rounded-full bg-[#EBB2A1] px-6 py-2.5 text-sm font-bold tracking-wide text-[#3F312A] uppercase transition-colors hover:bg-[#E39F8C]"
            >
              {t.pinUnlockLabel}
            </button>
          </form>
        ) : (
          <div className="mt-4 flex min-h-0 flex-1 flex-col overflow-hidden">
            {/* Summary Stats */}
            <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
              <div className="rounded-2xl border border-[#E6D4C8] bg-[#FFFDF9] px-3 py-3 text-center">
                <p className="text-[11px] font-bold tracking-wider text-[#7A685F] uppercase">
                  {t.statTotalResponses}
                </p>
                <p className="mt-1 text-2xl font-bold text-[#4F423B] tabular-nums">
                  {summary.total}
                </p>
              </div>
              <div className="rounded-2xl border border-[#D4E2D8] bg-[#F6FAF7] px-3 py-3 text-center">
                <p className="text-[11px] font-bold tracking-wider text-[#526E5B] uppercase">
                  {t.statAttending}
                </p>
                <p className="mt-1 text-2xl font-bold text-[#3C5644] tabular-nums">
                  {summary.attending}
                </p>
                <p className="text-[11px] font-semibold text-[#5B7764] tabular-nums">
                  {summary.totalAttendingGuests} {t.statTotalGuests}
                </p>
              </div>
              <div className="rounded-2xl border border-[#EAD4CF] bg-[#FDF7F5] px-3 py-3 text-center">
                <p className="text-[11px] font-bold tracking-wider text-[#8C5B51] uppercase">
                  {t.statDeclining}
                </p>
                <p className="mt-1 text-2xl font-bold text-[#7A493F] tabular-nums">
                  {summary.declining}
                </p>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div
              role="tablist"
              aria-label={t.organizerTitle}
              className="mt-4 flex flex-wrap gap-2 border-b border-[#E8D7CB] pb-3"
            >
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'guests'}
                onClick={() => setActiveTab('guests')}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                  activeTab === 'guests'
                    ? 'bg-[#EBB2A1] text-[#3F312A]'
                    : 'border border-[#E4D1C5] bg-[#FAF2EC] text-[#6B5A51] hover:text-[#4F423B]'
                }`}
              >
                <Users className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.tabGuests}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'customization'}
                onClick={() => setActiveTab('customization')}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                  activeTab === 'customization'
                    ? 'bg-[#EBB2A1] text-[#3F312A]'
                    : 'border border-[#E4D1C5] bg-[#FAF2EC] text-[#6B5A51] hover:text-[#4F423B]'
                }`}
              >
                <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.tabCustomization}</span>
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={activeTab === 'database'}
                onClick={() => setActiveTab('database')}
                className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold transition-colors ${
                  activeTab === 'database'
                    ? 'bg-[#EBB2A1] text-[#3F312A]'
                    : 'border border-[#E4D1C5] bg-[#FAF2EC] text-[#6B5A51] hover:text-[#4F423B]'
                }`}
              >
                <Database className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{t.tabDatabase}</span>
              </button>
            </div>

            {/* Tab Content */}
            <div className="mt-4 flex-1 overflow-y-auto pr-1 text-left">
              {activeTab === 'guests' && (
                <div>
                  {/* Filter & Search Bar */}
                  <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter">
                      {(
                        [
                          { id: 'all', label: t.filterAll },
                          { id: 'attending', label: t.filterAttending },
                          { id: 'declining', label: t.filterDeclining },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setFilter(opt.id)}
                          aria-pressed={filter === opt.id}
                          className={`min-h-[36px] rounded-full px-3.5 py-1 text-xs font-bold transition-colors ${
                            filter === opt.id
                              ? 'bg-[#5B4B43] text-[#FCF8F2]'
                              : 'border border-[#E4D1C5] bg-[#FFFDF9] text-[#6B5A51] hover:bg-[#FAF2EC]'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={handleCopyGuestList}
                      className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-full border border-[#DFC7BC] bg-[#FAF2EC] px-4 py-1.5 text-xs font-bold text-[#4F423B] transition-colors hover:bg-[#F2E3DA] shrink-0"
                    >
                      {copiedList ? (
                        <>
                          <Check className="h-3.5 w-3.5 text-[#526E5B]" aria-hidden="true" />
                          <span>{t.listCopiedLabel}</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                          <span>{t.copyListLabel}</span>
                        </>
                      )}
                    </button>
                  </div>

                  {/* Search Input */}
                  <div className="relative mt-3">
                    <Search
                      className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9B8A80]"
                      aria-hidden="true"
                    />
                    <input
                      type="search"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder={t.searchPlaceholder}
                      aria-label={t.searchPlaceholder}
                      className="min-h-[42px] w-full rounded-xl border border-[#DFCDC1] bg-[#FFFDF9] pl-10 pr-3.5 py-2 text-sm text-[#4F423B] placeholder:text-[#A49389] focus:border-[#C99B8C] focus:outline-none focus:ring-2 focus:ring-[#F0D3C8]"
                    />
                  </div>

                  {/* Guest List */}
                  <div className="mt-4 space-y-2.5">
                    {filteredRsvps.length === 0 ? (
                      <p className="rounded-2xl border border-dashed border-[#DFCDC1] bg-[#FAF4EC] px-4 py-8 text-center text-sm text-[#7A685F]">
                        {t.noMatchingGuests}
                      </p>
                    ) : (
                      filteredRsvps.map((item) => {
                        const isEditingRow = editingId === item.id;
                        const isConfirmingDelete = confirmDeleteId === item.id;

                        if (isEditingRow) {
                          return (
                            <div
                              key={item.id}
                              className="rounded-2xl border border-[#D8B2A5] bg-[#FFFDF9] p-4 space-y-3"
                            >
                              <div className="grid gap-3 sm:grid-cols-2">
                                <div>
                                  <label
                                    htmlFor={`edit-name-${item.id}`}
                                    className="block text-[11px] font-bold text-[#6B5A51] uppercase"
                                  >
                                    {t.fullNameLabel}
                                  </label>
                                  <input
                                    id={`edit-name-${item.id}`}
                                    type="text"
                                    value={editName}
                                    onChange={(e) => setEditName(e.target.value)}
                                    className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DFCDC1] bg-white px-3 py-1.5 text-sm text-[#4F423B]"
                                  />
                                </div>

                                <div className="grid grid-cols-2 gap-2">
                                  <div>
                                    <label
                                      htmlFor={`edit-status-${item.id}`}
                                      className="block text-[11px] font-bold text-[#6B5A51] uppercase"
                                    >
                                      {t.attendanceLabel}
                                    </label>
                                    <select
                                      id={`edit-status-${item.id}`}
                                      value={editAttendance}
                                      onChange={(e) =>
                                        setEditAttendance(e.target.value as AttendanceChoice)
                                      }
                                      className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DFCDC1] bg-white px-2.5 py-1.5 text-sm text-[#4F423B]"
                                    >
                                      <option value="attending">{t.statusShortAttending}</option>
                                      <option value="declining">{t.statusShortDeclining}</option>
                                    </select>
                                  </div>

                                  {editAttendance === 'attending' && (
                                    <div>
                                      <label
                                        htmlFor={`edit-count-${item.id}`}
                                        className="block text-[11px] font-bold text-[#6B5A51] uppercase"
                                      >
                                        {t.ticketGuestsCountLabel}
                                      </label>
                                      <input
                                        id={`edit-count-${item.id}`}
                                        type="number"
                                        min={1}
                                        max={20}
                                        value={editGuestCount}
                                        onChange={(e) =>
                                          setEditGuestCount(
                                            Math.max(1, Math.min(20, Number(e.target.value) || 1))
                                          )
                                        }
                                        className="mt-1 min-h-[40px] w-full rounded-xl border border-[#DFCDC1] bg-white px-2.5 py-1.5 text-sm text-[#4F423B] tabular-nums"
                                      />
                                    </div>
                                  )}
                                </div>
                              </div>

                              <div>
                                <label
                                  htmlFor={`edit-comment-${item.id}`}
                                  className="block text-[11px] font-bold text-[#6B5A51] uppercase"
                                >
                                  {t.commentLabel}
                                </label>
                                <textarea
                                  id={`edit-comment-${item.id}`}
                                  rows={2}
                                  value={editComment}
                                  onChange={(e) => setEditComment(e.target.value)}
                                  className="mt-1 w-full resize-none rounded-xl border border-[#DFCDC1] bg-white px-3 py-2 text-sm text-[#4F423B]"
                                />
                              </div>

                              {editError && (
                                <p role="alert" className="text-xs font-medium text-[#A84E3E]">
                                  {editError}
                                </p>
                              )}

                              <div className="flex flex-wrap items-center justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => setEditingId(null)}
                                  className="min-h-[36px] rounded-full border border-[#DFC7BC] bg-[#FAF2EC] px-4 py-1 text-xs font-semibold text-[#5B4B43]"
                                >
                                  {t.cancelEditLabel}
                                </button>
                                <button
                                  type="button"
                                  disabled={savingRow}
                                  onClick={() => void handleSaveRowEdit(item)}
                                  className="min-h-[36px] rounded-full bg-[#EBB2A1] px-4 py-1 text-xs font-bold text-[#3F312A] hover:bg-[#E39F8C] disabled:opacity-60"
                                >
                                  {t.saveChangesLabel}
                                </button>
                              </div>
                            </div>
                          );
                        }

                        return (
                          <div
                            key={item.id}
                            className="flex flex-col justify-between gap-3 rounded-2xl border border-[#E6D4C8] bg-[#FFFDF9] p-3.5 sm:flex-row sm:items-start"
                          >
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-bold text-[#4F423B]">
                                  {item.fullName}
                                </span>
                                <span
                                  className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold tabular-nums ${
                                    item.attendance === 'attending'
                                      ? 'bg-[#E9F3EC] text-[#3C5644]'
                                      : 'bg-[#F6EAE7] text-[#7A493F]'
                                  }`}
                                >
                                  {item.attendance === 'attending'
                                    ? `${t.statusShortAttending} · ${item.guestCount || 1}`
                                    : t.statusShortDeclining}
                                </span>
                              </div>
                              {item.comment && (
                                <p className="mt-1.5 text-xs leading-relaxed text-[#6B5A51]">
                                  “{item.comment}”
                                </p>
                              )}
                            </div>

                            <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                              {isConfirmingDelete ? (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      void onDeleteRsvp(item.id);
                                      setConfirmDeleteId(null);
                                    }}
                                    className="min-h-[34px] rounded-full bg-[#B95244] px-3 py-1 text-xs font-bold text-white hover:bg-[#9D4235]"
                                  >
                                    {t.confirmDeleteLabel}
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(null)}
                                    className="min-h-[34px] rounded-full border border-[#DFC7BC] px-3 py-1 text-xs font-semibold text-[#5B4B43]"
                                  >
                                    {t.cancelEditLabel}
                                  </button>
                                </>
                              ) : (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => startEditingRow(item)}
                                    aria-label={`${t.editRecordAria}: ${item.fullName}`}
                                    className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E5D4C8] bg-[#FAF2EC] text-[#5B4B43] transition-colors hover:bg-[#F0DFD3]"
                                  >
                                    <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setConfirmDeleteId(item.id)}
                                    aria-label={`${t.deleteRecordAria}: ${item.fullName}`}
                                    className="flex h-9 w-9 items-center justify-center rounded-full border border-[#EAD4CF] bg-[#FDF7F5] text-[#9A4B3E] transition-colors hover:bg-[#F7E3DE]"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              )}

              {activeTab === 'customization' && (
                <form onSubmit={handleSaveCustomization} className="space-y-4">
                  <div className="grid gap-3 sm:grid-cols-2">
                    <div>
                      <label
                        htmlFor="org-venue-name"
                        className="block text-xs font-bold tracking-wider text-[#6B5A51] uppercase"
                      >
                        {t.venueNameLabel}
                      </label>
                      <input
                        id="org-venue-name"
                        type="text"
                        value={venueName}
                        onChange={(e) => setVenueName(e.target.value)}
                        className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DFCDC1] bg-[#FFFDF9] px-3.5 py-2 text-sm text-[#4F423B]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor="org-city-state"
                        className="block text-xs font-bold tracking-wider text-[#6B5A51] uppercase"
                      >
                        {t.cityStateLabel}
                      </label>
                      <input
                        id="org-city-state"
                        type="text"
                        value={cityState}
                        onChange={(e) => setCityState(e.target.value)}
                        className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DFCDC1] bg-[#FFFDF9] px-3.5 py-2 text-sm text-[#4F423B]"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="org-street-address"
                      className="block text-xs font-bold tracking-wider text-[#6B5A51] uppercase"
                    >
                      {t.streetAddressLabel}
                    </label>
                    <input
                      id="org-street-address"
                      type="text"
                      value={streetAddress}
                      onChange={(e) => setStreetAddress(e.target.value)}
                      className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DFCDC1] bg-[#FFFDF9] px-3.5 py-2 text-sm text-[#4F423B]"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="org-parking-note"
                      className="block text-xs font-bold tracking-wider text-[#6B5A51] uppercase"
                    >
                      {t.parkingNoteLabel}
                    </label>
                    <input
                      id="org-parking-note"
                      type="text"
                      value={parkingNote}
                      onChange={(e) => setParkingNote(e.target.value)}
                      className="mt-1 min-h-[42px] w-full rounded-xl border border-[#DFCDC1] bg-[#FFFDF9] px-3.5 py-2 text-sm text-[#4F423B]"
                    />
                  </div>

                  <div className="rounded-2xl border border-[#E6D4C8] bg-[#FFFDF9] p-4">
                    <label
                      htmlFor="org-hero-photo-url"
                      className="block text-xs font-bold tracking-wider text-[#6B5A51] uppercase"
                    >
                      {t.heroPhotoLabel}
                    </label>

                    <div className="mt-2.5 flex flex-col gap-3 sm:flex-row sm:items-center">
                      <img
                        src={
                          isSafeImageUrl(heroImageUrl) && heroImageUrl
                            ? heroImageUrl
                            : DEFAULT_HERO_IMAGE
                        }
                        alt={t.heroPhotoLabel}
                        className="h-20 w-20 rounded-xl border border-[#E4D1C5] bg-[#FAF2EA] object-cover shrink-0"
                      />
                      <div className="flex-1 space-y-2">
                        <input
                          id="org-hero-photo-url"
                          type="text"
                          value={heroImageUrl}
                          onChange={(e) => {
                            setHeroImageUrl(e.target.value);
                            if (customError) setCustomError(null);
                          }}
                          placeholder={t.heroPhotoUrlPlaceholder}
                          className="min-h-[40px] w-full rounded-xl border border-[#DFCDC1] bg-white px-3 py-1.5 text-xs text-[#4F423B]"
                        />

                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/jpeg,image/png,image/webp"
                            onChange={handlePhotoUpload}
                            className="sr-only"
                            tabIndex={-1}
                            aria-hidden="true"
                          />
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#DFC7BC] bg-[#FAF2EC] px-3.5 py-1 text-xs font-semibold text-[#4F423B] hover:bg-[#F2E3DA]"
                          >
                            <ImagePlus className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{t.uploadPhotoLabel}</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => setHeroImageUrl(DEFAULT_HERO_IMAGE)}
                            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full border border-[#E6D4C8] bg-white px-3.5 py-1 text-xs font-semibold text-[#6B5A51] hover:bg-[#FAF2EC]"
                          >
                            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>{t.resetPhotoLabel}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {customError && (
                    <p role="alert" className="text-xs font-medium text-[#A84E3E]">
                      {customError}
                    </p>
                  )}

                  {savedCustomFeedback && (
                    <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3C5644]">
                      <Check className="h-4 w-4" aria-hidden="true" />
                      <span>{t.customizationSavedLabel}</span>
                    </p>
                  )}

                  <div className="flex justify-end pt-1">
                    <button
                      type="submit"
                      disabled={savingCustom}
                      className="inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#EBB2A1] px-6 py-2 text-sm font-bold text-[#3F312A] transition-colors hover:bg-[#E39F8C] disabled:opacity-60"
                    >
                      {t.saveCustomizationLabel}
                    </button>
                  </div>
                </form>
              )}

              {activeTab === 'database' && (
                <div className="space-y-4">
                  <div className="rounded-2xl border border-[#E6D4C8] bg-[#FFFDF9] p-4">
                    <div className="flex items-center gap-2 text-sm font-bold text-[#4F423B]">
                      {syncMode === 'cloud' ? (
                        <Cloud className="h-4 w-4 text-[#526E5B]" aria-hidden="true" />
                      ) : (
                        <HardDrive className="h-4 w-4 text-[#B88C7D]" aria-hidden="true" />
                      )}
                      <span>{syncMode === 'cloud' ? t.syncModeCloud : t.syncModeLocal}</span>
                    </div>
                    <h3 className="mt-3 text-xs font-bold tracking-wider text-[#6B5A51] uppercase">
                      {t.configGuideTitle}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-[#5E4F47]">
                      {t.configGuideBody}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#E6D4C8] bg-[#FAF2EC] p-4 text-xs leading-relaxed text-[#5E4F47]">
                    <p className="font-bold text-[#4F423B]">firebase-applet-config.json</p>
                    <pre className="mt-2 overflow-x-auto rounded-xl bg-[#FFFDF9] p-3 font-mono text-[11px] text-[#4F423B]">
{`{
  "projectId": "...",
  "appId": "...",
  "apiKey": "...",
  "authDomain": "...",
  "firestoreDatabaseId": "..."
}`}
                    </pre>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
