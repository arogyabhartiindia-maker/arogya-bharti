import { useState, useEffect } from 'react';
import {
  Megaphone,
  FileText,
  CheckCircle2,
  AlertCircle,
  Calendar,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  useNoticeTicker,
  normalizeTickerItems,
} from '../../hooks/useNoticeTicker';
import {
  useNoticeSection,
  normalizeNoticeSectionItems,
  getTodayDateString,
  formatNoticePublishDate,
} from '../../hooks/useNoticeSection';
import { Button } from '../../components/Button';
import { Loader } from '../../components/Loader';

export function NoticeManager() {
  const {
    noticeSettings,
    loading: loadingTicker,
    saving: savingTicker,
    updateNoticeSettings,
  } = useNoticeTicker();
  const {
    noticeSection,
    loading: loadingSection,
    saving: savingSection,
    updateNoticeSection,
  } = useNoticeSection();

  // Notice Bar state
  const [barItems, setBarItems] = useState([]);
  const [newBarNotice, setNewBarNotice] = useState('');

  // Notice Section state (supports multiple notices with publish date)
  const [sectionItems, setSectionItems] = useState([]);
  const [newSectionText, setNewSectionText] = useState('');
  const [publishedDate, setPublishedDate] = useState(getTodayDateString());

  const [notification, setNotification] = useState(null);

  useEffect(() => {
    if (noticeSettings) {
      setBarItems(normalizeTickerItems(noticeSettings));
    }
  }, [noticeSettings]);

  useEffect(() => {
    if (noticeSection) {
      setSectionItems(normalizeNoticeSectionItems(noticeSection));
    }
  }, [noticeSection]);

  const showToast = (type, message) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleAddBarItem = async (e) => {
    e.preventDefault();
    const trimmed = newBarNotice.trim();
    if (!trimmed) {
      showToast('error', 'Please enter a notice message to add.');
      return;
    }

    const nextItems = [...barItems, trimmed];
    setBarItems(nextItems);
    setNewBarNotice('');

    const res = await updateNoticeSettings({ items: nextItems, isActive: true });
    if (res.success) {
      showToast('success', 'Notice added to Notice Bar.');
    } else {
      showToast('error', 'Added locally, but could not sync to Firestore.');
    }
  };

  const handleRemoveBarItem = async (index) => {
    const nextItems = barItems.filter((_, idx) => idx !== index);
    setBarItems(nextItems);

    const res = await updateNoticeSettings({
      items: nextItems,
      isActive: nextItems.length > 0,
    });
    if (res.success) {
      showToast('success', 'Notice removed from Notice Bar.');
    } else {
      showToast('error', 'Removed locally, but could not sync to Firestore.');
    }
  };

  const handleAddSectionItem = async (e) => {
    e.preventDefault();
    const trimmed = newSectionText.trim();
    if (!trimmed) {
      showToast('error', 'Please enter a notice section text to add.');
      return;
    }

    const nextItems = [
      ...sectionItems,
      {
        id: `notice-${Date.now()}`,
        text: trimmed,
        publishedDate: publishedDate || getTodayDateString(),
      },
    ];
    setSectionItems(nextItems);
    setNewSectionText('');

    const res = await updateNoticeSection({
      items: nextItems,
      isActive: true,
    });
    if (res.success) {
      showToast('success', 'Notice added to Notice Section.');
    } else {
      showToast('error', 'Added locally, but could not sync notice section to Firestore.');
    }
  };

  const handleRemoveSectionItem = async (index) => {
    const nextItems = sectionItems.filter((_, idx) => idx !== index);
    setSectionItems(nextItems);

    const res = await updateNoticeSection({
      items: nextItems,
      isActive: nextItems.length > 0,
    });
    if (res.success) {
      showToast('success', 'Notice removed from Notice Section.');
    } else {
      showToast('error', 'Removed locally, but could not sync to Firestore.');
    }
  };

  if (
    (loadingTicker && !noticeSettings) ||
    (loadingSection && !noticeSection)
  ) {
    return <Loader size="lg" text="Loading notice settings..." />;
  }

  return (
    <div className="space-y-8 max-w-4xl">
      <div className="pb-4 border-b border-[#dce8ec]">
        <h1 className="text-xl sm:text-2xl font-black text-[#123b5d]">Notice Manager</h1>
        <p className="text-xs sm:text-sm text-[#607586] mt-0.5">
          Manage the top scrolling Notice Bar and the home page Notice Section.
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

      {/* 1. Notice Bar */}
      <section className="bg-white rounded-2xl border border-[#dce8ec] p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex items-center gap-2.5 pb-3 border-b border-[#dce8ec]">
          <div className="w-9 h-9 rounded-xl bg-[#eef7f8] text-[#159a87] flex items-center justify-center shrink-0">
            <Megaphone className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#123b5d]">Notice Bar</h2>
            <p className="text-xs text-[#607586]">
              Add or remove scrolling notices shown at the top of the home page.
            </p>
          </div>
        </div>

        {/* Added Notices List */}
        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#607586] block">
            Added Notices ({barItems.length})
          </span>
          {barItems.length === 0 ? (
            <div className="p-4 rounded-xl bg-[#fbfdfd] border border-[#dce8ec] text-xs text-[#607586] text-center">
              No notices added yet.
            </div>
          ) : (
            <div className="space-y-2">
              {barItems.map((item, index) => (
                <div
                  key={index}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-xl bg-[#fbfdfd] border border-[#dce8ec]"
                >
                  <div className="flex items-start gap-2.5 min-w-0">
                    <span className="text-xs font-bold text-[#159a87] shrink-0 mt-0.5">
                      {index + 1}.
                    </span>
                    <p className="text-sm text-[#123b5d] font-medium break-words">{item}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveBarItem(index)}
                    disabled={savingTicker}
                    title="Remove notice"
                    className="p-2 rounded-lg text-[#607586] hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer shrink-0 disabled:opacity-50"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Add Notice Form */}
        <form onSubmit={handleAddBarItem} className="flex flex-col sm:flex-row gap-2.5 pt-1">
          <input
            type="text"
            value={newBarNotice}
            onChange={(e) => setNewBarNotice(e.target.value)}
            placeholder="Write a new notice to add..."
            className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#dce8ec] bg-[#fbfdfd] text-sm text-[#123b5d] focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87]"
          />
          <Button type="submit" variant="primary" size="md" icon={Plus} disabled={savingTicker}>
            {savingTicker ? 'Adding...' : 'Add Notice'}
          </Button>
        </form>
      </section>

      {/* 2. Notice Section */}
      <section className="bg-white rounded-2xl border border-[#dce8ec] p-5 sm:p-6 shadow-xs space-y-5">
        <div className="flex items-center gap-2.5 pb-3 border-b border-[#dce8ec]">
          <div className="w-9 h-9 rounded-xl bg-[#eef7f8] text-[#159a87] flex items-center justify-center shrink-0">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-extrabold text-[#123b5d]">Notice Section</h2>
            <p className="text-xs text-[#607586]">
              Add or remove notices with publish date shown below the hero slider.
            </p>
          </div>
        </div>

        {/* Added Notice Section Items */}
        <div className="space-y-2">
          <span className="text-xs font-bold uppercase tracking-wider text-[#607586] block">
            Added Notices ({sectionItems.length})
          </span>
          {sectionItems.length === 0 ? (
            <div className="p-4 rounded-xl bg-[#fbfdfd] border border-[#dce8ec] text-xs text-[#607586] text-center">
              No notices added yet.
            </div>
          ) : (
            <div className="space-y-2.5">
              {sectionItems.map((item, index) => {
                const formattedDate = formatNoticePublishDate(item, 'en');
                return (
                  <div
                    key={item.id || index}
                    className="flex items-start justify-between gap-3 p-4 rounded-xl bg-[#fbfdfd] border border-[#dce8ec]"
                  >
                    <div className="space-y-1.5 min-w-0">
                      {formattedDate && (
                        <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#159a87]">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>{formattedDate}</span>
                        </div>
                      )}
                      <p className="text-sm font-medium text-[#123b5d] leading-relaxed whitespace-pre-line">
                        {item.text}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRemoveSectionItem(index)}
                      disabled={savingSection}
                      title="Remove notice"
                      className="p-2 rounded-lg text-[#607586] hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer shrink-0 disabled:opacity-50"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Add Notice Section Form */}
        <form onSubmit={handleAddSectionItem} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#123b5d]">
              Publish Date
            </label>
            <input
              type="date"
              value={publishedDate}
              onChange={(e) => setPublishedDate(e.target.value)}
              className="w-full sm:w-56 px-3.5 py-2.5 rounded-xl border border-[#dce8ec] bg-[#fbfdfd] text-sm text-[#123b5d] focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87]"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-[#123b5d]">
              Notice Section Text
            </label>
            <textarea
              rows={3}
              value={newSectionText}
              onChange={(e) => setNewSectionText(e.target.value)}
              placeholder=""
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#dce8ec] bg-[#fbfdfd] text-sm text-[#123b5d] focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87]"
            />
          </div>

          <div className="flex justify-end pt-1">
            <Button type="submit" variant="primary" size="md" icon={Plus} disabled={savingSection}>
              {savingSection ? 'Adding...' : 'Add Notice'}
            </Button>
          </div>
        </form>
      </section>
    </div>
  );
}
