import { serverTimestamp } from 'firebase/firestore';
import { sanitizeForFirestore, deserializeFromFirestore } from '../utils/firestoreUtils';
import { normalizeStateName, formatStateLabel, replaceStateAliasesInText } from '../data/geoData';

export function getEventStatus(dateVal) {
  if (!dateVal) return 'UPCOMING';
  const d = dateVal instanceof Date ? dateVal : (dateVal?.toDate ? dateVal.toDate() : new Date(dateVal));
  if (isNaN(d.getTime())) return 'UPCOMING';

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(d);
  target.setHours(0, 0, 0, 0);

  const diff = target.getTime() - today.getTime();
  if (diff < 0) return 'PAST';
  if (diff === 0) return 'CURRENT';
  return 'UPCOMING';
}

export function isDatePast(dateVal) {
  return getEventStatus(dateVal) === 'PAST';
}

export function isDateCurrent(dateVal) {
  return getEventStatus(dateVal) === 'CURRENT';
}

export function isDateUpcoming(dateVal) {
  return getEventStatus(dateVal) === 'UPCOMING';
}

export class EventModel {
  constructor({
    id = null,
    title = '',
    description = '',
    aboutText = '',
    _type = 'UPCOMING', // PAST | CURRENT | UPCOMING (auto-derived from eventDate)
    eventDate = null,
    venue = '',
    block = '',
    location = '',
    district = '',
    state = '',
    category = '',
    photos = [], // [{ fileId, url, caption }] or [url]
    bannerUrl = '',
    youtubeUrls = [], // ['https://www.youtube.com/watch?v=...']
    videoUrl = '',
    attendeesCount = 0,
    highlights = [],
    coordinator = '',
    i18n = null, // { bn: {}, hi: {}, en: {} }
    metadata = {},
    createdAt = null,
    createdAtDate = null,
    updatedAt = null,
  } = {}) {
    this.id = id;
    this.title = String(title || '').trim();
    this.description = String(description || '').trim();
    this.aboutText = String(aboutText || '').trim();
    this.eventDate = eventDate instanceof Date ? eventDate : (eventDate?.toDate ? eventDate.toDate() : (eventDate ? new Date(eventDate) : new Date()));
    this.type = getEventStatus(this.eventDate);
    this.venue = String(venue || '').trim();
    this.block = String(block || '').trim();
    this.district = String(district || '').trim();
    this.state = normalizeStateName(state);
    this.location = String(location || this.venue || '').trim();
    this.category = String(category || '').trim();
    this.photos = Array.isArray(photos)
      ? photos
          .map((p) => (typeof p === 'string' ? { url: p, caption: '' } : p))
          .filter((p) => p && p.url)
      : [];
    this.bannerUrl = bannerUrl || (this.photos?.[0]?.url) || '';

    const rawVideos = Array.isArray(youtubeUrls)
      ? youtubeUrls
      : (youtubeUrls ? [youtubeUrls] : (videoUrl ? [videoUrl] : []));
    this.youtubeUrls = rawVideos
      .map((v) => (typeof v === 'string' ? v.trim() : (v?.url || '')).trim())
      .filter(Boolean);
    this.videoUrl = this.youtubeUrls[0] || '';
    this.attendeesCount = Number(attendeesCount) || 0;
    this.highlights = Array.isArray(highlights) ? highlights : [];
    this.coordinator = String(coordinator || '').trim();
    this.i18n = i18n || {};
    this.metadata = metadata || {};
    this.createdAt = createdAt;
    this.createdAtDate = createdAtDate || (createdAt?.toDate ? createdAt.toDate() : (createdAt ? new Date(createdAt) : new Date()));
    this.updatedAt = updatedAt;
  }

  get eventStatus() {
    return getEventStatus(this.eventDate);
  }

  get isPast() {
    return this.eventStatus === 'PAST';
  }

  get isCurrent() {
    return this.eventStatus === 'CURRENT';
  }

  get isUpcoming() {
    return this.eventStatus === 'UPCOMING';
  }

  get hasPhotos() {
    return this.photos && this.photos.length > 0;
  }

  get hasVideos() {
    return this.youtubeUrls && this.youtubeUrls.length > 0;
  }

  getTitle(lang = 'bn') {
    return this.i18n?.[lang]?.title || this.title;
  }

  getDescription(lang = 'bn') {
    return this.i18n?.[lang]?.description || this.description;
  }

  getAboutText(lang = 'bn') {
    return this.i18n?.[lang]?.aboutText || this.aboutText;
  }

  getFullLocation(lang = 'en') {
    const stateLabel = formatStateLabel(this.state, lang);
    const venueText = replaceStateAliasesInText(this.venue, lang);
    const geoParts = [this.block, this.district, stateLabel].filter(Boolean).join(', ');
    if (venueText && geoParts) return `${venueText}, ${geoParts}`;
    if (venueText) return venueText;
    if (geoParts) return geoParts;
    return replaceStateAliasesInText(this.location, lang);
  }

