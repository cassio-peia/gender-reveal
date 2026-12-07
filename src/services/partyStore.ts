import {
  Timestamp,
  collection,
  deleteDoc,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  OperationType,
  db,
  handleFirestoreError,
  hasValidConfig,
  isPermissionDeniedError,
} from '../firebase';
import {
  EventOverrides,
  RsvpInput,
  RsvpSubmission,
  isSafeImageUrl,
  normalizeRsvpSubmission,
} from '../utils/invitationLogic';

export type SyncMode = 'cloud' | 'local';

const RSVPS_COLLECTION = 'rsvps';
const EVENT_SETTINGS_COLLECTION = 'eventSettings';
const EVENT_SETTINGS_DOC_ID = 'main';

const LOCAL_RSVPS_KEY = 'gender_party_rsvps_cache';
const LOCAL_OVERRIDES_KEY = 'gender_party_overrides_cache';
export const LOCAL_RSVP_ID_KEY = 'gender_party_submitted_rsvp_id';
export const LOCAL_LANG_KEY = 'gender_party_language';

function readLocalRsvps(): RsvpSubmission[] {
  try {
    const raw = window.localStorage.getItem(LOCAL_RSVPS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as RsvpSubmission[]) : [];
  } catch {
    return [];
  }
}

function writeLocalRsvps(rsvps: RsvpSubmission[]): void {
  try {
    window.localStorage.setItem(LOCAL_RSVPS_KEY, JSON.stringify(rsvps));
  } catch {
    // Ignore storage quota issues
  }
}

