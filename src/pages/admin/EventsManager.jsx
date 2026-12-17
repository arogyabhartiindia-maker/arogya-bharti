import { useState } from 'react';
import {
  CalendarDays,
  Plus,
  Trash2,
  Edit2,
  CheckCircle2,
  MapPin,
  Clock,
  ExternalLink,
  Camera,
  Video,
  Play,
  AlertCircle,
} from 'lucide-react';
import { useEvents } from '../../hooks/useEvents';
import { getEventStatus } from '../../models/EventModel';
import { useGeoData } from '../../hooks/useGeoData';
import { normalizeStateName } from '../../data/geoData';
import { Button } from '../../components/Button';
import { Loader } from '../../components/Loader';
import { ImageUploader } from '../../components/ImageUploader';
import { uploadIfLocal, deleteFromImageKit, deleteMultipleFromImageKit } from '../../services/imagekit';
import {
  extractYouTubeId,
  getYouTubeThumbnailUrl,
  getYouTubeWatchUrl,
  getYouTubeEmbedUrl,
} from '../../utils/youtubeUtils';

export function EventsManager() {
  const { statesList, getDistrictsForState, getBlocksForDistrict } = useGeoData();
  const { events, pastEvents, currentEvents, upcomingEvents, loading, addEvent, updateEvent, deleteEvent } = useEvents();

  const [filterType, setFilterType] = useState('ALL'); // 'ALL' | 'CURRENT' | 'UPCOMING' | 'PAST'
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [successBanner, setSuccessBanner] = useState('');
  const [newYoutubeUrl, setNewYoutubeUrl] = useState('');
  const [youtubeError, setYoutubeError] = useState('');
  const [activeVideoPreview, setActiveVideoPreview] = useState(null);

  const [form, setForm] = useState({
    title: '',
    eventDate: new Date().toISOString().split('T')[0],
    state: '',
    district: '',
    block: '',
    venue: '',
    bannerUrl: '',
    description: '',
    photos: [],
    youtubeUrls: [],
  });

  const showNotification = (msg) => {
    setSuccessBanner(msg);
    setTimeout(() => setSuccessBanner(''), 4000);
  };

  const handleOpenAdd = () => {
    setEditingEvent(null);
    setForm({
      title: '',
      eventDate: new Date().toISOString().split('T')[0],
      state: '',
      district: '',
      block: '',
      venue: '',
      bannerUrl: '',
      description: '',
      photos: [],
      youtubeUrls: [],
    });
    setNewYoutubeUrl('');
    setYoutubeError('');
    setActiveVideoPreview(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (event) => {
    setEditingEvent(event);
    const dateStr = event.eventDate
      ? (event.eventDate instanceof Date ? event.eventDate : new Date(event.eventDate)).toISOString().split('T')[0]
      : new Date().toISOString().split('T')[0];

    const photosList = Array.isArray(event.photos)
      ? event.photos.map((p) => (typeof p === 'string' ? { url: p, caption: '' } : p)).filter((p) => p && p.url)
      : [];
    const videosList = Array.isArray(event.youtubeUrls)
      ? [...event.youtubeUrls]
      : (event.videoUrl ? [event.videoUrl] : []);

    setForm({
      title: event.title || '',
      eventDate: dateStr,
      state: normalizeStateName(event.state || ''),
      district: event.district || '',
      block: event.block || '',
      venue: event.venue || event.location || '',
      bannerUrl: event.bannerUrl || event.primaryImage || '',
      description: event.description || '',
      photos: photosList,
      youtubeUrls: videosList,
    });
    setNewYoutubeUrl('');
    setYoutubeError('');
    setActiveVideoPreview(null);
    setModalOpen(true);
  };

  const handleAddYoutubeUrl = (e) => {
    e?.preventDefault();
    setYoutubeError('');
    const trimmed = newYoutubeUrl.trim();
    if (!trimmed) return;

    const videoId = extractYouTubeId(trimmed);
    if (!videoId) {
      setYoutubeError('Please enter a valid YouTube video URL or ID (e.g. https://www.youtube.com/watch?v=...)');
      return;
    }

    const canonicalUrl = `https://www.youtube.com/watch?v=${videoId}`;
    if (form.youtubeUrls.some((u) => extractYouTubeId(u) === videoId)) {
      setYoutubeError('This YouTube video is already added.');
      return;
    }

    setForm((prev) => ({
      ...prev,
      youtubeUrls: [...prev.youtubeUrls, canonicalUrl],
    }));
    setNewYoutubeUrl('');
  };

  const handleRemoveYoutubeUrl = (index) => {
    setForm((prev) => ({
      ...prev,
      youtubeUrls: prev.youtubeUrls.filter((_, i) => i !== index),
    }));
    if (activeVideoPreview === index) {
      setActiveVideoPreview(null);
    }
  };

  const handleAddPhoto = (url) => {
    if (!url) return;
    setForm((prev) => {
      if (prev.photos.some((p) => (typeof p === 'string' ? p : p.url) === url)) return prev;
      return {
        ...prev,
        photos: [...prev.photos, { url }],
      };
    });
  };

  const handleRemovePhoto = (index) => {
    setForm((prev) => ({
      ...prev,
      photos: prev.photos.filter((_, i) => i !== index),
    }));
  };

  const handleStateChange = (newState) => {
    setForm((prev) => ({
      ...prev,
      state: newState,
      district: '',
      block: '',
    }));
  };

  const handleDistrictChange = (newDist) => {
    setForm((prev) => ({
      ...prev,
      district: newDist,
      block: '',
    }));
  };

  const districtsList = form.state ? getDistrictsForState(form.state) : [];
  const blocksList = form.state && form.district ? getBlocksForDistrict(form.state, form.district) : [];

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      alert('Event title is required.');
      return;
    }
    if (!form.eventDate) {
      alert('Event date is required.');
      return;
    }
    if (!form.venue.trim()) {
      alert('Venue / Location place is required.');
      return;
    }

    setIsSaving(true);
    try {
      // 1. Upload cover banner if local base64
      let finalBannerUrl = form.bannerUrl;
      if (typeof finalBannerUrl === 'string' && finalBannerUrl.startsWith('data:image/')) {
        finalBannerUrl = await uploadIfLocal(finalBannerUrl, {
          folder: '/events/banners',
          fileName: `event_banner_${Date.now()}.jpg`,
        });
      }

      // 2. Upload any local gallery photos (supporting both strings and { url: '...' } objects)
      let finalPhotos = form.photos || [];
      if (Array.isArray(finalPhotos)) {
        finalPhotos = await Promise.all(
          finalPhotos.map(async (photo, idx) => {
            const rawUrl = typeof photo === 'string' ? photo : photo?.url || '';
            if (typeof rawUrl === 'string' && rawUrl.startsWith('data:image/')) {
              const uploadedUrl = await uploadIfLocal(rawUrl, {
                folder: '/events/gallery',
                fileName: `event_gallery_${Date.now()}_${idx}.jpg`,
              });
              return typeof photo === 'string' ? uploadedUrl : { ...photo, url: uploadedUrl };
            }
            return photo;
          })
        );
      }

      const normalizedState = normalizeStateName(form.state);
      const geoSummary = [form.block, form.district, normalizedState].filter(Boolean).join(', ');
      const fullLocation = form.venue.trim()
        ? `${form.venue.trim()}, ${geoSummary}`
        : geoSummary;

      const payload = {
        ...form,
        state: normalizedState,
        bannerUrl: finalBannerUrl,
        photos: finalPhotos,
        location: fullLocation,
        type: getEventStatus(form.eventDate),
      };

      if (editingEvent) {
        // If cover banner changed, remove old banner from ImageKit
        if (editingEvent.bannerUrl && editingEvent.bannerUrl !== finalBannerUrl) {
          deleteFromImageKit(editingEvent.bannerUrl);
        }

        // If gallery photos were removed, delete them from ImageKit
        const oldPhotos = (editingEvent.photos || [])
          .map((p) => (typeof p === 'string' ? p : p?.url))
          .filter(Boolean);
        const currentPhotos = finalPhotos
          .map((p) => (typeof p === 'string' ? p : p?.url))
          .filter(Boolean);
        const removedPhotos = oldPhotos.filter((url) => !currentPhotos.includes(url));
        if (removedPhotos.length > 0) {
          deleteMultipleFromImageKit(removedPhotos);
        }

        await updateEvent(editingEvent.id, payload);
        showNotification('Event program updated successfully.');
      } else {
        await addEvent(payload);
        showNotification('New event program published successfully.');
      }
      setModalOpen(false);
    } catch (err) {
      alert(err.message || 'Failed to save event.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (window.confirm(`Delete event program "${title}"?`)) {
      const eventToDelete = events.find((e) => e.id === id);
      if (eventToDelete) {
        const toDelete = [];
        if (eventToDelete.bannerUrl) toDelete.push(eventToDelete.bannerUrl);
        if (Array.isArray(eventToDelete.photos)) {
          eventToDelete.photos.forEach((p) => {
            const url = typeof p === 'string' ? p : p?.url;
            if (url) toDelete.push(url);
          });
        }
        if (toDelete.length > 0) {
          deleteMultipleFromImageKit(toDelete);
        }
      }
      await deleteEvent(id);
      showNotification('Event program deleted.');
    }
  };

  const displayedEvents = events.filter((e) => {
    if (filterType === 'CURRENT') return e.isCurrent;
    if (filterType === 'UPCOMING') return e.isUpcoming;
    if (filterType === 'PAST') return e.isPast;
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#dce8ec]">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#123b5d]">Events & Health Camps Manager</h1>
          <p className="text-xs sm:text-sm text-[#607586] mt-0.5">
            Organize health checkup camps, training workshops, and public awareness campaigns.
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          icon={Plus}
          onClick={handleOpenAdd}
        >
          Create New Event
        </Button>
      </div>

      {/* Success Notification Alert */}
      {successBanner && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs sm:text-sm flex items-center justify-between shadow-xs animate-in slide-in-from-top-2">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span className="font-semibold">{successBanner}</span>
          </div>
          <button onClick={() => setSuccessBanner('')} className="text-emerald-700 hover:text-emerald-900 font-bold text-xs">
            ✕
          </button>
        </div>
      )}

      {/* Filter Tabs */}
      <div className="flex items-center gap-2 border-b border-[#dce8ec] pb-2 overflow-x-auto">
        <button
          onClick={() => setFilterType('ALL')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
            filterType === 'ALL'
              ? 'bg-[#123b5d] text-white'
              : 'text-[#607586] hover:bg-[#eef7f8]'
          }`}
        >
          All ({events.length})
        </button>
        <button
          onClick={() => setFilterType('CURRENT')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
            filterType === 'CURRENT'
              ? 'bg-amber-500 text-white shadow-xs'
              : 'text-[#607586] hover:bg-[#eef7f8]'
          }`}
        >
          Current / Today ({currentEvents.length})
        </button>
        <button
          onClick={() => setFilterType('UPCOMING')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
            filterType === 'UPCOMING'
              ? 'bg-[#159a87] text-white shadow-xs'
              : 'text-[#607586] hover:bg-[#eef7f8]'
          }`}
        >
          Upcoming ({upcomingEvents.length})
        </button>
        <button
          onClick={() => setFilterType('PAST')}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
            filterType === 'PAST'
              ? 'bg-slate-700 text-white shadow-xs'
              : 'text-[#607586] hover:bg-[#eef7f8]'
          }`}
        >
          Past / Completed ({pastEvents.length})
        </button>
      </div>

      {/* Events Grid */}
      {loading ? (
        <div className="p-16 text-center bg-white rounded-3xl border border-[#dce8ec]">
          <Loader size="lg" text="Loading health camps and workshops..." />
        </div>
      ) : displayedEvents.length === 0 ? (
        <div className="p-16 text-center bg-white rounded-3xl border border-[#dce8ec] text-[#607586]">
          <CalendarDays className="w-12 h-12 mx-auto mb-3 text-slate-300" />
          <h3 className="text-base font-bold text-[#123b5d]">No events found</h3>
          <p className="text-xs text-[#607586] mt-1 mb-4">Click "Add New Event" to publish a new health camp or workshop.</p>
          <Button variant="primary" size="sm" icon={Plus} onClick={handleOpenAdd}>
            Add New Event
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {displayedEvents.map((evt) => (
          <div
            key={evt.id}
            className="bg-white rounded-3xl border border-[#dce8ec] overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between"
          >
            <div>
              {/* Event Image */}
              <div className="relative h-44 w-full bg-slate-100 overflow-hidden">
                <img
                  src={evt.primaryImage}
                  alt={evt.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 right-3">
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold text-white shadow-xs flex items-center gap-1.5 ${
                      evt.isCurrent
                        ? 'bg-amber-500 shadow-md ring-2 ring-white/60'
                        : evt.isUpcoming
                        ? 'bg-[#159a87]'
                        : 'bg-slate-600'
                    }`}
                  >
                    {evt.isCurrent && <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />}
                    {evt.isCurrent ? 'Current Event' : evt.isUpcoming ? 'Upcoming Event' : 'Past Event'}
                  </span>
                </div>
              </div>

              {/* Content */}
              <div className="p-5 space-y-2.5">
                <div className="flex items-center gap-1.5 text-xs text-[#159a87] font-semibold">
                  <Clock className="w-3.5 h-3.5" />
                  <span>{evt.formattedDate}</span>
                </div>

                <h3 className="text-base font-bold text-[#123b5d] leading-snug line-clamp-2">
                  {evt.title}
                </h3>

                <p className="text-xs text-[#607586] line-clamp-2 leading-relaxed">
                  {evt.description}
                </p>

                <div className="flex items-center gap-3 pt-2 text-xs text-[#38566b] border-t border-[#dce8ec]/60">
                  <div className="flex items-center gap-1.5 min-w-0 flex-1">
                    <MapPin className="w-3.5 h-3.5 text-[#159a87] shrink-0" />
                    <span className="truncate">
                      {evt.venue
                        ? `${evt.venue} (${[evt.block, evt.district].filter(Boolean).join(', ')})`
                        : (evt.location || `${evt.district}, ${evt.state}`)}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {evt.photos && evt.photos.length > 0 && (
                      <span className="inline-flex items-center gap-1 text-[#159a87] font-bold text-[11px] bg-[#eef7f8] px-2 py-0.5 rounded-lg border border-[#159a87]/20" title={`${evt.photos.length} Photos`}>
                        <Camera className="w-3 h-3" />
                        <span>{evt.photos.length}</span>
                      </span>
                    )}
                    {evt.youtubeUrls && evt.youtubeUrls.length > 0 && (
                      <span className="inline-flex items-center gap-1 text-rose-600 font-bold text-[11px] bg-rose-50 px-2 py-0.5 rounded-lg border border-rose-200" title={`${evt.youtubeUrls.length} YouTube Videos`}>
                        <Video className="w-3 h-3" />
                        <span>{evt.youtubeUrls.length}</span>
                      </span>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="p-4 border-t border-[#dce8ec] bg-[#fbfdfd] flex items-center justify-between gap-2">
              <Button
                variant="outline"
                size="sm"
                icon={Edit2}
                onClick={() => handleOpenEdit(evt)}
                className="flex-1 justify-center"
              >
                Edit Event
              </Button>
              <button
                type="button"
                onClick={() => handleDelete(evt.id, evt.title)}
                className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                title="Delete event"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl sm:rounded-3xl max-w-2xl sm:max-w-3xl w-full p-4 sm:p-6 shadow-2xl border border-[#dce8ec] animate-in fade-in-50 zoom-in-95 max-h-[92vh] overflow-y-auto my-auto">
            <h3 className="text-lg font-black text-[#123b5d] mb-4">
              {editingEvent ? 'Edit Event Program' : 'Create New Event Program'}
            </h3>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-[#123b5d] mb-1">Event Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. বিনামূল্যে গ্রামীণ চক্ষু ও স্বাস্থ্য পরীক্ষা শিবির"
                  className="w-full p-2.5 rounded-xl border border-[#dce8ec] focus:ring-2 focus:ring-[#159a87]"
                />
              </div>

              {/* Event Date & Auto-Derived Status */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-end">
                <div>
                  <label className="block font-bold text-[#123b5d] mb-1">Event Date *</label>
                  <input
                    type="date"
                    required
                    value={form.eventDate}
                    onChange={(e) => setForm({ ...form, eventDate: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-[#dce8ec] focus:ring-2 focus:ring-[#159a87]"
                  />
                </div>
                <div>
                  <label className="block font-bold text-[#123b5d] mb-1">
                    Event Status <span className="text-[10px] font-normal text-[#607586]">(Auto-derived from date)</span>
                  </label>
                  <div
                    className={`p-2.5 rounded-xl border flex items-center gap-2 font-bold text-xs ${
                      getEventStatus(form.eventDate) === 'CURRENT'
                        ? 'bg-amber-50 border-amber-300 text-amber-800'
                        : getEventStatus(form.eventDate) === 'UPCOMING'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                        : 'bg-slate-100 border-slate-200 text-slate-600'
                    }`}
                  >
                    <span
                      className={`w-2 h-2 rounded-full ${
                        getEventStatus(form.eventDate) === 'CURRENT'
                          ? 'bg-amber-500 animate-ping'
                          : getEventStatus(form.eventDate) === 'UPCOMING'
                          ? 'bg-emerald-500 animate-pulse'
                          : 'bg-slate-400'
                      }`}
                    />
                    <span>
                      {getEventStatus(form.eventDate) === 'CURRENT'
                        ? 'Current Event (Happening Today)'
                        : getEventStatus(form.eventDate) === 'UPCOMING'
                        ? 'Upcoming Event'
                        : 'Past Event'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Location Section: Selectboxes for State, Dist, Block, and one Venue Input */}
              <div className="p-3.5 rounded-2xl bg-[#f8fbfb] border border-[#dce8ec] space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-bold text-[#123b5d]">
                  <MapPin className="w-3.5 h-3.5 text-[#159a87]" />
                  <span>Program Location & Venue</span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block font-bold text-[#123b5d] mb-1">State</label>
                    <select
                      value={form.state}
                      onChange={(e) => handleStateChange(e.target.value)}
                      className="w-full p-2.5 rounded-xl border border-[#dce8ec] bg-white focus:ring-2 focus:ring-[#159a87]"
                    >
                      <option value="">Select State</option>
                      {statesList.map((st) => (
                        <option key={st} value={st}>{st}</option>
                      ))}
                      {!statesList.includes(form.state) && form.state && (
                        <option value={form.state}>{form.state}</option>
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-[#123b5d] mb-1">District</label>
                    <select
                      value={form.district}
                      onChange={(e) => handleDistrictChange(e.target.value)}
                      disabled={!form.state}
                      className={`w-full p-2.5 rounded-xl border border-[#dce8ec] focus:ring-2 focus:ring-[#159a87] ${
                        !form.state ? 'bg-slate-50 text-slate-400 cursor-not-allowed' : 'bg-white'
                      }`}
                    >
                      <option value="">{form.state ? 'Select District' : 'Select State first'}</option>
                      {districtsList.map((d) => (
                        <option key={d} value={d}>{d}</option>
                      ))}
                      {!districtsList.includes(form.district) && form.district && (
                        <option value={form.district}>{form.district}</option>
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="block font-bold text-[#123b5d] mb-1">Block</label>
                    <select
                      value={form.block}
                      onChange={(e) => setForm({ ...form, block: e.target.value })}
                      disabled={!form.district}
                      className={`w-full p-2.5 rounded-xl border border-[#dce8ec] focus:ring-2 focus:ring-[#159a87] ${
                        !form.district ? 'bg-slate-50 text-slate-400 cursor-not-allowed' : 'bg-white'
                      }`}
                    >
                      <option value="">{form.district ? 'Select Block' : 'Select District first'}</option>
                      {blocksList.map((b) => (
                        <option key={b} value={b}>{b}</option>
                      ))}
                      {!blocksList.includes(form.block) && form.block && (
                        <option value={form.block}>{form.block}</option>
                      )}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block font-bold text-[#123b5d] mb-1">Venue / Event Place *</label>
                  <input
                    type="text"
                    required
                    value={form.venue}
                    onChange={(e) => setForm({ ...form, venue: e.target.value })}
                    placeholder="e.g. Memari Seva Kendra / Primary Health Center / Community Hall"
                    className="w-full p-2.5 rounded-xl border border-[#dce8ec] bg-white focus:ring-2 focus:ring-[#159a87]"
                  />
                </div>
              </div>

              {/* Event Cover Image */}
              <div className="p-3.5 rounded-2xl bg-[#f8fbfb] border border-[#dce8ec] space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-[#123b5d] text-xs">Event Cover Image (Banner)</span>
                  {form.bannerUrl && (
                    <span className="text-[10px] text-emerald-600 font-bold bg-emerald-50 px-2 py-0.5 rounded-md">
                      Cover set
                    </span>
                  )}
                </div>
                <ImageUploader
                  label="Upload Event Cover Banner"
                  value={form.bannerUrl}
                  onChange={(url) => setForm({ ...form, bannerUrl: url })}
                  preset="event"
                  folder="/events"
                  aspectRatio="video"
                />
              </div>

              {/* Event Photo Gallery Section */}
              <div className="p-3.5 rounded-2xl bg-[#f8fbfb] border border-[#dce8ec] space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-bold text-[#123b5d] text-xs">
                    <Camera className="w-4 h-4 text-[#159a87]" />
                    <span>Event Photo Gallery ({form.photos.length})</span>
                  </div>
                  <span className="text-[10px] text-[#607586]">Upload event and camp pictures</span>
                </div>

                {/* Upload Additional Photo(s) */}
                <ImageUploader
                  label="Upload Event Gallery Photos (Multi-Select Supported)"
                  value=""
                  multiple={true}
                  onFileUploaded={handleAddPhoto}
                  preset="event"
                  folder="/events/gallery"
                  aspectRatio="video"
                />

                {/* Photos List Grid */}
                {form.photos.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2.5 pt-2">
                    {form.photos.map((photo, idx) => {
                      const photoUrl = typeof photo === 'string' ? photo : photo.url;
                      return (
                        <div
                          key={idx}
                          className="relative aspect-4/3 rounded-xl overflow-hidden border border-[#dce8ec] bg-slate-100 group shadow-2xs"
                        >
                          <img
                            src={photoUrl}
                            alt=""
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-200"
                          />
                          <button
                            type="button"
                            onClick={() => handleRemovePhoto(idx)}
                            className="absolute top-1.5 right-1.5 p-1 rounded-md bg-black/60 hover:bg-rose-600 text-white transition-colors cursor-pointer shadow-xs"
                            title="Remove photo"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* YouTube Video Links Section */}
              <div className="p-3.5 rounded-2xl bg-[#f8fbfb] border border-[#dce8ec] space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 font-bold text-[#123b5d] text-xs">
                    <Video className="w-4 h-4 text-rose-600" />
                    <span>YouTube Video Highlights ({form.youtubeUrls.length})</span>
                  </div>
                  <span className="text-[10px] text-[#607586]">Embeds player on event page</span>
                </div>

                {/* Add Video Input Row */}
                <div className="space-y-1.5">
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <input
                        type="text"
                        value={newYoutubeUrl}
                        onChange={(e) => {
                          setNewYoutubeUrl(e.target.value);
                          if (youtubeError) setYoutubeError('');
                        }}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault();
                            handleAddYoutubeUrl();
                          }
                        }}
                        placeholder="Paste YouTube video link (e.g. https://www.youtube.com/watch?v=... or https://youtu.be/...)"
                        className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-[#dce8ec] bg-white focus:ring-2 focus:ring-rose-500"
                      />
                      <Play className="w-3.5 h-3.5 text-rose-600 absolute left-2.5 top-1/2 -translate-y-1/2" />
                    </div>
                    <Button
                      type="button"
                      variant="primary"
                      size="sm"
                      icon={Plus}
                      onClick={handleAddYoutubeUrl}
                      className="bg-rose-600 hover:bg-rose-700 text-white shrink-0"
                    >
                      Add Video
                    </Button>
                  </div>

                  {youtubeError && (
                    <p className="text-[11px] text-rose-600 flex items-center gap-1 font-semibold">
                      <AlertCircle className="w-3 h-3" />
                      <span>{youtubeError}</span>
                    </p>
                  )}
                </div>

                {/* Added YouTube Videos List */}
                {form.youtubeUrls.length > 0 && (
                  <div className="space-y-2 pt-1">
                    {form.youtubeUrls.map((videoUrl, idx) => {
                      const videoId = extractYouTubeId(videoUrl);
                      const thumbUrl = getYouTubeThumbnailUrl(videoUrl, 'mqdefault');
                      const isPreviewing = activeVideoPreview === idx;

                      return (
                        <div
                          key={idx}
                          className="p-2.5 rounded-xl border border-[#dce8ec] bg-white space-y-2 shadow-2xs"
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-2.5 min-w-0">
                              <div className="relative w-16 h-10 rounded-lg overflow-hidden bg-black shrink-0 border border-slate-200">
                                {thumbUrl ? (
                                  <img
                                    src={thumbUrl}
                                    alt="Video thumbnail"
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <div className="w-full h-full flex items-center justify-center text-white">
                                    <Video className="w-4 h-4 text-rose-500" />
                                  </div>
                                )}
                                <span className="absolute inset-0 flex items-center justify-center bg-black/20">
                                  <Play className="w-3.5 h-3.5 text-white fill-white" />
                                </span>
                              </div>

                              <div className="min-w-0 flex-1">
                                <p className="text-xs font-bold text-[#123b5d] truncate">
                                  YouTube Video #{idx + 1}
                                </p>
                                <a
                                  href={getYouTubeWatchUrl(videoUrl)}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="text-[10px] text-[#159a87] hover:underline flex items-center gap-1 truncate"
                                >
                                  <span>ID: {videoId}</span>
                                  <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                                </a>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => setActiveVideoPreview(isPreviewing ? null : idx)}
                                className={`px-2 py-1 rounded-lg text-[10px] font-bold cursor-pointer transition-colors ${
                                  isPreviewing
                                    ? 'bg-rose-100 text-rose-700'
                                    : 'bg-slate-100 text-[#38566b] hover:bg-slate-200'
                                }`}
                              >
                                {isPreviewing ? 'Close Player' : 'Test Player'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemoveYoutubeUrl(idx)}
                                className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                                title="Remove video"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {/* Live Embed Player Preview */}
                          {isPreviewing && (
                            <div className="aspect-video w-full rounded-xl overflow-hidden bg-black mt-2 shadow-xs border border-slate-300">
                              <iframe
                                src={getYouTubeEmbedUrl(videoUrl)}
                                title={`Preview Video ${idx + 1}`}
                                className="w-full h-full"
                                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                                allowFullScreen
                              />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div>
                <label className="block font-bold text-[#123b5d] mb-1">Description & Program Objectives</label>
                <textarea
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Details about doctors participating, free medicine supply, etc."
                  className="w-full p-2.5 rounded-xl border border-[#dce8ec] focus:ring-2 focus:ring-[#159a87]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-[#dce8ec]">
                <Button variant="outline" size="sm" type="button" onClick={() => setModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" loading={isSaving} disabled={isSaving}>
                  {editingEvent ? 'Update Event' : 'Save Event'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
