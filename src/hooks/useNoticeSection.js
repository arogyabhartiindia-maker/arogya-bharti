import { useState, useEffect, useCallback } from 'react';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../services/firebase';

export function getTodayDateString() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const DEFAULT_NOTICE_SECTION = {
  items: [],
  text: '',
  publishedDate: getTodayDateString(),
  isActive: true,
};

const LOCAL_STORAGE_KEY = 'arogya_notice_section_settings';

/**
 * Normalizes a Firestore Timestamp, Date, YYYY-MM-DD string, or ISO string to a Date.
 */
function toDateObject(value) {
  if (!value) return null;
  if (typeof value?.toDate === 'function') return value.toDate();
  if (value instanceof Date) return isNaN(value.getTime()) ? null : value;
  if (typeof value === 'string') {
    const ymd = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
    if (ymd) {
      return new Date(Number(ymd[1]), Number(ymd[2]) - 1, Number(ymd[3]));
    }
    const parsed = new Date(value);
    return isNaN(parsed.getTime()) ? null : parsed;
  }
  return null;
}

function toYmdString(value) {
  const dateObj = toDateObject(value);
  if (!dateObj) return getTodayDateString();
  const y = dateObj.getFullYear();
  const m = String(dateObj.getMonth() + 1).padStart(2, '0');
  const d = String(dateObj.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Normalizes notice section data into an array of { id, text, publishedDate }.
 */
export function normalizeNoticeSectionItems(data) {
  if (Array.isArray(data?.items)) {
    return data.items
      .map((item, idx) => ({
        id: item?.id || `notice-${idx}`,
        text: String(item?.text || '').trim(),
        publishedDate: String(item?.publishedDate || getTodayDateString()).trim(),
      }))
      .filter((item) => Boolean(item.text));
  }
  if (typeof data?.text === 'string' && data.text.trim()) {
    return [
      {
        id: 'notice-legacy',
        text: data.text.trim(),
        publishedDate: data.publishedDate || toYmdString(data.updatedAt),
      },
    ];
  }
  return [];
}

/**
 * Formats a notice item's publish date according to the active UI language.
 */
export function formatNoticePublishDate(noticeItem, lang = 'en') {
  const raw = noticeItem?.publishedDate || noticeItem?.updatedAt;
  const dateObj = toDateObject(raw);
  if (!dateObj) return '';

  const locale = lang === 'bn' ? 'bn-IN' : lang === 'hi' ? 'hi-IN' : 'en-IN';
  return dateObj.toLocaleDateString(locale, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

/**
 * Fetches and updates the notices displayed in the home page Notice Section.
 */
export function useNoticeSection() {
  const [noticeSection, setNoticeSection] = useState(() => {
    try {
      const cached = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        const items = normalizeNoticeSectionItems(parsed);
        return {
          ...DEFAULT_NOTICE_SECTION,
          ...parsed,
          items,
        };
      }
    } catch {
      // ignore JSON parse error
    }
    return DEFAULT_NOTICE_SECTION;
  });

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchNoticeSection = useCallback(async () => {
    setLoading(true);
    try {
      const docRef = doc(db, 'settings', 'notice_section');
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const data = snap.data();
        const items = normalizeNoticeSectionItems(data);
        const merged = {
          ...DEFAULT_NOTICE_SECTION,
          ...data,
          items,
          text: items[0]?.text || '',
          publishedDate: items[0]?.publishedDate || DEFAULT_NOTICE_SECTION.publishedDate,
        };
        setNoticeSection(merged);
        try {
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(merged));
        } catch {
          // ignore storage error
        }
      }
    } catch (err) {
      console.warn('Could not fetch notice section from Firestore:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNoticeSection();
  }, [fetchNoticeSection]);

  const updateNoticeSection = async ({ items, text, publishedDate, isActive }) => {
    setSaving(true);
    try {
      const normalizedItems = Array.isArray(items)
        ? normalizeNoticeSectionItems({ items })
        : normalizeNoticeSectionItems({ text, publishedDate });

      const payload = {
        items: normalizedItems,
        text: normalizedItems[0]?.text || '',
        publishedDate: normalizedItems[0]?.publishedDate || getTodayDateString(),
        isActive: typeof isActive === 'boolean' ? isActive : normalizedItems.length > 0,
        updatedAt: serverTimestamp(),
      };

      const localPayload = {
        items: payload.items,
        text: payload.text,
        publishedDate: payload.publishedDate,
        isActive: payload.isActive,
        updatedAt: new Date().toISOString(),
      };

      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(localPayload));
      } catch {
        // ignore storage error
      }
      setNoticeSection(localPayload);

      await setDoc(doc(db, 'settings', 'notice_section'), payload, { merge: true });
      return { success: true };
    } catch (err) {
      console.error('Failed to save notice section:', err);
      return { success: false, error: err };
    } finally {
      setSaving(false);
    }
  };

  return {
    noticeSection,
    loading,
    saving,
    updateNoticeSection,
    refreshNoticeSection: fetchNoticeSection,
  };
}
