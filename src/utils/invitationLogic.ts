export type Language = 'en' | 'ka';

export type AttendanceChoice = 'attending' | 'declining';

export type RsvpFilter = 'all' | 'attending' | 'declining';

export const ORGANIZER_PIN = '2712';

export const DEFAULT_HERO_IMAGE = '/src/assets/images/elephant_balloons_hero_1796633964775.jpg';

export interface RsvpInput {
  fullName: string;
  attendance: AttendanceChoice | '';
  guestCount?: number;
  comment: string;
}

export interface RsvpSubmission {
  id: string;
  fullName: string;
  attendance: AttendanceChoice;
  guestCount: number;
  comment: string;
  submittedAt: string;
  updatedAt?: string;
}

export interface EventOverrides {
  venueName: string;
  streetAddress: string;
  cityState: string;
  parkingNote: string;
  heroImageUrl: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: {
    fullName?: string;
    attendance?: string;
    guestCount?: string;
    comment?: string;
  };
}

export interface DressCodeSwatch {
  id: string;
  name: string;
  hex: string;
  description: string;
}

export interface LocaleContent {
  title: string;
  greetingHeading: string;
  greetingLineOne: string;
  greetingLineTwo: string;
  dayMonth: string;
  year: string;
  arrivalTime: string;
  celebrationTime: string;
  saveCalendarLabel: string;
  calendarSavedLabel: string;
  locationHeading: string;
  venueName: string;
  streetAddress: string;
  cityState: string;
  viewOnMapLabel: string;
  parkingNote: string;
  modalEyebrow: string;
  copyAddressLabel: string;
  addressCopiedLabel: string;
  doneLabel: string;
  closeLocationAria: string;
  dressCodeHeading: string;
  dressCodeNote: string;
  dressCodeDefaultCaption: string;
  swatches: DressCodeSwatch[];
  wishlistHeading: string;
  wishlistNote: string;
  wishlistButtonLabel: string;
  wishesRevealTitle: string;
  wishesRevealText: string;
  rsvpHeading: string;
  rsvpLeadBeforeDate: string;
  replyByDate: string;
  fullNameLabel: string;
  fullNamePlaceholder: string;
  attendanceLabel: string;
  attendingOptionLabel: string;
  decliningOptionLabel: string;
  guestCountLabel: string;
  guestCountHint: string;
  commentLabel: string;
  commentOptionalSuffix: string;
  commentPlaceholder: string;
  sendLabel: string;
  sendingLabel: string;
  saveChangesLabel: string;
  cancelEditLabel: string;
  thankYouPrefix: string;
  statusLabel: string;
  ticketEyebrow: string;
  ticketGuestLabel: string;
  ticketGuestsCountLabel: string;
  ticketPersonSingular: string;
  ticketPersonPlural: string;
  ticketDateTimeLabel: string;
  ticketLocationLabel: string;
  ticketWishLabel: string;
  editResponseLabel: string;
  sendAnotherLabel: string;
  statusShortAttending: string;
  statusShortDeclining: string;
  closingLine: string;
  organizerButtonLabel: string;
  organizerTitle: string;
  organizerPinSubtitle: string;
  pinLabel: string;
  pinPlaceholder: string;
  pinUnlockLabel: string;
  pinError: string;
  organizerLockLabel: string;
  closeOrganizerAria: string;
  statTotalResponses: string;
  statAttending: string;
  statTotalGuests: string;
  statDeclining: string;
  tabGuests: string;
  tabCustomization: string;
  tabDatabase: string;
  filterAll: string;
  filterAttending: string;
  filterDeclining: string;
  searchPlaceholder: string;
  copyListLabel: string;
  listCopiedLabel: string;
  noMatchingGuests: string;
  editRecordAria: string;
  deleteRecordAria: string;
  confirmDeleteLabel: string;
  venueNameLabel: string;
  streetAddressLabel: string;
  cityStateLabel: string;
  parkingNoteLabel: string;
  heroPhotoLabel: string;
  heroPhotoUrlPlaceholder: string;
  uploadPhotoLabel: string;
  resetPhotoLabel: string;
  saveCustomizationLabel: string;
  customizationSavedLabel: string;
  heroPhotoInvalidError: string;
  syncModeCloud: string;
  syncModeLocal: string;
  configGuideTitle: string;
  configGuideBody: string;
  validationMessages: {
    fullNameRequired: string;
    fullNameMin: string;
    fullNameMax: string;
    attendanceRequired: string;
    guestCountRange: string;
    commentMax: string;
  };
}