export function readLocalOverrides(): EventOverrides | null {
  try {
    const raw = window.localStorage.getItem(LOCAL_OVERRIDES_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as EventOverrides;
  } catch {
    return null;
  }
}

function writeLocalOverrides(overrides: EventOverrides): void {
  try {
    window.localStorage.setItem(LOCAL_OVERRIDES_KEY, JSON.stringify(overrides));
  } catch {
    // Ignore storage quota issues
  }
}

function timestampToIso(value: unknown): string {
  if (value instanceof Timestamp) {
    return value.toDate().toISOString();
  }
  if (typeof value === 'string' && value.trim()) {
    return value;
  }
  return new Date().toISOString();
}

function mapDocToRsvp(id: string, data: Record<string, unknown>): RsvpSubmission {
  const attendance = data.attendance === 'declining' ? 'declining' : 'attending';
  const rawCount = typeof data.guestCount === 'number' ? data.guestCount : 1;
  const guestCount = attendance === 'attending' ? Math.max(1, Math.min(20, Math.round(rawCount))) : 0;

  return {
    id: typeof data.id === 'string' && data.id ? data.id : id,
    fullName: typeof data.fullName === 'string' ? data.fullName : '',
    attendance,
    guestCount,
    comment: typeof data.comment === 'string' ? data.comment : '',
    submittedAt: timestampToIso(data.createdAt),
    updatedAt: timestampToIso(data.updatedAt),
  };
}

export function subscribeToEventSettings(
  onData: (overrides: EventOverrides | null) => void,
  onSyncModeChange: (mode: SyncMode) => void
): () => void {
  const cached = readLocalOverrides();
  if (cached) {
    onData(cached);
  }

  if (!hasValidConfig) {
    onSyncModeChange('local');
    return () => {};
  }

  const docPath = `${EVENT_SETTINGS_COLLECTION}/${EVENT_SETTINGS_DOC_ID}`;
  const docRef = doc(db, EVENT_SETTINGS_COLLECTION, EVENT_SETTINGS_DOC_ID);

  return onSnapshot(
    docRef,
    (snapshot) => {
      onSyncModeChange('cloud');
      if (!snapshot.exists()) {
        onData(readLocalOverrides());
        return;
      }
      const data = snapshot.data();
      const overrides: EventOverrides = {
        venueName: typeof data.venueName === 'string' ? data.venueName : '',
        streetAddress: typeof data.streetAddress === 'string' ? data.streetAddress : '',
        cityState: typeof data.cityState === 'string' ? data.cityState : '',
        parkingNote: typeof data.parkingNote === 'string' ? data.parkingNote : '',
        heroImageUrl: typeof data.heroImageUrl === 'string' ? data.heroImageUrl : '',
      };
      writeLocalOverrides(overrides);
      onData(overrides);
    },
    (error) => {
      if (isPermissionDeniedError(error)) {
        handleFirestoreError(error, OperationType.GET, docPath);
      }
      onSyncModeChange('local');
      onData(readLocalOverrides());
    }
  );
}

export function subscribeToGuestRsvpById(
  rsvpId: string | null,
  onData: (rsvp: RsvpSubmission | null) => void,
  onSyncModeChange: (mode: SyncMode) => void
): () => void {
  if (!rsvpId) {
    onData(null);
    return () => {};
  }

  const localMatch = readLocalRsvps().find((item) => item.id === rsvpId) || null;
  if (localMatch) {
    onData(localMatch);
  }

  if (!hasValidConfig) {
    onSyncModeChange('local');
    return () => {};
  }

  const docPath = `${RSVPS_COLLECTION}/${rsvpId}`;
  const docRef = doc(db, RSVPS_COLLECTION, rsvpId);

  return onSnapshot(
    docRef,
    (snapshot) => {
      onSyncModeChange('cloud');
      if (!snapshot.exists()) {
        onData(null);
        return;
      }
      const mapped = mapDocToRsvp(snapshot.id, snapshot.data() as Record<string, unknown>);
      const existingList = readLocalRsvps().filter((item) => item.id !== mapped.id);
      writeLocalRsvps([mapped, ...existingList]);
      onData(mapped);
    },
    (error) => {
      if (isPermissionDeniedError(error)) {
        handleFirestoreError(error, OperationType.GET, docPath);
      }
      onSyncModeChange('local');
      const cached = readLocalRsvps().find((item) => item.id === rsvpId) || null;
      onData(cached);
    }
  );
}

export function subscribeToAllRsvps(
  enabled: boolean,
  onData: (rsvps: RsvpSubmission[]) => void,
  onSyncModeChange: (mode: SyncMode) => void
): () => void {
  if (!enabled) return () => {};

  onData(readLocalRsvps());

  if (!hasValidConfig) {
    onSyncModeChange('local');
    return () => {};
  }

  const listQuery = query(
    collection(db, RSVPS_COLLECTION),
    orderBy('createdAt', 'desc'),
    limit(200)
  );

  return onSnapshot(
    listQuery,
    (snapshot) => {
      onSyncModeChange('cloud');
      const mapped = snapshot.docs.map((docSnap) =>
        mapDocToRsvp(docSnap.id, docSnap.data() as Record<string, unknown>)
      );
      writeLocalRsvps(mapped);
      onData(mapped);
    },
    (error) => {
      if (isPermissionDeniedError(error)) {
        handleFirestoreError(error, OperationType.LIST, RSVPS_COLLECTION);
      }
      onSyncModeChange('local');
      onData(readLocalRsvps());
    }
  );
}

export async function saveGuestRsvp(
  input: RsvpInput,
  existingRsvp?: RsvpSubmission | null
): Promise<{ rsvp: RsvpSubmission; syncMode: SyncMode }> {
  const normalized = normalizeRsvpSubmission(
    input,
    existingRsvp?.id,
    existingRsvp?.submittedAt,
    new Date().toISOString()
  );

  const updateLocalCache = (saved: RsvpSubmission) => {
    const current = readLocalRsvps().filter((item) => item.id !== saved.id);
    writeLocalRsvps([saved, ...current]);
    try {
      window.localStorage.setItem(LOCAL_RSVP_ID_KEY, saved.id);
    } catch {
      // Ignore storage error
    }
  };

  if (!hasValidConfig) {
    updateLocalCache(normalized);
    return { rsvp: normalized, syncMode: 'local' };
  }

  const docPath = `${RSVPS_COLLECTION}/${normalized.id}`;
  const docRef = doc(db, RSVPS_COLLECTION, normalized.id);

  try {
    if (existingRsvp) {
      try {
        await updateDoc(docRef, {
          fullName: normalized.fullName,
          attendance: normalized.attendance,
          guestCount: normalized.guestCount,
          comment: normalized.comment,
          updatedAt: serverTimestamp(),
        });
      } catch (updateErr) {
        if (isPermissionDeniedError(updateErr)) {
          handleFirestoreError(updateErr, OperationType.UPDATE, docPath);
        }
        // If document wasn't created in Firestore yet (e.g. originally saved offline), create it now
        await setDoc(docRef, {
          id: normalized.id,
          fullName: normalized.fullName,
          attendance: normalized.attendance,
          guestCount: normalized.guestCount,
          comment: normalized.comment,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } else {
      await setDoc(docRef, {
        id: normalized.id,
        fullName: normalized.fullName,
        attendance: normalized.attendance,
        guestCount: normalized.guestCount,
        comment: normalized.comment,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    updateLocalCache(normalized);
    return { rsvp: normalized, syncMode: 'cloud' };
  } catch (error) {
    if (isPermissionDeniedError(error)) {
      handleFirestoreError(error, OperationType.WRITE, docPath);
    }
    updateLocalCache(normalized);
    return { rsvp: normalized, syncMode: 'local' };
  }
}

export async function updateRsvpAsOrganizer(
  existingRsvp: RsvpSubmission,
  input: RsvpInput
): Promise<{ rsvp: RsvpSubmission; syncMode: SyncMode }> {
  return saveGuestRsvp(input, existingRsvp);
}

export async function deleteRsvpAsOrganizer(rsvpId: string): Promise<SyncMode> {
  const removeFromLocal = () => {
    const remaining = readLocalRsvps().filter((item) => item.id !== rsvpId);
    writeLocalRsvps(remaining);
    try {
      if (window.localStorage.getItem(LOCAL_RSVP_ID_KEY) === rsvpId) {
        window.localStorage.removeItem(LOCAL_RSVP_ID_KEY);
      }
    } catch {
      // Ignore storage error
    }
  };

  if (!hasValidConfig) {
    removeFromLocal();
    return 'local';
  }

  const docPath = `${RSVPS_COLLECTION}/${rsvpId}`;
  try {
    await deleteDoc(doc(db, RSVPS_COLLECTION, rsvpId));
    removeFromLocal();
    return 'cloud';
  } catch (error) {
    if (isPermissionDeniedError(error)) {
      handleFirestoreError(error, OperationType.DELETE, docPath);
    }
    removeFromLocal();
    return 'local';
  }
}

export async function saveEventOverrides(overrides: EventOverrides): Promise<SyncMode> {
  const cleanOverrides: EventOverrides = {
    venueName: overrides.venueName.trim().slice(0, 120),
    streetAddress: overrides.streetAddress.trim().slice(0, 160),
    cityState: overrides.cityState.trim().slice(0, 120),
    parkingNote: overrides.parkingNote.trim().slice(0, 240),
    heroImageUrl: isSafeImageUrl(overrides.heroImageUrl) ? overrides.heroImageUrl.trim() : '',
  };

  writeLocalOverrides(cleanOverrides);

  if (!hasValidConfig) {
    return 'local';
  }

  const docPath = `${EVENT_SETTINGS_COLLECTION}/${EVENT_SETTINGS_DOC_ID}`;
  const docRef = doc(db, EVENT_SETTINGS_COLLECTION, EVENT_SETTINGS_DOC_ID);

  try {
    await setDoc(docRef, {
      ...cleanOverrides,
      updatedAt: serverTimestamp(),
    });
    return 'cloud';
  } catch (error) {
    if (isPermissionDeniedError(error)) {
      handleFirestoreError(error, OperationType.WRITE, docPath);
    }
    return 'local';
  }
}

export async function compressImageFileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read image file.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const maxWidth = 720;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable.'));
          return;
        }
        ctx.fillStyle = '#FCF8F2';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        let quality = 0.8;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        while (dataUrl.length > 180000 && quality > 0.3) {
          quality -= 0.12;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }

        if (dataUrl.length > 195000) {
          reject(new Error('Image is too large even after compression.'));
          return;
        }

        resolve(dataUrl);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
