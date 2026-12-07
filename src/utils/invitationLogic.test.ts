import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_HERO_IMAGE,
  EVENT_DETAILS,
  ORGANIZER_PIN,
  TRANSLATIONS,
  buildCalendarIcs,
  filterAndSearchRsvps,
  formatGuestListForCopy,
  isSafeImageUrl,
  normalizeRsvpSubmission,
  resolveEventContent,
  summarizeAttendance,
  validateRsvpInput,
} from './invitationLogic';

test('validateRsvpInput rejects empty or overly short full names in English and Georgian', () => {
  const emptyEn = validateRsvpInput(
    { fullName: '   ', attendance: 'attending', guestCount: 1, comment: '' },
    'en'
  );
  assert.equal(emptyEn.valid, false);
  assert.equal(emptyEn.errors.fullName, 'Please enter your full name.');

  const emptyKa = validateRsvpInput(
    { fullName: '   ', attendance: 'attending', guestCount: 1, comment: '' },
    'ka'
  );
  assert.equal(emptyKa.valid, false);
  assert.equal(emptyKa.errors.fullName, TRANSLATIONS.ka.validationMessages.fullNameRequired);

  const shortResult = validateRsvpInput(
    { fullName: 'A', attendance: 'declining', comment: '' },
    'en'
  );
  assert.equal(shortResult.valid, false);
  assert.equal(shortResult.errors.fullName, 'Full name must be at least 2 characters.');
});

test('validateRsvpInput validates attendance, guestCount bounds (1..20), and comment length', () => {
  const missingAttendance = validateRsvpInput({
    fullName: 'Clara Vance',
    attendance: '',
    comment: 'Can not wait!',
  });
  assert.equal(missingAttendance.valid, false);
  assert.equal(missingAttendance.errors.attendance, 'Please select whether you will attend.');

  const zeroGuests = validateRsvpInput(
    { fullName: 'Clara Vance', attendance: 'attending', guestCount: 0, comment: '' },
    'ka'
  );
  assert.equal(zeroGuests.valid, false);
  assert.equal(zeroGuests.errors.guestCount, TRANSLATIONS.ka.validationMessages.guestCountRange);

  const tooManyGuests = validateRsvpInput(
    { fullName: 'Clara Vance', attendance: 'attending', guestCount: 25, comment: '' },
    'en'
  );
  assert.equal(tooManyGuests.valid, false);
  assert.equal(tooManyGuests.errors.guestCount, TRANSLATIONS.en.validationMessages.guestCountRange);

  const longComment = validateRsvpInput({
    fullName: 'Clara Vance',
    attendance: 'attending',
    guestCount: 2,
    comment: 'a'.repeat(501),
  });
  assert.equal(longComment.valid, false);
  assert.equal(longComment.errors.comment, 'Comment must be 500 characters or fewer.');
});

test('normalizeRsvpSubmission trims whitespace, preserves guestCount when attending, and zeroes when declining', () => {
  const attending = normalizeRsvpSubmission(
    {
      fullName: '  Clara Vance  ',
      attendance: 'attending',
      guestCount: 3,
      comment: '  Team Girl!  ',
    },
    'rsvp_test_1',
    '2026-09-01T10:00:00.000Z'
  );

  assert.deepEqual(attending, {
    id: 'rsvp_test_1',
    fullName: 'Clara Vance',
    attendance: 'attending',
    guestCount: 3,
    comment: 'Team Girl!',
    submittedAt: '2026-09-01T10:00:00.000Z',
    updatedAt: '2026-09-01T10:00:00.000Z',
  });

  const declining = normalizeRsvpSubmission(
    {
      fullName: 'Nino',
      attendance: 'declining',
      guestCount: 4,
      comment: '',
    },
    'rsvp_test_2',
    '2026-09-01T10:00:00.000Z'
  );
  assert.equal(declining.guestCount, 0);
});

test('summarizeAttendance counts responses and total attending guests accurately', () => {
  const summary = summarizeAttendance([
    {
      id: '1',
      fullName: 'Guest One',
      attendance: 'attending',
      guestCount: 3,
      comment: '',
      submittedAt: '2026-09-01T10:00:00.000Z',
    },
    {
      id: '2',
      fullName: 'Guest Two',
      attendance: 'declining',
      guestCount: 0,
      comment: '',
      submittedAt: '2026-09-01T11:00:00.000Z',
    },
    {
      id: '3',
      fullName: 'Guest Three',
      attendance: 'attending',
      guestCount: 2,
      comment: 'So excited!',
      submittedAt: '2026-09-01T12:00:00.000Z',
    },
  ]);

  assert.deepEqual(summary, {
    total: 3,
    attending: 2,
    totalAttendingGuests: 5,
    declining: 1,
  });
});

test('filterAndSearchRsvps and formatGuestListForCopy work across English and Georgian', () => {
  const list = [
    {
      id: '1',
      fullName: 'Nino Beridze',
      attendance: 'attending' as const,
      guestCount: 2,
      comment: 'Team Pink!',
      submittedAt: '2026-09-01T10:00:00.000Z',
    },
    {
      id: '2',
      fullName: 'Giorgi',
      attendance: 'declining' as const,
      guestCount: 0,
      comment: 'Sorry, traveling',
      submittedAt: '2026-09-01T11:00:00.000Z',
    },
  ];

  assert.equal(filterAndSearchRsvps(list, 'attending', '').length, 1);
  assert.equal(filterAndSearchRsvps(list, 'all', 'pink').length, 1);
  assert.equal(filterAndSearchRsvps(list, 'declining', 'nino').length, 0);

  const copiedKa = formatGuestListForCopy(list, 'ka');
  assert.ok(copiedKa.includes('Nino Beridze'));
  assert.ok(copiedKa.includes('მოვდივარ (2)'));
  assert.ok(copiedKa.includes('სულ პასუხები: 2'));
});

test('isSafeImageUrl blocks javascript URLs and resolveEventContent merges organizer overrides', () => {
  assert.equal(ORGANIZER_PIN, '2712');
  assert.equal(isSafeImageUrl('javascript:alert(1)'), false);
  assert.equal(isSafeImageUrl('https://example.com/elephant.jpg'), true);
  assert.equal(isSafeImageUrl('/src/assets/images/custom.jpg'), true);

  const resolved = resolveEventContent('ka', {
    venueName: 'Tbilisi Botanical Garden',
    streetAddress: '1 Botanikuri St',
    cityState: 'Tbilisi 0105',
    parkingNote: 'Gate parking available',
    heroImageUrl: 'https://example.com/party.jpg',
  });
  assert.equal(resolved.venueName, 'Tbilisi Botanical Garden');
  assert.equal(resolved.heroImageUrl, 'https://example.com/party.jpg');

  const fallback = resolveEventContent('en', { heroImageUrl: 'javascript:alert(1)' });
  assert.equal(fallback.heroImageUrl, DEFAULT_HERO_IMAGE);
});

test('buildCalendarIcs emits valid VCALENDAR event fields for September 21, 2026', () => {
  const ics = buildCalendarIcs(EVENT_DETAILS);
  assert.ok(ics.includes('BEGIN:VCALENDAR'));
  assert.ok(ics.includes('DTSTART:20260921T160000'));
  assert.ok(ics.includes('SUMMARY:Gender Party'));
  assert.ok(ics.includes(EVENT_DETAILS.streetAddress));
});
