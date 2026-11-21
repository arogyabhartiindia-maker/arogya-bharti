import { useState } from 'react';
import {
  Image as ImageIcon,
  Plus,
  Trash2,
  Edit2,
  CheckCircle2,
  Eye,
  Layers,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';
import { useBanners } from '../../hooks/useBanners';
import { uploadIfLocal, deleteFromImageKit } from '../../services/imagekit';
import { Button } from '../../components/Button';
import { Loader } from '../../components/Loader';
import { ImageUploader } from '../../components/ImageUploader';

export function BannerManager() {
  const { banners, activeBanners, loading, addBanner, updateBanner, deleteBanner } = useBanners();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingBanner, setEditingBanner] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [successBanner, setSuccessBanner] = useState('');
  const [form, setForm] = useState({
    title: '',
    badge: '',
    image: '',
    order: 1,
    isActive: true,
  });

  const showNotification = (msg) => {
    setSuccessBanner(msg);
    setTimeout(() => setSuccessBanner(''), 4000);
  };

  const handleOpenAdd = () => {
    setEditingBanner(null);
    setForm({
      title: '',
      badge: 'আরোগ্য ভারতী',
      image: '',
      order: banners.length + 1,
      isActive: true,
    });
    setModalOpen(true);
  };

  const handleOpenEdit = (banner) => {
    setEditingBanner(banner);
    setForm({
      title: banner.title || '',
      badge: banner.badge || '',
      image: banner.image || '',
      order: banner.order || 1,
      isActive: banner.isActive !== false,
    });
    setModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      alert('Slide title is required.');
      return;
    }
    if (!form.image.trim()) {
      alert('Please upload a banner image.');
      return;
    }

    setIsSaving(true);
    try {
      let finalImageUrl = form.image;
      if (finalImageUrl.startsWith('data:image/')) {
        finalImageUrl = await uploadIfLocal(finalImageUrl, {
          folder: '/banners',
          fileName: `banner_${Date.now()}.jpg`,
        });
      }

      const payload = {
        ...form,
        image: finalImageUrl,
      };

      if (editingBanner) {
        // If the banner image changed, remove the old one from ImageKit
        if (editingBanner.image && editingBanner.image !== finalImageUrl) {
          deleteFromImageKit(editingBanner.image);
        }
        await updateBanner(editingBanner.id, payload);
        showNotification('Hero slider banner updated successfully.');
      } else {
        await addBanner(payload);
        showNotification('New hero slider banner added successfully.');
      }
      setModalOpen(false);
    } catch (err) {
      alert(err.message || 'Failed to save banner.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (window.confirm(`Delete banner slide "${title}"?`)) {
      const bannerToDelete = banners.find((b) => b.id === id);
      if (bannerToDelete?.image) {
        deleteFromImageKit(bannerToDelete.image);
      }
      await deleteBanner(id);
      showNotification('Banner slide deleted.');
    }
  };

  const handleToggleActive = async (banner) => {
    await updateBanner(banner.id, { isActive: !banner.isActive });
    showNotification(`Banner ${!banner.isActive ? 'activated' : 'deactivated'}.`);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#dce8ec]">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-[#123b5d]">Hero Slider Banner Manager</h1>
          <p className="text-xs sm:text-sm text-[#607586] mt-0.5">
            Customize the prominent homepage banners, background photos, headings, and click-through buttons.
          </p>
        </div>

        <Button
          variant="primary"
          size="sm"
          icon={Plus}
          onClick={handleOpenAdd}
        >
          Add New Slide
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

      {/* Overview Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-2xl bg-white border border-[#dce8ec] shadow-xs">
          <span className="text-[11px] font-bold text-[#607586] uppercase tracking-wider block">Total Banners</span>
          <span className="text-2xl font-black text-[#123b5d] mt-1 block">{banners.length}</span>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-[#dce8ec] shadow-xs">
          <span className="text-[11px] font-bold text-[#607586] uppercase tracking-wider block">Active in Slider</span>
          <span className="text-2xl font-black text-[#159a87] mt-1 block">{activeBanners.length}</span>
        </div>
      </div>

      {/* Banners Grid */}
      {loading ? (
        <div className="p-16 text-center bg-white rounded-3xl border border-[#dce8ec]">
          <Loader size="lg" text="Loading homepage banners..." />
        </div>
      ) : banners.length === 0 ? (
        <div className="p-16 text-center bg-white rounded-3xl border border-[#dce8ec] text-[#607586]">
          <ImageIcon className="w-12 h-12 mx-auto mb-3 text-slate-300" />
          <h3 className="text-base font-bold text-[#123b5d]">No banner slides found</h3>
          <p className="text-xs text-[#607586] mt-1 mb-4">Click "Add New Slide" to upload and publish custom homepage banners.</p>
          <Button variant="primary" size="sm" icon={Plus} onClick={handleOpenAdd}>
            Add New Slide
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {banners.map((b, idx) => (
          <div
            key={b.id || idx}
            className={`bg-white rounded-3xl border overflow-hidden shadow-xs hover:shadow-md transition-shadow flex flex-col justify-between ${
              b.isActive !== false ? 'border-[#dce8ec]' : 'border-slate-200 opacity-60'
            }`}
          >
            <div>
              {/* Preview Image Thumbnail with Overlay */}
              <div className="relative h-44 sm:h-52 w-full bg-slate-900 overflow-hidden">
                <img
                  src={b.image}
                  alt={b.title}
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />

                {/* Badge & Order */}
                <div className="absolute top-3 left-3 flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-full bg-[#159a87] text-white text-[10px] font-bold shadow-md">
                    Order #{b.order || idx + 1}
                  </span>
                  {b.badge && (
                    <span className="px-2.5 py-1 rounded-full bg-white/20 backdrop-blur-md text-white text-[10px] font-bold border border-white/30">
                      {b.badge}
                    </span>
                  )}
                </div>

                <div className="absolute top-3 right-3">
                  <span
                    className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      b.isActive !== false
                        ? 'bg-emerald-500 text-white'
                        : 'bg-slate-700 text-slate-300'
                    }`}
                  >
                    {b.isActive !== false ? 'Live on Site' : 'Hidden'}
                  </span>
                </div>

                {/* Title */}
                <div className="absolute bottom-3 left-3 right-3 text-white">
                  <h3 className="text-sm sm:text-base font-black leading-snug line-clamp-2">{b.title}</h3>
                </div>
              </div>
            </div>

            {/* Actions Toolbar */}
            <div className="p-4 border-t border-[#dce8ec] bg-[#fbfdfd] flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => handleToggleActive(b)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer ${
                  b.isActive !== false
                    ? 'bg-slate-100 text-[#607586] hover:bg-slate-200'
                    : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                }`}
              >
                {b.isActive !== false ? 'Deactivate' : 'Activate'}
              </button>

              <div className="flex items-center gap-1.5">
                <Button
                  variant="outline"
                  size="sm"
                  icon={Edit2}
                  onClick={() => handleOpenEdit(b)}
                >
                  Edit
                </Button>
                <button
                  type="button"
                  onClick={() => handleDelete(b.id, b.title)}
                  className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors cursor-pointer"
                  title="Delete slide"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
      )}

      {/* Add / Edit Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl sm:rounded-3xl max-w-xl w-full p-4 sm:p-6 shadow-2xl border border-[#dce8ec] animate-in fade-in-50 zoom-in-95 max-h-[92vh] overflow-y-auto my-auto">
            <h3 className="text-lg font-black text-[#123b5d] mb-4">
              {editingBanner ? 'Edit Hero Banner' : 'Create New Hero Banner'}
            </h3>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-[#123b5d] mb-1">Slide Title *</label>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="e.g. ৮+ রাজ্যে আরোগ্য ভারতী স্বাস্থ্য পরিষেবকের বিস্তৃত নেটওয়ার্ক"
                  className="w-full p-2.5 rounded-xl border border-[#dce8ec] focus:ring-2 focus:ring-[#159a87]"
                />
              </div>

              <div>
                <label className="block font-bold text-[#123b5d] mb-1">
                  Badge Tag <span className="font-normal text-[#607586]">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={form.badge}
                  onChange={(e) => setForm({ ...form, badge: e.target.value })}
                  placeholder="e.g. আরোগ্য ভারতী / স্বাস্থ্য সচেতনতা"
                  className="w-full p-2.5 rounded-xl border border-[#dce8ec] focus:ring-2 focus:ring-[#159a87]"
                />
              </div>

              <ImageUploader
                label="Banner Slide Image"
                value={form.image}
                onChange={(url) => setForm({ ...form, image: url })}
                preset="banner"
                folder="/banners"
                aspectRatio="banner"
                required
              />

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="isActiveToggle"
                  checked={form.isActive}
                  onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  className="rounded text-[#159a87] w-4 h-4 cursor-pointer"
                />
                <label htmlFor="isActiveToggle" className="font-bold text-[#123b5d] cursor-pointer">
                  Publish slide immediately (Active on Homepage)
                </label>
              </div>

              <div className="flex items-center justify-end gap-2 pt-4 border-t border-[#dce8ec]">
                <Button variant="outline" size="sm" type="button" onClick={() => setModalOpen(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" type="submit" loading={isSaving} disabled={isSaving}>
                  {editingBanner ? 'Update Slide' : 'Save Banner'}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