export const TRANSLATIONS: Record<Language, LocaleContent> = {
  en: {
    title: 'Gender Party',
    greetingHeading: 'DEAR FRIENDS & FAMILY,',
    greetingLineOne: 'We are overjoyed to invite you to celebrate our little miracle',
    greetingLineTwo: 'and share the sweet surprise of finding out: boy or girl?',
    dayMonth: '21.09',
    year: '2026',
    arrivalTime: 'Arrival & Refreshments: 4:00 PM',
    celebrationTime: 'Gender Reveal Moment: 5:00 PM',
    saveCalendarLabel: 'Save the date (.ics)',
    calendarSavedLabel: 'Calendar file downloaded',
    locationHeading: 'LOCATION',
    venueName: 'Willow Creek Garden Conservatory',
    streetAddress: '742 Willow Creek Lane, Garden Terrace',
    cityState: 'Roseville, CA 95678',
    viewOnMapLabel: 'View on map',
    parkingNote: 'Complimentary guest parking is available along the south garden gate.',
    modalEyebrow: 'Venue & Directions',
    copyAddressLabel: 'Copy address',
    addressCopiedLabel: 'Address copied',
    doneLabel: 'Done',
    closeLocationAria: 'Close location details',
    dressCodeHeading: 'DRESS CODE',
    dressCodeNote:
      'We kindly invite our guests to dress in soft sky blue and blush pink tones — pick your team!',
    dressCodeDefaultCaption: 'Sky Blue · Blush Pink',
    swatches: [
      {
        id: 'blue',
        name: 'Sky Blue',
        hex: '#B9D6E8',
        description: 'Soft pastel sky blue (Team Boy)',
      },
      {
        id: 'pink',
        name: 'Blush Pink',
        hex: '#F3C6CF',
        description: 'Delicate pastel rose pink (Team Girl)',
      },
    ],
    wishlistHeading: 'WISHLIST',
    wishlistNote:
      'Your love, warm hugs, and joyful presence mean the world to us—those are the only wishes on our list!',
    wishlistButtonLabel: 'WISHLIST',
    wishesRevealTitle: 'Our three little wishes for the day:',
    wishesRevealText: 'Warm hugs, joyful laughter, and your Boy or Girl guess!',
    rsvpHeading: 'RSVP',
    rsvpLeadBeforeDate: 'Kindly let us know if you can join the celebration by',
    replyByDate: 'September 10, 2026',
    fullNameLabel: 'Full Name',
    fullNamePlaceholder: 'Enter your full name',
    attendanceLabel: 'Attendance',
    attendingOptionLabel: 'Happily attending',
    decliningOptionLabel: "Won't be able to make it",
    guestCountLabel: 'Number of Guests',
    guestCountHint: 'Including yourself',
    commentLabel: 'Warm Wish / Comment',
    commentOptionalSuffix: '(Optional)',
    commentPlaceholder: 'Share your boy or girl guess or a warm wish...',
    sendLabel: 'Send',
    sendingLabel: 'Sending...',
    saveChangesLabel: 'Save changes',
    cancelEditLabel: 'Cancel',
    thankYouPrefix: 'Thank you,',
    statusLabel: 'Status:',
    ticketEyebrow: 'RSVP CONFIRMATION TICKET',
    ticketGuestLabel: 'Guest',
    ticketGuestsCountLabel: 'Party Size',
    ticketPersonSingular: 'guest',
    ticketPersonPlural: 'guests',
    ticketDateTimeLabel: 'Date & Time',
    ticketLocationLabel: 'Location',
    ticketWishLabel: 'Warm Wish',
    editResponseLabel: 'Edit response',
    sendAnotherLabel: 'Submit another response',
    statusShortAttending: 'Attending',
    statusShortDeclining: 'Unable to attend',
    closingLine: "WE CAN'T WAIT TO CELEBRATE WITH YOU!",
    organizerButtonLabel: 'Organizer Workspace',
    organizerTitle: 'Organizer Workspace',
    organizerPinSubtitle: '',
    pinLabel: 'Organizer PIN',
    pinPlaceholder: '••••',
    pinUnlockLabel: 'Unlock',
    pinError: 'Incorrect PIN code. Please try again.',
    organizerLockLabel: 'Lock',
    closeOrganizerAria: 'Close organizer workspace',
    statTotalResponses: 'Total Responses',
    statAttending: 'Attending',
    statTotalGuests: 'total guests',
    statDeclining: 'Declining',
    tabGuests: 'Guests',
    tabCustomization: 'Location & Photo',
    tabDatabase: 'Cloud Sync',
    filterAll: 'All',
    filterAttending: 'Attending',
    filterDeclining: 'Declining',
    searchPlaceholder: 'Search guest name or wish...',
    copyListLabel: 'Copy list',
    listCopiedLabel: 'Copied',
    noMatchingGuests: 'No guest responses match your filter.',
    editRecordAria: 'Edit guest response',
    deleteRecordAria: 'Delete guest response',
    confirmDeleteLabel: 'Confirm delete',
    venueNameLabel: 'Venue Name',
    streetAddressLabel: 'Street Address',
    cityStateLabel: 'City / Region',
    parkingNoteLabel: 'Parking & Directions Note',
    heroPhotoLabel: 'Main Hero Photo',
    heroPhotoUrlPlaceholder: 'Paste https:// image URL or upload below',
    uploadPhotoLabel: 'Upload photo',
    resetPhotoLabel: 'Restore default elephant',
    saveCustomizationLabel: 'Save Event Details',
    customizationSavedLabel: 'Saved and synced to all guests',
    heroPhotoInvalidError: 'Please provide a valid https:// URL or upload a JPG, PNG, or WebP image.',
    syncModeCloud: 'Live Cloud Sync active (Firebase Firestore)',
    syncModeLocal: 'Local Fallback active (browser localStorage)',
    configGuideTitle: 'Cloud Database Configuration',
    configGuideBody:
      'Responses and organizer changes sync in real time across devices via Firebase Firestore configured in firebase-applet-config.json (initialized in src/firebase.ts). When offline or unreachable, the app automatically falls back to browser localStorage.',
    validationMessages: {
      fullNameRequired: 'Please enter your full name.',
      fullNameMin: 'Full name must be at least 2 characters.',
      fullNameMax: 'Full name must be 80 characters or fewer.',
      attendanceRequired: 'Please select whether you will attend.',
      guestCountRange: 'Please choose between 1 and 20 guests.',
      commentMax: 'Comment must be 500 characters or fewer.',
    },
  },
  ka: {
    title: 'ბიჭი თუ გოგო?',
    greetingHeading: 'ძვირფასო მეგობრებო და ოჯახის წევრებო,',
    greetingLineOne: 'დიდი სიხარულით გიწვევთ ჩვენი პატარა სასწაულის დღესასწაულზე —',
    greetingLineTwo: 'ერთად გავიგოთ მთავარი საიდუმლო: ბიჭი თუ გოგო?',
    dayMonth: '21.09',
    year: '2026',
    arrivalTime: 'სტუმრების შეკრება: 16:00',
    celebrationTime: 'სქესის გაგების მომენტი: 17:00',
    saveCalendarLabel: 'კალენდარში დამატება (.ics)',
    calendarSavedLabel: 'კალენდრის ფაილი ჩამოიტვირთა',
    locationHeading: 'მდებარეობა',
    venueName: 'Willow Creek Garden Conservatory',
    streetAddress: '742 Willow Creek Lane, Garden Terrace',
    cityState: 'Roseville, CA 95678',
    viewOnMapLabel: 'რუკაზე ნახვა',
    parkingNote: 'სტუმრებისთვის უფასო პარკინგი ხელმისაწვდომია სამხრეთ ბაღის ჭიშკართან.',
    modalEyebrow: 'მისამართი და მიმართულება',
    copyAddressLabel: 'მისამართის კოპირება',
    addressCopiedLabel: 'მისამართი დაკოპირდა',
    doneLabel: 'დახურვა',
    closeLocationAria: 'მდებარეობის ფანჯრის დახურვა',
    dressCodeHeading: 'დრეს-კოდი',
    dressCodeNote:
      'გთხოვთ შეარჩიოთ ნაზი ცისფერი და ვარდისფერი ტონები — აირჩიეთ თქვენი გუნდი!',
    dressCodeDefaultCaption: 'ნაზი ცისფერი · ნაზი ვარდისფერი',
    swatches: [
      {
        id: 'blue',
        name: 'ნაზი ცისფერი',
        hex: '#B9D6E8',
        description: 'პასტელური ცისფერი (ბიჭის გუნდი)',
      },
      {
        id: 'pink',
        name: 'ნაზი ვარდისფერი',
        hex: '#F3C6CF',
        description: 'დელიკატური ვარდისფერი (გოგოს გუნდი)',
      },
    ],
    wishlistHeading: 'სურვილების სია',
    wishlistNote:
      'თქვენი სიყვარული, თბილი ჩახუტება და ჩვენთან ერთად ყოფნა ყველაფერია, რასაც ვისურვებდით!',
    wishlistButtonLabel: 'სურვილები',
    wishesRevealTitle: 'ჩვენი სამი მთავარი სურვილი ამ დღისთვის:',
    wishesRevealText: 'თბილი ჩახუტება, მხიარული ღიმილი და თქვენი ვარაუდი — ბიჭი თუ გოგო!',
    rsvpHeading: 'დადასტურება',
    rsvpLeadBeforeDate: 'გთხოვთ გვაცნობოთ თქვენი დასწრება',
    replyByDate: '10 სექტემბრამდე, 2026',
    fullNameLabel: 'სახელი და გვარი',
    fullNamePlaceholder: 'შეიყვანეთ თქვენი სახელი და გვარი',
    attendanceLabel: 'დასწრება',
    attendingOptionLabel: 'მოვდივარ',
    decliningOptionLabel: 'ვერ მოვდივარ',
    guestCountLabel: 'სტუმრების რაოდენობა',
    guestCountHint: 'თქვენი ჩათვლით',
    commentLabel: 'თბილი სურვილი / კომენტარი',
    commentOptionalSuffix: '(სურვილისამებრ)',
    commentPlaceholder: 'გაგვიზიარეთ თბილი სურვილი ან ვარაუდი — ბიჭი თუ გოგო...',
    sendLabel: 'გაგზავნა',
    sendingLabel: 'იგზავნება...',
    saveChangesLabel: 'ცვლილებების შენახვა',
    cancelEditLabel: 'გაუქმება',
    thankYouPrefix: 'მადლობა,',
    statusLabel: 'სტატუსი:',
    ticketEyebrow: 'დადასტურების ბილეთი',
    ticketGuestLabel: 'სტუმარი',
    ticketGuestsCountLabel: 'სტუმრების რაოდენობა',
    ticketPersonSingular: 'სტუმარი',
    ticketPersonPlural: 'სტუმარი',
    ticketDateTimeLabel: 'თარიღი და დრო',
    ticketLocationLabel: 'მდებარეობა',
    ticketWishLabel: 'თბილი სურვილი',
    editResponseLabel: 'პასუხის შეცვლა',
    sendAnotherLabel: 'ახალი პასუხის გაგზავნა',
    statusShortAttending: 'მოვდივარ',
    statusShortDeclining: 'ვერ მოვდივარ',
    closingLine: 'მოუთმენლად ველოდებით თქვენთან ერთად აღნიშვნას!',
    organizerButtonLabel: 'ორგანიზატორის სივრცე',
    organizerTitle: 'ორგანიზატორის სივრცე',
    organizerPinSubtitle: '',
    pinLabel: 'PIN კოდი',
    pinPlaceholder: '••••',
    pinUnlockLabel: 'გახსნა',
    pinError: 'არასწორი PIN კოდი. გთხოვთ სცადოთ ხელახლა.',
    organizerLockLabel: 'დაბლოკვა',
    closeOrganizerAria: 'ორგანიზატორის სივრცის დახურვა',
    statTotalResponses: 'სულ პასუხები',
    statAttending: 'მოვდივარ',
    statTotalGuests: 'სულ სტუმარი',
    statDeclining: 'ვერ მოვდივარ',
    tabGuests: 'სტუმრების სია',
    tabCustomization: 'ლოკაცია და ფოტო',
    tabDatabase: 'ბაზა და კონფიგურაცია',
    filterAll: 'ყველა',
    filterAttending: 'მოვდივარ',
    filterDeclining: 'ვერ მოვდივარ',
    searchPlaceholder: 'ძიება სახელით ან სურვილით...',
    copyListLabel: 'სიის კოპირება',
    listCopiedLabel: 'დაკოპირდა',
    noMatchingGuests: 'შესაბამისი პასუხები ვერ მოიძებნა.',
    editRecordAria: 'ჩანაწერის რედაქტირება',
    deleteRecordAria: 'ჩანაწერის წაშლა',
    confirmDeleteLabel: 'წაშლის დადასტურება',
    venueNameLabel: 'ადგილის დასახელება',
    streetAddressLabel: 'ქუჩის მისამართი',
    cityStateLabel: 'ქალაქი / უბანი',
    parkingNoteLabel: 'პარკინგისა და მისვლის შენიშვნა',
    heroPhotoLabel: 'მთავარი ფოტო',
    heroPhotoUrlPlaceholder: 'ჩასვით https:// ფოტოს ლინკი ან ატვირთეთ ქვემოთ',
    uploadPhotoLabel: 'ფოტოს ატვირთვა',
    resetPhotoLabel: 'საწყისი სპილოს დაბრუნება',
    saveCustomizationLabel: 'ცვლილებების შენახვა',
    customizationSavedLabel: 'შენახულია და აისახა ყველა სტუმრისთვის',
    heroPhotoInvalidError:
      'გთხოვთ მიუთითოთ სწორი https:// ლინკი ან ატვირთოთ JPG, PNG ან WebP ფოტო.',
    syncModeCloud: 'ღრუბლოვანი სინქრონიზაცია აქტიურია (Firebase Firestore)',
    syncModeLocal: 'ლოკალური რეჟიმი აქტიურია (localStorage ფოლბექი)',
    configGuideTitle: 'სად ჩაისვას ბაზის კონფიგურაცია',
    configGuideBody:
      'სტუმრების პასუხები და ორგანიზატორის ცვლილებები რეალურ დროში სინქრონიზდება Firebase Firestore-ში ფაილიდან firebase-applet-config.json (ინიციალიზაცია: src/firebase.ts). კავშირის შეფერხების შემთხვევაში მონაცემები ავტომატურად ინახება localStorage-ში.',
    validationMessages: {
      fullNameRequired: 'გთხოვთ შეიყვანოთ თქვენი სახელი და გვარი.',
      fullNameMin: 'სახელი უნდა შედგებოდეს მინიმუმ 2 სიმბოლოსგან.',
      fullNameMax: 'სახელი არ უნდა აღემატებოდეს 80 სიმბოლოს.',
      attendanceRequired: 'გთხოვთ აირჩიოთ დასწრების სტატუსი.',
      guestCountRange: 'გთხოვთ მიუთითოთ სტუმრების რაოდენობა 1-დან 20-მდე.',
      commentMax: 'კომენტარი არ უნდა აღემატებოდეს 500 სიმბოლოს.',
    },
  },
};

