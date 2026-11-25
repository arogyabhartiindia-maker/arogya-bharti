import { useState, useEffect, useCallback } from 'react';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../services/firebase';

export const DEFAULT_NOTICE_TICKER = {
  text: 'Welcome to Arogya Bharti Swasthya Parishebak — Doctor Registration & Block Membership are now open.',
  isActive: true,
};

const LOCAL_STORAGE_KEY = 'arogya_notice_ticker_settings';

export function useNoticeTicker() {
  const [noticeSettings, setNoticeSettings] = useState(() => {
    try {
      const cached = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (cached) {
        return { ...DEFAULT_NOTICE_TICKER, ...JSON.parse(cached) };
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
        const merged = { ...DEFAULT_NOTICE_TICKER, ...snap.data() };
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

  const updateNoticeSettings = async ({ text, isActive }) => {
    setSaving(true);
    try {
      const payload = {
        text: String(text || '').trim(),
        isActive: Boolean(isActive),
        updatedAt: serverTimestamp(),
      };

      const localPayload = {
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
