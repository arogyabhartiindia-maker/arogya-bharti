import { useState, useEffect, useCallback, useMemo } from 'react';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../services/firebase';

export const DEFAULT_PAYMENT_QR = {
  qrType: 'generated', // 'generated' (dynamic UPI QR) | 'custom' (uploaded custom QR image)
  qrImageUrl: '',
  upiId: 'arogyabharti@upi',
  payeeName: 'Arogya Bharti Swasthya Parishebak',
  amount: 500,
  currency: 'INR',
  note: 'Registration Fee',
  instruction: 'Scan with any UPI App (GPay, PhonePe, Paytm, BHIM) to pay the registration fee of ₹500, then enter your 12-digit UTR / Transaction No below.',
  accountNumber: '',
  ifscCode: '',
  bankName: '',
  isActive: true,
};

const LOCAL_STORAGE_KEY = 'arogya_payment_qr_settings';

/**
 * Builds the standard UPI URI
 */
export function buildUpiUri({
  upiId = 'arogyabharti@upi',
  payeeName = 'Arogya Bharti Swasthya Parishebak',
  amount = 500,
  currency = 'INR',
  note = 'Registration Fee',
} = {}) {
  const cleanUpi = String(upiId || '').trim();
  const cleanName = String(payeeName || '').trim();
  const cleanNote = String(note || '').trim();
  const cleanAmount = Number(amount) || 500;
  return `upi://pay?pa=${cleanUpi}&pn=${encodeURIComponent(cleanName)}&am=${cleanAmount}&cu=${currency || 'INR'}&tn=${encodeURIComponent(cleanNote)}`;
}

/**
 * Builds the QR image URL using qrserver API
 */
export function buildQrApiUrl(upiUri, size = 260) {
  return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(upiUri)}`;
}

export function usePaymentQr() {
  const [qrSettings, setQrSettings] = useState(() => {
    try {
      const cached = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (cached) {
        return { ...DEFAULT_PAYMENT_QR, ...JSON.parse(cached) };
      }
    } catch {
      // ignore JSON parse error
    }
    return DEFAULT_PAYMENT_QR;
  });

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const fetchSettings = useCallback(async () => {
    setLoading(true);
    try {
      const docRef = doc(db, 'settings', 'payment_qr');
      const snap = await getDoc(docRef);
      if (snap.exists()) {
        const data = snap.data();
        const merged = { ...DEFAULT_PAYMENT_QR, ...data };
        setQrSettings(merged);
        try {
          localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(merged));
        } catch {
          // ignore storage error
        }
      }
    } catch (err) {
      console.warn('Could not fetch payment QR settings from Firestore, using cached/default:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSettings();
  }, [fetchSettings]);

  // Compute the live standard UPI URI
  const upiUri = useMemo(() => {
    return buildUpiUri({
      upiId: qrSettings.upiId,
      payeeName: qrSettings.payeeName,
      amount: qrSettings.amount,
      currency: qrSettings.currency,
      note: qrSettings.note,
    });
  }, [qrSettings.upiId, qrSettings.payeeName, qrSettings.amount, qrSettings.currency, qrSettings.note]);

  // Generated dynamic QR URL
  const generatedQrUrl = useMemo(() => {
    return buildQrApiUrl(upiUri, 280);
  }, [upiUri]);

  // Effective QR URL (custom uploaded image or generated dynamic QR)
  const effectiveQrUrl = useMemo(() => {
    if (qrSettings.qrType === 'custom' && qrSettings.qrImageUrl && qrSettings.qrImageUrl.trim()) {
      return qrSettings.qrImageUrl.trim();
    }
    return generatedQrUrl;
  }, [qrSettings.qrType, qrSettings.qrImageUrl, generatedQrUrl]);

  /**
   * Save updated settings to Firestore & localStorage
   */
  const updateQrSettings = async (newValues) => {
    setSaving(true);
    try {
      const payload = {
        qrType: newValues.qrType || 'generated',
        qrImageUrl: String(newValues.qrImageUrl || '').trim(),
        upiId: String(newValues.upiId || DEFAULT_PAYMENT_QR.upiId).trim(),
        payeeName: String(newValues.payeeName || DEFAULT_PAYMENT_QR.payeeName).trim(),
        amount: Number(newValues.amount) >= 0 ? Number(newValues.amount) : DEFAULT_PAYMENT_QR.amount,
        currency: 'INR',
        note: String(newValues.note || DEFAULT_PAYMENT_QR.note).trim(),
        instruction: String(newValues.instruction || DEFAULT_PAYMENT_QR.instruction).trim(),
        accountNumber: String(newValues.accountNumber || '').trim(),
        ifscCode: String(newValues.ifscCode || '').trim(),
        bankName: String(newValues.bankName || '').trim(),
        isActive: newValues.isActive !== false,
        updatedAt: serverTimestamp(),
      };

      const docRef = doc(db, 'settings', 'payment_qr');
      await setDoc(docRef, payload, { merge: true });

      const updated = { ...qrSettings, ...payload };
      setQrSettings(updated);
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return { success: true, data: updated };
    } catch (err) {
      console.error('Failed to update QR settings in Firestore:', err);
      // Fallback: still update locally if offline
      const updated = { ...qrSettings, ...newValues };
      setQrSettings(updated);
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return { success: false, error: err };
    } finally {
      setSaving(false);
    }
  };

  /**
   * Reset settings back to defaults
   */
  const resetToDefault = async () => {
    return updateQrSettings(DEFAULT_PAYMENT_QR);
  };

  return {
    qrSettings,
    loading,
    saving,
    upiUri,
    generatedQrUrl,
    effectiveQrUrl,
    updateQrSettings,
    resetToDefault,
    refetch: fetchSettings,
  };
}