  get fullLocation() {
    return this.getFullLocation('en');
  }

  getLocation(lang = 'bn') {
    const localized = this.i18n?.[lang]?.location;
    if (localized) {
      return replaceStateAliasesInText(localized, lang);
    }
    return this.getFullLocation(lang);
  }

  getCategory(lang = 'bn') {
    return this.i18n?.[lang]?.category || this.category;
  }

  getCoordinator(lang = 'bn') {
    return this.i18n?.[lang]?.coordinator || this.coordinator;
  }

  getHighlights(lang = 'bn') {
    if (this.i18n?.[lang]?.highlights && Array.isArray(this.i18n[lang].highlights)) {
      return this.i18n[lang].highlights;
    }
    return this.highlights;
  }

  get primaryImage() {
    if (this.bannerUrl) return this.bannerUrl;
    if (this.photos?.[0]?.url) return this.photos[0].url;
    return 'https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?auto=format&fit=crop&w=1200&q=80';
  }

  getFormattedDate(lang = 'bn') {
    if (!this.eventDate) return '';
    const localeMap = { bn: 'bn-IN', hi: 'hi-IN', en: 'en-IN' };
    return new Intl.DateTimeFormat(localeMap[lang] || 'en-IN', {
      dateStyle: 'medium',
    }).format(this.eventDate);
  }

  get formattedDate() {
    return this.getFormattedDate('bn');
  }

  getDayMonthBadge(lang = 'bn') {
    if (!this.eventDate) return { day: '01', month: 'JAN' };
    const localeMap = { bn: 'bn-IN', hi: 'hi-IN', en: 'en-US' };
    const locale = localeMap[lang] || 'en-US';
    const day = this.eventDate.toLocaleDateString(locale, { day: '2-digit' });
    const month = this.eventDate.toLocaleDateString(locale, { month: 'short' }).toUpperCase();
    return { day, month };
  }

  get dayMonthBadge() {
    return this.getDayMonthBadge('bn');
  }

  static fromFirestore(docSnap) {
    if (!docSnap || !docSnap.exists()) return null;
    const data = docSnap.data();
    const eventDate = data.eventDate?.toDate
      ? data.eventDate.toDate()
      : (data.eventDate ? new Date(data.eventDate) : new Date());
    const createdAtDate = data.createdAt?.toDate
      ? data.createdAt.toDate()
      : (data.createdAt ? new Date(data.createdAt) : new Date());

    const rawVideos = data.youtubeUrls || (data.videoUrl ? [data.videoUrl] : []);

    return new EventModel({
      id: docSnap.id,
      title: data.title || '',
      description: data.description || '',
      aboutText: data.aboutText || '',
      type: data.type || 'UPCOMING',
      eventDate,
      venue: data.venue || data.location || '',
      block: data.block || '',
      location: data.location || data.venue || '',
      district: data.district || '',
      state: data.state || '',
      category: data.category || 'Health Camp',
      photos: data.photos || [],
      bannerUrl: data.bannerUrl || '',
      youtubeUrls: Array.isArray(rawVideos) ? rawVideos : (rawVideos ? [rawVideos] : []),
      videoUrl: data.videoUrl || (Array.isArray(rawVideos) ? rawVideos[0] : '') || '',
      attendeesCount: data.attendeesCount || 0,
      highlights: data.highlights || [],
      coordinator: data.coordinator || '',
      i18n: data.i18n || {},
      metadata: deserializeFromFirestore(data.metadata || {}),
      createdAt: data.createdAt || null,
      createdAtDate,
      updatedAt: data.updatedAt || null,
    });
  }

  validate() {
    const errors = [];
    if (!this.title) errors.push('Title is required.');
    return errors;
  }

  toFirestore({ isNew = false } = {}) {
    const errors = this.validate();
    if (errors.length > 0) {
      throw new Error(`EventModel validation failed: ${errors.join(', ')}`);
    }

    const payload = {
      title: this.title,
      description: this.description,
      aboutText: this.aboutText,
      type: this.eventStatus,
      eventDate: this.eventDate,
      venue: this.venue || this.location,
      block: this.block,
      location: this.fullLocation,
      district: this.district,
      state: this.state,
      category: this.category || '',
      photos: this.photos,
      bannerUrl: this.bannerUrl,
      youtubeUrls: this.youtubeUrls,
      videoUrl: this.videoUrl,
      attendeesCount: this.attendeesCount,
      highlights: this.highlights,
      coordinator: this.coordinator || '',
      i18n: this.i18n,
      metadata: sanitizeForFirestore(this.metadata || {}),
      updatedAt: serverTimestamp(),
    };

    if (isNew || !this.createdAt) {
      payload.createdAt = serverTimestamp();
    }

    return payload;
  }
}
