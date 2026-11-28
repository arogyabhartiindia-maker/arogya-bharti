import { useState, useEffect, useCallback } from 'react';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../services/firebase';

const DEFAULT_TEXT =
  'Welcome to Arogya Bharti Swasthya Parishebak — Doctor Registration & Block Membership are now open.';

export const DEFAULT_NOTICE_TICKER = {
  items: [DEFAULT_TEXT],
  text: DEFAULT_TEXT,
  isActive: true,
};

const LOCAL_STORAGE_KEY = 'arogya_notice_ticker_settings';

/**
 * Normalizes notice ticker data into an array of non-empty notice strings.
 */
export function normalizeTickerItems(data) {
  if (Array.isArray(data?.items)) {
    return data.items.map((item) => String(item || '').trim()).filter(Boolean);
  }
  if (typeof data?.text === 'string' && data.text.trim()) {
    return [data.text.trim()];
  }
  return [];
}

/**
 * Builds a repeated sequence of ticker items so the marquee track fills wide viewports smoothly.
 */
export function buildMarqueeItems(items) {
  if (!Array.isArray(items) || items.length === 0) return [];
  const repeatCount = items.length === 1 ? 4 : 2;
  const repeated = [];
  for (let i = 0; i < repeatCount; i += 1) {
    repeated.push(...items);
  }
  return repeated;
}

export function useNoticeTicker() {
  const [noticeSettings, setNoticeSettings] = useState(() => {
    try {
      const cached = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        const hasStoredItems = Array.isArray(parsed?.items) || typeof parsed?.text === 'string';
        const items = hasStoredItems ? normalizeTickerItems(parsed) : DEFAULT_NOTICE_TICKER.items;
        return {
          ...DEFAULT_NOTICE_TICKER,
          ...parsed,
          items,
        };
      }
    } catch {
      // ignore JSON parse error
    }
    return DEFAULT_NOTICE_TICKER;
  });

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchNotice = useCallback(async () => {
    setLoading(true);
    try {
      const docRef = doc(db, 'settings', 'notice_ticker');
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const data = snap.data();
        const items = normalizeTickerItems(data);
        const merged = {
          ...DEFAULT_NOTICE_TICKER,
          ...data,
          items,
          text: items.join(' • '),
        };
        setNoticeSettings(merged);
        try {
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(merged));
        } catch {
          // ignore storage error
        }
      }
    } catch (err) {
      console.warn('Could not fetch notice ticker from Firestore:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotice();
  }, [fetchNotice]);

  const updateNoticeSettings = async ({ items, text, isActive }) => {
    setSaving(true);
    try {
      const normalizedItems = Array.isArray(items)
        ? items.map((item) => String(item || '').trim()).filter(Boolean)
        : normalizeTickerItems({ text });

      const payload = {
        items: normalizedItems,
        text: normalizedItems.join(' • '),
        isActive: Boolean(isActive),
        updatedAt: serverTimestamp(),
      };

      const localPayload = {
        items: payload.items,
        text: payload.text,
        isActive: payload.isActive,
        updatedAt: new Date().toISOString(),
      };

      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(localPayload));
      } catch {
        // ignore storage error
      }
      setNoticeSettings(localPayload);

      await setDoc(doc(db, 'settings', 'notice_ticker'), payload, { merge: true });
      return { success: true };
    } catch (err) {
      console.error('Failed to save notice ticker:', err);
      return { success: false, error: err };
    } finally {
      setSaving(false);
    }
  };

  return {
    noticeSettings,
    loading,
    saving,
    updateNoticeSettings,
    refreshNotice: fetchNotice,
  };
}
