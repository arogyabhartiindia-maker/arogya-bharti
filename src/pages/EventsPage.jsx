import { useState } from 'react';
import { useEvents } from '../hooks/useEvents';
import { useLanguage } from '../hooks/useLanguage';
import { EventCard } from '../components/EventCard';
import { PhotoGalleryModal } from '../components/PhotoGalleryModal';
import { Loader } from '../components/Loader';

export function EventsPage() {
  const { lang, t } = useLanguage();
  const { events, pastEvents, currentEvents, upcomingEvents, loading } = useEvents();
  const [filter, setFilter] = useState('ALL'); // ALL | CURRENT | UPCOMING | PAST
  const [selectedGalleryEvent, setSelectedGalleryEvent] = useState(null);

  const displayed = filter === 'CURRENT'
    ? currentEvents
    : filter === 'UPCOMING'
    ? upcomingEvents
    : filter === 'PAST'
    ? pastEvents
    : events;

  return (
    <div className="py-6 sm:py-16 max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 mb-6 sm:mb-10 pb-5 sm:pb-8 border-b border-[#dce8ec]">
        <div>
          <span className="text-xs font-black uppercase tracking-wider text-[#159a87]">
            {t('events')}
          </span>
          <h1 className="text-2xl sm:text-4xl font-black text-[#123b5d] mt-1">
            {t('eventsTitle')}
          </h1>
          <p className="text-xs sm:text-sm text-[#607586] mt-1 max-w-2xl">
            {t('eventsSubtitle')}
          </p>
        </div>

        {/* Tab Filters */}
        <div className="inline-flex p-1 bg-[#eef7f8] rounded-xl border border-[#dce8ec] overflow-x-auto max-w-full">
          <button
            onClick={() => setFilter('ALL')}
            className={`px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              filter === 'ALL'
                ? 'bg-white text-[#123b5d] shadow-xs'
                : 'text-[#607586] hover:text-[#123b5d]'
            }`}
          >
            {t('allEvents')} ({events.length})
          </button>
          <button
            onClick={() => setFilter('CURRENT')}
            className={`px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              filter === 'CURRENT'
                ? 'bg-amber-500 text-white shadow-xs'
                : 'text-[#607586] hover:text-[#123b5d]'
            }`}
          >
            {t('currentTab') || 'Current Events'} ({currentEvents.length})
          </button>
          <button
            onClick={() => setFilter('UPCOMING')}
            className={`px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              filter === 'UPCOMING'
                ? 'bg-[#159a87] text-white shadow-xs'
                : 'text-[#607586] hover:text-[#123b5d]'
            }`}
          >
            {t('upcomingTab')} ({upcomingEvents.length})
          </button>
          <button
            onClick={() => setFilter('PAST')}
            className={`px-2.5 sm:px-4 py-1.5 sm:py-2 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
              filter === 'PAST'
                ? 'bg-[#123b5d] text-white shadow-xs'
                : 'text-[#607586] hover:text-[#123b5d]'
            }`}
          >
            {t('pastTab')} ({pastEvents.length})
          </button>
        </div>
      </div>

      {/* Events Grid */}
      {loading ? (
        <div className="py-16 text-center">
          <Loader size="lg" text={lang === 'bn' ? 'কর্মসূচি ও শিবিরের তথ্য লোড হচ্ছে...' : lang === 'hi' ? 'कार्यक्रम और शिविर लोड हो रहे हैं...' : 'Loading events & camps...'} />
        </div>
      ) : displayed.length === 0 ? (
        <div className="text-center py-12 px-4 bg-white rounded-2xl sm:rounded-3xl border border-[#dce8ec] text-[#607586]">
          <p className="text-sm font-semibold text-[#123b5d]">No events or camps found.</p>
          <p className="text-xs text-[#607586] mt-1">Please check back soon or explore our doctor directory.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {displayed.map((evt) => (
            <EventCard
              key={evt.id}
              event={evt}
              onPhotoClick={(item) => setSelectedGalleryEvent(item)}
            />
          ))}
        </div>
      )}

      {/* Gallery Modal */}
      <PhotoGalleryModal
        isOpen={Boolean(selectedGalleryEvent)}
        onClose={() => setSelectedGalleryEvent(null)}
        event={selectedGalleryEvent}
      />
    </div>
  );
}
