import { useState, useEffect } from 'react';
import {
  QrCode,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Save,
  RotateCcw,
  CreditCard,
  User,
  ShieldCheck,
} from 'lucide-react';
import { usePaymentQr, DEFAULT_PAYMENT_QR, buildUpiUri, buildQrApiUrl } from '../../hooks/usePaymentQr';
import { isFirebaseConfigured } from '../../services/firebase';
import { uploadIfLocal, deleteFromImageKit } from '../../services/imagekit';
import { ImageUploader } from '../../components/ImageUploader';
import { Button } from '../../components/Button';
import { Loader } from '../../components/Loader';

export function PaymentQrManager() {
  const { qrSettings, loading, saving, updateQrSettings, resetToDefault } = usePaymentQr();

  const [form, setForm] = useState({
    qrImageUrl: '',
    payeeName: '',
    upiId: '',
    amount: 500,
  });

  const [copiedTest, setCopiedTest] = useState(false);
  const [notification, setNotification] = useState(null);

  // Sync form when qrSettings load
  useEffect(() => {
    if (qrSettings) {
      setForm({
        qrImageUrl: qrSettings.qrImageUrl || '',
        payeeName: qrSettings.payeeName || DEFAULT_PAYMENT_QR.payeeName,
        upiId: qrSettings.upiId || DEFAULT_PAYMENT_QR.upiId,
        amount: Number(qrSettings.amount) || 500,
      });
    }
  }, [qrSettings]);

  const showToast = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleCopyTest = () => {
    if (!form.upiId) return;
    navigator.clipboard?.writeText(form.upiId);
    setCopiedTest(true);
    setTimeout(() => setCopiedTest(false), 2000);
  };

  // Preview URLs
  const previewUpiUri = buildUpiUri({
    upiId: form.upiId,
    payeeName: form.payeeName,
    amount: form.amount,
  });

  const previewGeneratedQrUrl = buildQrApiUrl(previewUpiUri, 280);
  const previewQrUrl = form.qrImageUrl?.trim() || previewGeneratedQrUrl;

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.upiId?.trim()) {
      showToast('error', 'Please provide a valid UPI ID (e.g. arogyabharti@upi).');
      return;
    }

    if (!form.payeeName?.trim()) {
      showToast('error', 'Please provide an Account / Payee Name.');
      return;
    }

    // Upload to ImageKit now on Save (if a new local image was selected)
    let finalQrImageUrl = form.qrImageUrl?.trim() || '';
    if (finalQrImageUrl.startsWith('data:image/')) {
      try {
        finalQrImageUrl = await uploadIfLocal(finalQrImageUrl, {
          folder: '/payment_qr',
          fileName: `qr_${Date.now()}.png`,
        });
        setForm((prev) => ({ ...prev, qrImageUrl: finalQrImageUrl }));
      } catch (uploadErr) {
        console.error('Failed to upload custom QR image to ImageKit:', uploadErr);
      }
    }

    const payload = {
      qrType: finalQrImageUrl ? 'custom' : 'generated',
      qrImageUrl: finalQrImageUrl,
      payeeName: form.payeeName.trim(),
      upiId: form.upiId.trim().toLowerCase(),
      amount: Number(form.amount) || 500,
    };

    const res = await updateQrSettings(payload);
    if (res.success) {
      // If QR image was changed or deleted, delete previous image from ImageKit
      const oldQrUrl = qrSettings?.qrImageUrl;
      if (oldQrUrl && oldQrUrl !== finalQrImageUrl) {
        deleteFromImageKit(oldQrUrl);
      }
      showToast('success', 'Payment QR & details saved to Firebase Cloud!');
    } else {
      const errCode = res.error?.code || '';
      const errMsg = res.error?.message || '';
      if (!isFirebaseConfigured) {
        showToast('error', 'Firebase config missing on Vercel: Add VITE_FIREBASE_* in Vercel Project Settings. (Saved locally in browser)');
      } else if (errCode === 'permission-denied') {
        showToast('error', 'Firestore permission denied: Please publish firestore.rules in Firebase Console. (Saved locally in browser)');
      } else {
        showToast('error', `Cloud save error (${errCode || errMsg || 'permission error'}). Saved locally in browser.`);
      }
    }
  };

  const handleReset = async () => {
    if (window.confirm('Reset payment QR to default credentials?')) {
      if (qrSettings?.qrImageUrl) {
        deleteFromImageKit(qrSettings.qrImageUrl);
      }
      await resetToDefault();
      setForm({
        qrImageUrl: '',
        payeeName: DEFAULT_PAYMENT_QR.payeeName,
        upiId: DEFAULT_PAYMENT_QR.upiId,
        amount: DEFAULT_PAYMENT_QR.amount,
      });
      showToast('success', 'Reset to default credentials.');
    }
  };

  if (loading && !form.upiId) {
    return (
      <div className="py-20 text-center">
        <Loader size="lg" text="Loading Payment QR Settings..." />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Page Header */}
      <div className="pb-4 border-b border-[#dce8ec]">
        <span className="text-xs font-black uppercase tracking-wider text-[#159a87] flex items-center gap-1.5">
          <QrCode className="w-4 h-4" />
          <span>Registration Payment Setup</span>
        </span>
        <h1 className="text-xl sm:text-2xl lg:text-3xl font-black text-[#123b5d] mt-1">
          Payment QR Code
        </h1>
        <p className="text-xs sm:text-sm text-[#607586] mt-0.5">
          Upload the QR code and set account details for doctor registration.
        </p>
      </div>

      {/* Notification Toast */}
      {notification && (
        <div
          className={`p-3.5 rounded-xl flex items-center gap-3 border shadow-xs animate-in slide-in-from-top-2 ${
            notification.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
              : 'bg-rose-50 text-rose-800 border-rose-200'
          }`}
        >
          {notification.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span className="text-xs sm:text-sm font-semibold">{notification.message}</span>
        </div>
      )}

      {/* Form & Live Preview Grid */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Left Column: ONLY the 4 fields */}
        <form onSubmit={handleSubmit} className="md:col-span-7 bg-white rounded-2xl p-5 sm:p-6 border border-[#dce8ec] shadow-xs space-y-4">
          {/* 1. QR Uploader */}
          <div>
            <ImageUploader
              value={form.qrImageUrl}
              onChange={(url) => setForm({ ...form, qrImageUrl: url })}
              preset="qr"
              aspectRatio="square"
              folder="/payment_qr"
              label="QR Code Image"
              clean
            />
          </div>

          {/* 2. Account Name */}
          <div>
            <label className="block text-xs font-bold text-[#123b5d] mb-1">
              Account / Payee Name *
            </label>
            <div className="relative">
              <User className="w-4 h-4 text-[#607586] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                placeholder="Arogya Bharti Grameen Swasthya Parisheba"
                value={form.payeeName}
                onChange={(e) => setForm({ ...form, payeeName: e.target.value })}
                className="w-full pl-9 pr-3.5 py-2.5 text-xs sm:text-sm bg-white border border-[#dce8ec] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87]"
              />
            </div>
          </div>

          {/* 3. UPI ID */}
          <div>
            <label className="block text-xs font-bold text-[#123b5d] mb-1">
              UPI ID *
            </label>
            <div className="relative">
              <CreditCard className="w-4 h-4 text-[#607586] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                required
                placeholder="arogyabharti@upi"
                value={form.upiId}
                onChange={(e) => setForm({ ...form, upiId: e.target.value.trim().toLowerCase() })}
                className="w-full pl-9 pr-3.5 py-2.5 text-xs sm:text-sm bg-white border border-[#dce8ec] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87]"
              />
            </div>
            <span className="text-[11px] text-[#607586] mt-1 block">
              Doctors will see and can copy this UPI handle to complete payment.
            </span>
          </div>

          {/* 4. Amount */}
          <div>
            <label className="block text-xs font-bold text-[#123b5d] mb-1">
              Registration Fee (₹) *
            </label>
            <div className="relative">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-black text-[#123b5d]">
                ₹
              </span>
              <input
                type="number"
                required
                min="0"
                step="1"
                placeholder="500"
                value={form.amount}
                onChange={(e) => setForm({ ...form, amount: Number(e.target.value) || 0 })}
                className="w-full pl-8 pr-3.5 py-2.5 text-xs sm:text-sm bg-white border border-[#dce8ec] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87] font-bold"
              />
            </div>
          </div>

          {/* Action Buttons at the bottom */}
          <div className="pt-3 flex items-center gap-3">
            <Button
              type="submit"
              variant="primary"
              size="md"
              loading={saving}
              icon={Save}
              className="flex-1 justify-center"
            >
              Save Payment Settings
            </Button>
            <Button
              type="button"
              variant="outline"
              size="md"
              onClick={handleReset}
              disabled={saving}
              icon={RotateCcw}
              className="shrink-0"
            >
              Reset
            </Button>
          </div>
        </form>

        {/* Right Column: Live Doctor Registration Preview */}
        <div className="md:col-span-5 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-black uppercase tracking-wider text-[#123b5d] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#159a87]" />
              <span>Live Registration Preview</span>
            </span>
          </div>

          {/* Preview Box Mirroring DoctorRegisterPage */}
          <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#f7fbfc] via-[#eef7f8] to-[#e5f5f1] border border-[#b2e2d7]/70 shadow-sm space-y-3">
            <div className="flex flex-col items-center justify-center text-center p-3.5 bg-white rounded-xl border border-[#dce8ec] shadow-xs">
              <span className="text-xs font-bold text-[#087865] uppercase tracking-wider mb-2">
                Registration Fee: ₹{form.amount || 500}
              </span>

              {/* QR Graphic */}
              <div className="relative p-2 bg-white rounded-2xl border-2 border-[#159a87]/30 shadow-sm">
                <img
                  src={previewQrUrl}
                  alt="Registration Fee UPI QR"
                  className="w-36 h-36 object-contain rounded-lg"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = previewGeneratedQrUrl;
                  }}
                />
                <div className="absolute inset-x-0 bottom-1 flex justify-center">
                  <span className="px-2 py-0.5 bg-white/95 rounded-md text-[8px] font-extrabold text-[#123b5d] border border-slate-200">
                    SCAN VIA ANY UPI APP
                  </span>
                </div>
              </div>

              {/* Payee Account Name display */}
              <p className="text-xs font-bold text-[#123b5d] mt-2.5 truncate max-w-full">
                {form.payeeName || 'Arogya Bharti Grameen Swasthya Parisheba'}
              </p>

              {/* UPI ID + 1-Click Copy */}
              <div className="mt-2 w-full">
                <div className="flex items-center justify-between p-2 rounded-xl bg-[#eef7f8] border border-[#dce8ec] text-xs font-semibold text-[#123b5d] min-w-0">
                  <span className="truncate text-[11px] font-mono font-bold">
                    UPI: {form.upiId || 'arogyabharti@upi'}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyTest}
                    className="inline-flex items-center gap-1 text-[11px] font-bold text-[#159a87] hover:underline cursor-pointer shrink-0 ml-1.5"
                  >
                    {copiedTest ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedTest ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>

                <p className="text-[10px] text-[#607586] mt-1.5 font-medium">
                  GPay • PhonePe • Paytm • BHIM UPI
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
