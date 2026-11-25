import { useState, useEffect } from 'react';
import { Megaphone, Save, CheckCircle2, AlertCircle } from 'lucide-react';
import { useNoticeTicker, DEFAULT_NOTICE_TICKER } from '../../hooks/useNoticeTicker';
import { Button } from '../../components/Button';
import { Loader } from '../../components/Loader';

export function NoticeManager() {
  const { noticeSettings, loading, saving, updateNoticeSettings } = useNoticeTicker();
  const [text, setText] = useState('');
  const [isActive, setIsActive] = useState(true);
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    if (noticeSettings) {
      setText(noticeSettings.text ?? DEFAULT_NOTICE_TICKER.text);
      setIsActive(noticeSettings.isActive ?? true);
    }
  }, [noticeSettings]);

  const showToast = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim() && isActive) {
      showToast('error', 'Please enter a notice message or turn off the notice bar.');
      return;
    }

    const res = await updateNoticeSettings({ text, isActive });
    if (res.success) {
      showToast('success', 'Notice bar updated successfully.');
    } else {
      showToast('error', 'Saved locally, but could not sync to Firestore.');
    }
  };

  if (loading && !noticeSettings?.text) {
    return <Loader size="lg" text="Loading notice settings..." />;
  }

  return (
    <div className="space-y-6 max-w-3xl">
      <div className="pb-4 border-b border-[#dce8ec]">
        <h1 className="text-xl sm:text-2xl font-black text-[#123b5d]">Notice Bar</h1>
        <p className="text-xs sm:text-sm text-[#607586] mt-0.5">
          Manage the horizontal scrolling notice line shown at the top of the home page.
        </p>
      </div>

      {notification && (
        <div
          className={`p-4 rounded-2xl border text-xs sm:text-sm flex items-center justify-between shadow-xs ${
            notification.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <div className="flex items-center gap-2 font-semibold">
            {notification.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{notification.message}</span>
          </div>
          <button
            type="button"
            onClick={() => setNotification(null)}
            className="font-bold text-xs px-2 cursor-pointer"
          >
            ✕
          </button>
        </div>
      )}

      {/* Live Preview */}
      <div className="bg-white rounded-2xl border border-[#dce8ec] p-4 space-y-2.5 shadow-xs">
        <span className="text-[11px] font-bold uppercase tracking-wider text-[#607586] block">
          Live Preview
        </span>
        {isActive && text.trim() ? (
          <div className="bg-gradient-to-r from-[#123b5d] via-[#176b87] to-[#159a87] text-white rounded-xl px-3 py-2 flex items-center gap-3 overflow-hidden">
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white/15 text-[#f2b84b] text-[10px] font-black uppercase tracking-wider shrink-0">
              <Megaphone className="w-3 h-3" />
              Notice
            </span>
            <div className="flex-1 overflow-hidden">
              <div className="animate-notice-marquee text-xs font-semibold whitespace-nowrap">
                {[0, 1].map((half) => (
                  <div key={half} className="flex shrink-0 items-center" aria-hidden={half === 1}>
                    {[0, 1, 2, 3].map((i) => (
                      <span key={i} className="pr-12">
                        {text}
                      </span>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-[#607586] text-center">
            Notice bar is currently hidden.
          </div>
        )}
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl border border-[#dce8ec] p-5 sm:p-6 shadow-xs space-y-5"
      >
        <div className="space-y-1.5">
          <label className="block text-xs font-bold uppercase tracking-wider text-[#123b5d]">
            Notice Text
          </label>
          <textarea
            rows={3}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Enter the scrolling notice message..."
            className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce8ec] bg-[#fbfdfd] text-sm text-[#123b5d] focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87]"
          />
        </div>

        <label className="flex items-center gap-2.5 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => setIsActive(e.target.checked)}
            className="w-4 h-4 accent-[#159a87] rounded cursor-pointer"
          />
          <span className="text-xs sm:text-sm font-semibold text-[#123b5d]">
            Show notice bar on home page
          </span>
        </label>

        <div className="pt-2 flex justify-end">
          <Button type="submit" variant="primary" size="md" icon={Save} disabled={saving}>
            {saving ? 'Saving...' : 'Save Notice'}
          </Button>
        </div>
      </form>
    </div>
  );
}
