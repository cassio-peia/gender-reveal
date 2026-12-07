import { useEffect, useState } from 'react';
import { InvitationCard } from './components/InvitationCard';
import { LocationModal } from './components/LocationModal';
import { OrganizerModal } from './components/OrganizerModal';
import { testConnection } from './firebase';
import {
  LOCAL_LANG_KEY,
  LOCAL_RSVP_ID_KEY,
  SyncMode,
  deleteRsvpAsOrganizer,
  saveEventOverrides,
  saveGuestRsvp,
  subscribeToAllRsvps,
  subscribeToEventSettings,
  subscribeToGuestRsvpById,
  updateRsvpAsOrganizer,
} from './services/partyStore';
import {
  EventOverrides,
  Language,
  RsvpInput,
  RsvpSubmission,
} from './utils/invitationLogic';

export default function App() {
  const [language, setLanguage] = useState<Language>(() => {
    try {
      const saved = window.localStorage.getItem(LOCAL_LANG_KEY);
      return saved === 'ka' ? 'ka' : 'en';
    } catch {
      return 'en';
    }
  });

  const [savedRsvpId, setSavedRsvpId] = useState<string | null>(() => {
    try {
      return window.localStorage.getItem(LOCAL_RSVP_ID_KEY);
    } catch {
      return null;
    }
  });

  const [submittedRsvp, setSubmittedRsvp] = useState<RsvpSubmission | null>(null);
  const [allRsvps, setAllRsvps] = useState<RsvpSubmission[]>([]);
  const [eventOverrides, setEventOverrides] = useState<EventOverrides | null>(null);
  const [syncMode, setSyncMode] = useState<SyncMode>('cloud');

  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [isOrganizerOpen, setIsOrganizerOpen] = useState(false);
  const [isOrganizerUnlocked, setIsOrganizerUnlocked] = useState(false);

  const handleChangeLanguage = (lang: Language) => {
    setLanguage(lang);
    try {
      window.localStorage.setItem(LOCAL_LANG_KEY, lang);
    } catch {
      // Ignore storage failures
    }
  };

  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  useEffect(() => {
    void testConnection().then((ok) => {
      if (!ok) setSyncMode('local');
    });
  }, []);

  useEffect(() => {
    return subscribeToEventSettings(
      (overrides) => setEventOverrides(overrides),
      (mode) => setSyncMode(mode)
    );
  }, []);

  useEffect(() => {
    return subscribeToGuestRsvpById(
      savedRsvpId,
      (rsvp) => setSubmittedRsvp(rsvp),
      (mode) => setSyncMode(mode)
    );
  }, [savedRsvpId]);

  useEffect(() => {
    return subscribeToAllRsvps(
      isOrganizerUnlocked,
      (rsvps) => setAllRsvps(rsvps),
      (mode) => setSyncMode(mode)
    );
  }, [isOrganizerUnlocked]);

  const handleSubmitRsvp = async (
    input: RsvpInput,
    existingRsvp?: RsvpSubmission | null
  ) => {
    setSubmitting(true);
    setSubmitError(null);
    try {
      const result = await saveGuestRsvp(input, existingRsvp);
      setSubmittedRsvp(result.rsvp);
      setSavedRsvpId(result.rsvp.id);
      setSyncMode(result.syncMode);
    } catch {
      setSubmitError(
        language === 'ka'
          ? 'პასუხის შენახვა ვერ მოხერხდა. სცადეთ ხელახლა.'
          : 'Could not save your RSVP. Please try again.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetSubmitted = () => {
    try {
      window.localStorage.removeItem(LOCAL_RSVP_ID_KEY);
    } catch {
      // Ignore storage error
    }
    setSavedRsvpId(null);
    setSubmittedRsvp(null);
  };

  const handleOrganizerUpdateRsvp = async (existing: RsvpSubmission, input: RsvpInput) => {
    const result = await updateRsvpAsOrganizer(existing, input);
    setSyncMode(result.syncMode);
    if (savedRsvpId === existing.id) {
      setSubmittedRsvp(result.rsvp);
    }
  };

  const handleOrganizerDeleteRsvp = async (id: string) => {
    const mode = await deleteRsvpAsOrganizer(id);
    setSyncMode(mode);
    setAllRsvps((prev) => prev.filter((item) => item.id !== id));
    if (savedRsvpId === id) {
      setSavedRsvpId(null);
      setSubmittedRsvp(null);
    }
  };

  const handleSaveOverrides = async (overrides: EventOverrides) => {
    const mode = await saveEventOverrides(overrides);
    setEventOverrides(overrides);
    setSyncMode(mode);
  };

  return (
    <main className="min-h-screen px-4 py-7 sm:px-6 sm:py-10 lg:py-12">
      <div className="mx-auto max-w-[490px]">
        <InvitationCard
          language={language}
          onChangeLanguage={handleChangeLanguage}
          eventOverrides={eventOverrides}
          submittedRsvp={submittedRsvp}
          onOpenMap={() => setIsMapOpen(true)}
          onOpenOrganizer={() => setIsOrganizerOpen(true)}
          onSubmitRsvp={handleSubmitRsvp}
          onResetSubmitted={handleResetSubmitted}
          submitting={submitting}
          submitError={submitError}
        />
      </div>

      <LocationModal
        open={isMapOpen}
        language={language}
        eventOverrides={eventOverrides}
        onClose={() => setIsMapOpen(false)}
      />

      <OrganizerModal
        open={isOrganizerOpen}
        unlocked={isOrganizerUnlocked}
        language={language}
        rsvps={allRsvps}
        eventOverrides={eventOverrides}
        syncMode={syncMode}
        onUnlock={() => setIsOrganizerUnlocked(true)}
        onLock={() => setIsOrganizerUnlocked(false)}
        onClose={() => setIsOrganizerOpen(false)}
        onUpdateRsvp={handleOrganizerUpdateRsvp}
        onDeleteRsvp={handleOrganizerDeleteRsvp}
        onSaveOverrides={handleSaveOverrides}
      />
    </main>
  );
}