export const EVENT_DETAILS = TRANSLATIONS.en;

export function validateRsvpInput(input: RsvpInput, language: Language = 'en'): ValidationResult {
  const msgs = TRANSLATIONS[language].validationMessages;
  const errors: ValidationResult['errors'] = {};
  const trimmedName = input.fullName.trim();
  const trimmedComment = input.comment.trim();

  if (!trimmedName) {
    errors.fullName = msgs.fullNameRequired;
  } else if (trimmedName.length < 2) {
    errors.fullName = msgs.fullNameMin;
  } else if (trimmedName.length > 80) {
    errors.fullName = msgs.fullNameMax;
  }

  if (input.attendance !== 'attending' && input.attendance !== 'declining') {
    errors.attendance = msgs.attendanceRequired;
  } else if (input.attendance === 'attending') {
    const count = input.guestCount === undefined ? 1 : input.guestCount;
    if (!Number.isInteger(count) || count < 1 || count > 20) {
      errors.guestCount = msgs.guestCountRange;
    }
  }

  if (trimmedComment.length > 500) {
    errors.comment = msgs.commentMax;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function normalizeRsvpSubmission(
  input: RsvpInput,
  id?: string,
  submittedAt?: string,
  updatedAt?: string
): RsvpSubmission {
  const validation = validateRsvpInput(input, 'en');
  if (!validation.valid) {
    throw new Error('Cannot normalize invalid RSVP submission.');
  }

  const attendance = input.attendance as AttendanceChoice;
  const guestCount = attendance === 'attending' ? (input.guestCount ?? 1) : 0;
  const created = submittedAt || new Date().toISOString();

  return {
    id: id || `rsvp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    fullName: input.fullName.trim(),
    attendance,
    guestCount,
    comment: input.comment.trim(),
    submittedAt: created,
    updatedAt: updatedAt || created,
  };
}

export function summarizeAttendance(rsvps: RsvpSubmission[]): {
  total: number;
  attending: number;
  totalAttendingGuests: number;
  declining: number;
} {
  let attending = 0;
  let totalAttendingGuests = 0;
  let declining = 0;
  for (const rsvp of rsvps) {
    if (rsvp.attendance === 'attending') {
      attending += 1;
      const count =
        typeof rsvp.guestCount === 'number' && Number.isInteger(rsvp.guestCount) && rsvp.guestCount >= 1
          ? rsvp.guestCount
          : 1;
      totalAttendingGuests += count;
    } else if (rsvp.attendance === 'declining') {
      declining += 1;
    }
  }
  return {
    total: rsvps.length,
    attending,
    totalAttendingGuests,
    declining,
  };
}

export function filterAndSearchRsvps(
  rsvps: RsvpSubmission[],
  filter: RsvpFilter,
  queryText: string
): RsvpSubmission[] {
  const normalizedQuery = queryText.trim().toLowerCase();
  return rsvps.filter((item) => {
    if (filter !== 'all' && item.attendance !== filter) {
      return false;
    }
    if (!normalizedQuery) return true;
    return (
      item.fullName.toLowerCase().includes(normalizedQuery) ||
      item.comment.toLowerCase().includes(normalizedQuery)
    );
  });
}

export function formatGuestListForCopy(rsvps: RsvpSubmission[], language: Language): string {
  const t = TRANSLATIONS[language];
  const stats = summarizeAttendance(rsvps);
  const header =
    language === 'ka'
      ? `${t.title} — ${t.statTotalResponses}: ${stats.total} | ${t.statAttending}: ${stats.attending} (${stats.totalAttendingGuests} ${t.statTotalGuests}) | ${t.statDeclining}: ${stats.declining}`
      : `${t.title} — ${t.statTotalResponses}: ${stats.total} | ${t.statAttending}: ${stats.attending} (${stats.totalAttendingGuests} ${t.statTotalGuests}) | ${t.statDeclining}: ${stats.declining}`;

  const lines = rsvps.map((rsvp, idx) => {
    const statusText =
      rsvp.attendance === 'attending'
        ? `${t.statusShortAttending} (${rsvp.guestCount || 1})`
        : t.statusShortDeclining;
    const wish = rsvp.comment ? ` — "${rsvp.comment}"` : '';
    return `${idx + 1}. ${rsvp.fullName} — ${statusText}${wish}`;
  });

  return [header, '', ...lines].join('\n');
}

export function isSafeImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (trimmed === '') return true;
  if (trimmed.length > 200000) return false;
  if (/^https:\/\/.+/i.test(trimmed)) return true;
  if (/^\/(?!\/).+/.test(trimmed)) return true;
  if (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) return true;
  return false;
}

export function resolveEventContent(
  language: Language,
  overrides?: Partial<EventOverrides> | null
): LocaleContent & { heroImageUrl: string } {
  const base = TRANSLATIONS[language];
  const safeHero =
    overrides?.heroImageUrl && isSafeImageUrl(overrides.heroImageUrl)
      ? overrides.heroImageUrl.trim()
      : DEFAULT_HERO_IMAGE;

  return {
    ...base,
    venueName: overrides?.venueName?.trim() || base.venueName,
    streetAddress: overrides?.streetAddress?.trim() || base.streetAddress,
    cityState: overrides?.cityState?.trim() || base.cityState,
    parkingNote:
      overrides?.parkingNote !== undefined && overrides.parkingNote.trim() !== ''
        ? overrides.parkingNote.trim()
        : base.parkingNote,
    heroImageUrl: safeHero || DEFAULT_HERO_IMAGE,
  };
}

export function buildCalendarIcs(event: LocaleContent): string {
  const location = `${event.venueName}, ${event.streetAddress}, ${event.cityState}`;
  const description = `${event.greetingLineOne} ${event.greetingLineTwo} ${event.arrivalTime} | ${event.celebrationTime}`;
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Gender Party Invitation//EN',
    'BEGIN:VEVENT',
    'UID:gender-party-2026-09-21@invitation',
    'DTSTAMP:20260801T120000Z',
    'DTSTART:20260921T160000',
    'DTEND:20260921T200000',
    `SUMMARY:${event.title}`,
    `LOCATION:${location}`,
    `DESCRIPTION:${description}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}