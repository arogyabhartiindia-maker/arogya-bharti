import { useState, useEffect, useMemo } from 'react';
import {
  X,
  Save,
  Upload,
  User,
  Phone,
  Mail,
  Award,
  Calendar,
  Droplet,
  CreditCard,
  Home,
  Building2,
  AlertCircle,
} from 'lucide-react';
import { Button } from '../../components/Button';
import { useAuth } from '../../hooks/useAuth';
import { useDoctors } from '../../hooks/useDoctors';
import { useGeoData } from '../../hooks/useGeoData';
import { normalizeStateName } from '../../data/geoData';
import { BLOOD_GROUPS, QUALIFICATIONS_LIST } from '../../data/doctorConstants';
import { compressImage } from '../../utils/imageCompressor';

function normalizeDobForInput(rawDob) {
  const val = String(rawDob || '').trim();
  if (!val) return { value: '', unparsed: '' };
  if (/^\d{4}-\d{2}-\d{2}$/.test(val)) return { value: val, unparsed: '' };

  const dmyMatch = val.match(/^(\d{2})[-/](\d{2})[-/](\d{4})$/);
  if (dmyMatch) {
    return { value: `${dmyMatch[3]}-${dmyMatch[2]}-${dmyMatch[1]}`, unparsed: '' };
  }
  return { value: '', unparsed: val };
}

function normalizeAddr(addr = {}) {
  return {
    at: String(addr?.at || '').trim(),
    po: String(addr?.po || '').trim(),
    ps: String(addr?.ps || '').trim(),
    pin: String(addr?.pin || '').replace(/\D/g, '').slice(0, 6),
    anchalOrMunicipality: String(addr?.anchalOrMunicipality || '').trim(),
    state: normalizeStateName(addr?.state || ''),
    dist: String(addr?.dist || '').trim(),
    block: String(addr?.block || '').trim(),
  };
}

function ensureOption(options, currentValue) {
  const base = Array.isArray(options) ? options : [];
  if (currentValue && !base.includes(currentValue)) {
    return [...base, currentValue];
  }
  return base;
}

function DoctorEditModalContent({ doctor, onClose, onSaved }) {
  const { currentUser } = useAuth();
  const { updateDoctorProfile } = useDoctors();
  const { statesList, getDistrictsForState, getBlocksForDistrict } = useGeoData();

  const initialDob = normalizeDobForInput(doctor.dob);
  const [form, setForm] = useState(() => ({
    fullName: doctor.fullName || '',
    fatherName: doctor.fatherName || '',
    phone: doctor.phone || '',
    gender: doctor.gender || 'Male',
    dob: initialDob.value,
    aadharNumber: String(doctor.aadharNumber || '').replace(/\D/g, '').slice(0, 12),
    bloodGroup: doctor.bloodGroup || '',
    avatarUrl: doctor.avatarUrl || '',
    lastQualification: doctor.lastQualification || '',
    experienceYears: String(doctor.experienceYears ?? ''),
    permanentAddress: normalizeAddr(doctor.permanentAddress),
    chamberAddress: normalizeAddr(doctor.chamberAddress),
    sameAsPermanent: false,
    paymentUtrNo: doctor.paymentDetails?.utrNo || '',
  }));

  const [photoPreview, setPhotoPreview] = useState(doctor.avatarUrl || doctor.photo || '');
  const [pendingPhotoFile, setPendingPhotoFile] = useState(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && !saving) onClose();
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose, saving]);

  const permStateOptions = useMemo(
    () => ensureOption(statesList, form.permanentAddress.state),
    [statesList, form.permanentAddress.state]
  );
  const permDistOptions = useMemo(
    () =>
      ensureOption(
        form.permanentAddress.state ? getDistrictsForState(form.permanentAddress.state) : [],
        form.permanentAddress.dist
      ),
    [getDistrictsForState, form.permanentAddress.state, form.permanentAddress.dist]
  );
  const permBlockOptions = useMemo(
    () =>
      ensureOption(
        form.permanentAddress.state && form.permanentAddress.dist
          ? getBlocksForDistrict(form.permanentAddress.state, form.permanentAddress.dist)
          : [],
        form.permanentAddress.block
      ),
    [
      getBlocksForDistrict,
      form.permanentAddress.state,
      form.permanentAddress.dist,
      form.permanentAddress.block,
    ]
  );

  const chamberStateOptions = useMemo(
    () => ensureOption(statesList, form.chamberAddress.state),
    [statesList, form.chamberAddress.state]
  );
  const chamberDistOptions = useMemo(
    () =>
      ensureOption(
        form.chamberAddress.state ? getDistrictsForState(form.chamberAddress.state) : [],
        form.chamberAddress.dist
      ),
    [getDistrictsForState, form.chamberAddress.state, form.chamberAddress.dist]
  );
  const chamberBlockOptions = useMemo(
    () =>
      ensureOption(
        form.chamberAddress.state && form.chamberAddress.dist
          ? getBlocksForDistrict(form.chamberAddress.state, form.chamberAddress.dist)
          : [],
        form.chamberAddress.block
      ),
    [
      getBlocksForDistrict,
      form.chamberAddress.state,
      form.chamberAddress.dist,
      form.chamberAddress.block,
    ]
  );

  const genderOptions = useMemo(
    () => ensureOption(['Male', 'Female', 'Other'], form.gender),
    [form.gender]
  );

  const bloodGroupOptions = useMemo(
    () => ensureOption(BLOOD_GROUPS, form.bloodGroup),
    [form.bloodGroup]
  );

  const updatePermField = (field, value) => {
    setForm((prev) => {
      const updatedPerm = { ...prev.permanentAddress, [field]: value };
      return {
        ...prev,
        permanentAddress: updatedPerm,
        chamberAddress: prev.sameAsPermanent ? { ...updatedPerm } : prev.chamberAddress,
      };
    });
  };

  const handlePermStateChange = (newState) => {
    setForm((prev) => {
      const updatedPerm = { ...prev.permanentAddress, state: newState, dist: '', block: '' };
      return {
        ...prev,
        permanentAddress: updatedPerm,
        chamberAddress: prev.sameAsPermanent ? { ...updatedPerm } : prev.chamberAddress,
      };
    });
  };

  const handlePermDistChange = (newDist) => {
    setForm((prev) => {
      const updatedPerm = { ...prev.permanentAddress, dist: newDist, block: '' };
      return {
        ...prev,
        permanentAddress: updatedPerm,
        chamberAddress: prev.sameAsPermanent ? { ...updatedPerm } : prev.chamberAddress,
      };
    });
  };

  const handleSameAsPermanentToggle = (checked) => {
    setForm((prev) => ({
      ...prev,
      sameAsPermanent: checked,
      chamberAddress: checked ? { ...prev.permanentAddress } : prev.chamberAddress,
    }));
  };

  const handleChamberStateChange = (newState) => {
    setForm((prev) => ({
      ...prev,
      chamberAddress: { ...prev.chamberAddress, state: newState, dist: '', block: '' },
    }));
  };

  const handleChamberDistChange = (newDist) => {
    setForm((prev) => ({
      ...prev,
      chamberAddress: { ...prev.chamberAddress, dist: newDist, block: '' },
    }));
  };

  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingPhoto(true);
    setErrorMessage('');
    try {
      const compressed = await compressImage(file, { preset: 'doctor' });
      setPhotoPreview(compressed.dataUrl);
      setPendingPhotoFile(compressed.file);
      setForm((prev) => ({ ...prev, avatarUrl: compressed.dataUrl }));
    } catch (err) {
      setErrorMessage(err.message || 'Failed to process photo.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving || uploadingPhoto) return;

    setErrorMessage('');
    setSaving(true);
    try {
      const adminEmail = currentUser?.email || 'arogyabhartiindia@gmail.com';
      const resolvedDob = form.dob || initialDob.unparsed || '';

      const result = await updateDoctorProfile(
        doctor.id,
        {
          fullName: form.fullName,
          fatherName: form.fatherName,
          phone: form.phone,
          gender: form.gender,
          dob: resolvedDob,
          aadharNumber: form.aadharNumber,
          bloodGroup: form.bloodGroup,
          lastQualification: form.lastQualification,
          experienceYears: form.experienceYears,
          avatarUrl: form.avatarUrl,
          permanentAddress: form.permanentAddress,
          chamberAddress: form.chamberAddress,
          paymentUtrNo: form.paymentUtrNo,
        },
        {
          existingDoctor: doctor,
          adminEmail,
          pendingPhotoFile,
        }
      );

      if (typeof onSaved === 'function') {
        onSaved(result.doctor, result.syncedCommitteesCount);
      }
      onClose();
    } catch (err) {
      setErrorMessage(err.message || 'Failed to update doctor profile.');
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'w-full px-3 py-2 text-xs sm:text-sm bg-white border border-[#dce8ec] rounded-xl text-[#123b5d] focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87] disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed';

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-2.5 sm:p-4 bg-slate-900/65 backdrop-blur-xs overflow-y-auto"
      onClick={() => {
        if (!saving) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Edit Doctor Profile"
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-2xl sm:rounded-3xl max-w-4xl w-full max-h-[92vh] sm:max-h-[90vh] flex flex-col shadow-2xl border border-[#dce8ec] overflow-hidden animate-in fade-in-50 zoom-in-95"
      >
        {/* Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-[#123b5d] to-[#159a87] text-white flex items-center justify-between shrink-0">
          <div className="min-w-0">
            <h3 className="text-base sm:text-lg font-black leading-tight truncate">
              Edit Doctor Profile
            </h3>
            {doctor.membershipId && (
              <p className="text-xs text-[#d9f0eb] mt-0.5 font-mono font-bold">
                {doctor.membershipId}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer disabled:opacity-50"
            aria-label="Close edit modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="p-4 sm:p-6 overflow-y-auto space-y-6 text-[#123b5d]">
          {errorMessage && (
            <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Read-only Account & Status Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-2xl bg-[#f8fbfa] border border-[#dce8ec] text-xs">
            <div className="flex items-start gap-2 min-w-0">
              <Mail className="w-4 h-4 text-[#607586] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <span className="block text-[10px] font-bold uppercase text-[#607586]">
                  Email
                </span>
                <span className="font-semibold break-all text-[#123b5d]">
                  {doctor.email || 'Not filled'}
                </span>
              </div>
            </div>
            <div className="flex items-start gap-2 min-w-0">
              <CreditCard className="w-4 h-4 text-[#607586] shrink-0 mt-0.5" />
              <div>
                <span className="block text-[10px] font-bold uppercase text-[#607586]">
                  Status &amp; Membership ID
                </span>
                <span className="font-semibold text-[#123b5d]">
                  {doctor.verificationStatus || 'PENDING'} •{' '}
                  <span className="font-mono text-[#159a87]">{doctor.membershipId || 'N/A'}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Section 1: Photo & Personal Info */}
          <div className="space-y-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-[#159a87] pb-1.5 border-b border-[#dce8ec] flex items-center gap-1.5">
              <User className="w-3.5 h-3.5" />
              <span>Personal Information</span>
            </h4>

            {/* Photo Upload */}
            <div className="flex flex-col sm:flex-row items-center gap-4 p-3.5 rounded-2xl bg-[#fbfdfd] border border-[#dce8ec]">
              <div className="relative w-20 h-20 rounded-2xl overflow-hidden bg-slate-100 border border-[#dce8ec] shrink-0">
                <img
                  src={photoPreview || doctor.photo}
                  alt={form.fullName || 'Doctor'}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(
                      form.fullName || 'Doctor'
                    )}&background=159a87&color=ffffff&size=256`;
                  }}
                />
                {uploadingPhoto && (
                  <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-white text-[10px] font-bold">
                    Processing...
                  </div>
                )}
              </div>
              <div className="flex-1 text-center sm:text-left space-y-1.5">
                <p className="text-xs font-bold text-[#123b5d]">Profile Photo</p>
                <label className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white border border-[#dce8ec] text-[#123b5d] hover:bg-[#eef7f8] hover:border-[#159a87] text-xs font-bold cursor-pointer transition-colors">
                  <Upload className="w-3.5 h-3.5 text-[#159a87]" />
                  <span>{uploadingPhoto ? 'Processing...' : 'Change Photo'}</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    className="hidden"
                    disabled={uploadingPhoto || saving}
                  />
                </label>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-[#123b5d] mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  required
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="Amit Kumar Roy"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#123b5d] mb-1">
                  Father&apos;s Name
                </label>
                <input
                  type="text"
                  value={form.fatherName}
                  onChange={(e) => setForm({ ...form, fatherName: e.target.value })}
                  placeholder="Enter father's name"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#123b5d] mb-1">
                  <span className="inline-flex items-center gap-1">
                    <Phone className="w-3 h-3 text-[#159a87]" />
                    Phone Number *
                  </span>
                </label>
                <input
                  type="tel"
                  required
                  maxLength="15"
                  value={form.phone}
                  onChange={(e) =>
                    setForm({ ...form, phone: e.target.value.replace(/[^0-9]/g, '') })
                  }
                  placeholder="9876543210"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#123b5d] mb-1">Gender</label>
                <select
                  value={form.gender}
                  onChange={(e) => setForm({ ...form, gender: e.target.value })}
                  className={`${inputClass} cursor-pointer`}
                >
                  {genderOptions.map((g) => (
                    <option key={g} value={g}>
                      {g}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#123b5d] mb-1">
                  <span className="inline-flex items-center gap-1">
                    <Droplet className="w-3 h-3 text-rose-500" />
                    Blood Group
                  </span>
                </label>
                <select
                  value={form.bloodGroup}
                  onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
                  className={`${inputClass} cursor-pointer`}
                >
                  <option value="">-- Not specified --</option>
                  {bloodGroupOptions.map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#123b5d] mb-1">
                  <span className="inline-flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-[#159a87]" />
                    Date of Birth
                  </span>
                </label>
                <input
                  type="date"
                  value={form.dob}
                  onChange={(e) => setForm({ ...form, dob: e.target.value })}
                  className={inputClass}
                />
                {initialDob.unparsed && !form.dob && (
                  <p className="text-[10px] text-amber-700 mt-1">
                    Current: <strong>{initialDob.unparsed}</strong>
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-[#123b5d] mb-1">
                  Aadhaar Number
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength="12"
                  value={form.aadharNumber}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      aadharNumber: e.target.value.replace(/[^0-9]/g, '').slice(0, 12),
                    })
                  }
                  placeholder="12-digit Aadhaar Number"
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          {/* Section 2: Qualification, Experience & Payment UTR */}
          <div className="space-y-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-[#159a87] pb-1.5 border-b border-[#dce8ec] flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5" />
              <span>Qualification, Experience &amp; Payment UTR</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-[#123b5d] mb-1">
                  Last Qualification
                </label>
                <input
                  type="text"
                  list="edit-qualifications-list"
                  value={form.lastQualification}
                  onChange={(e) => setForm({ ...form, lastQualification: e.target.value })}
                  placeholder="e.g. MBBS, BAMS, RMP"
                  className={inputClass}
                />
                <datalist id="edit-qualifications-list">
                  {QUALIFICATIONS_LIST.map((q) => (
                    <option key={q} value={q} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#123b5d] mb-1">Experience</label>
                <input
                  type="text"
                  value={form.experienceYears}
                  onChange={(e) => setForm({ ...form, experienceYears: e.target.value })}
                  placeholder="e.g. 5 Years"
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#123b5d] mb-1">
                  <span className="inline-flex items-center gap-1">
                    <CreditCard className="w-3 h-3 text-amber-600" />
                    Payment UTR / Ref No
                  </span>
                </label>
                <input
                  type="text"
                  maxLength="25"
                  value={form.paymentUtrNo}
                  onChange={(e) =>
                    setForm({ ...form, paymentUtrNo: e.target.value.trim().toUpperCase() })
                  }
                  placeholder="e.g. 4210XXXXXXXX"
                  className={`${inputClass} font-mono font-bold`}
                />
              </div>
            </div>
          </div>

          {/* Section 3: Permanent Address */}
          <div className="space-y-4">
            <h4 className="text-xs font-black uppercase tracking-wider text-[#123b5d] pb-1.5 border-b border-[#dce8ec] flex items-center gap-1.5">
              <Home className="w-3.5 h-3.5 text-[#159a87]" />
              <span>Permanent Address</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#123b5d] mb-1">State *</label>
                <select
                  required
                  value={form.permanentAddress.state}
                  onChange={(e) => handlePermStateChange(e.target.value)}
                  className={`${inputClass} cursor-pointer`}
                >
                  <option value="">-- Select State --</option>
                  {permStateOptions.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#123b5d] mb-1">District *</label>
                <select
                  required
                  disabled={!form.permanentAddress.state}
                  value={form.permanentAddress.dist}
                  onChange={(e) => handlePermDistChange(e.target.value)}
                  className={`${inputClass} cursor-pointer`}
                >
                  <option value="">-- Select District --</option>
                  {permDistOptions.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#123b5d] mb-1">Block</label>
                <select
                  disabled={!form.permanentAddress.dist}
                  value={form.permanentAddress.block}
                  onChange={(e) => updatePermField('block', e.target.value)}
                  className={`${inputClass} cursor-pointer`}
                >
                  <option value="">-- Select Block --</option>
                  {permBlockOptions.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#123b5d] mb-1">PIN Code</label>
                <input
                  type="text"
                  maxLength="6"
                  value={form.permanentAddress.pin}
                  onChange={(e) => updatePermField('pin', e.target.value.replace(/[^0-9]/g, ''))}
                  placeholder="713146"
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[#123b5d] mb-1">
                  At (Village / Street)
                </label>
                <input
                  type="text"
                  value={form.permanentAddress.at}
                  onChange={(e) => updatePermField('at', e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#123b5d] mb-1">P.O.</label>
                <input
                  type="text"
                  value={form.permanentAddress.po}
                  onChange={(e) => updatePermField('po', e.target.value)}
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#123b5d] mb-1">P.S.</label>
                <input
                  type="text"
                  value={form.permanentAddress.ps}
                  onChange={(e) => updatePermField('ps', e.target.value)}
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[#123b5d] mb-1">
                  Anchal / Municipality
                </label>
                <input
                  type="text"
                  value={form.permanentAddress.anchalOrMunicipality}
                  onChange={(e) => updatePermField('anchalOrMunicipality', e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
          </div>

          {/* Section 4: Chamber Address */}
          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-1.5 border-b border-[#dce8ec]">
              <h4 className="text-xs font-black uppercase tracking-wider text-[#159a87] flex items-center gap-1.5">
                <Building2 className="w-3.5 h-3.5" />
                <span>Chamber / Clinic Address</span>
              </h4>

              <label className="inline-flex items-center gap-2 text-xs font-bold text-[#159a87] cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.sameAsPermanent}
                  onChange={(e) => handleSameAsPermanentToggle(e.target.checked)}
                  className="w-3.5 h-3.5 accent-[#159a87] cursor-pointer"
                />
                <span>Same as Permanent Address</span>
              </label>
            </div>

            <div
              className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 ${
                form.sameAsPermanent ? 'opacity-70 pointer-events-none' : ''
              }`}
            >
              <div>
                <label className="block text-xs font-bold text-[#123b5d] mb-1">State *</label>
                <select
                  required
                  disabled={form.sameAsPermanent}
                  value={form.chamberAddress.state}
                  onChange={(e) => handleChamberStateChange(e.target.value)}
                  className={`${inputClass} cursor-pointer`}
                >
                  <option value="">-- Select State --</option>
                  {chamberStateOptions.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#123b5d] mb-1">District *</label>
                <select
                  required
                  disabled={form.sameAsPermanent || !form.chamberAddress.state}
                  value={form.chamberAddress.dist}
                  onChange={(e) => handleChamberDistChange(e.target.value)}
                  className={`${inputClass} cursor-pointer`}
                >
                  <option value="">-- Select District --</option>
                  {chamberDistOptions.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#123b5d] mb-1">Block</label>
                <select
                  disabled={form.sameAsPermanent || !form.chamberAddress.dist}
                  value={form.chamberAddress.block}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      chamberAddress: { ...prev.chamberAddress, block: e.target.value },
                    }))
                  }
                  className={`${inputClass} cursor-pointer`}
                >
                  <option value="">-- Select Block --</option>
                  {chamberBlockOptions.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#123b5d] mb-1">PIN Code</label>
                <input
                  type="text"
                  maxLength="6"
                  disabled={form.sameAsPermanent}
                  value={form.chamberAddress.pin}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      chamberAddress: {
                        ...prev.chamberAddress,
                        pin: e.target.value.replace(/[^0-9]/g, ''),
                      },
                    }))
                  }
                  placeholder="713146"
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[#123b5d] mb-1">
                  At (Chamber / Clinic Venue)
                </label>
                <input
                  type="text"
                  disabled={form.sameAsPermanent}
                  value={form.chamberAddress.at}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      chamberAddress: { ...prev.chamberAddress, at: e.target.value },
                    }))
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#123b5d] mb-1">P.O.</label>
                <input
                  type="text"
                  disabled={form.sameAsPermanent}
                  value={form.chamberAddress.po}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      chamberAddress: { ...prev.chamberAddress, po: e.target.value },
                    }))
                  }
                  className={inputClass}
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#123b5d] mb-1">P.S.</label>
                <input
                  type="text"
                  disabled={form.sameAsPermanent}
                  value={form.chamberAddress.ps}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      chamberAddress: { ...prev.chamberAddress, ps: e.target.value },
                    }))
                  }
                  className={inputClass}
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[#123b5d] mb-1">
                  Anchal / Municipality
                </label>
                <input
                  type="text"
                  disabled={form.sameAsPermanent}
                  value={form.chamberAddress.anchalOrMunicipality}
                  onChange={(e) =>
                    setForm((prev) => ({
                      ...prev,
                      chamberAddress: {
                        ...prev.chamberAddress,
                        anchalOrMunicipality: e.target.value,
                      },
                    }))
                  }
                  className={inputClass}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-3.5 sm:p-5 border-t border-[#dce8ec] bg-[#fbfdfd] flex items-center justify-end gap-2.5 shrink-0">
          <Button type="button" variant="outline" size="sm" onClick={onClose} disabled={saving}>
            Cancel
          </Button>
          <Button
            type="submit"
            variant="primary"
            size="sm"
            icon={Save}
            disabled={saving || uploadingPhoto}
          >
            {saving ? 'Saving Changes...' : 'Save Changes'}
          </Button>
        </div>
      </form>
    </div>
  );
}

export function DoctorEditModal({ doctor, isOpen, onClose, onSaved }) {
  const { isAdmin } = useAuth();
  if (!isOpen || !doctor || !isAdmin) return null;

  return (
    <DoctorEditModalContent
      key={doctor.id}
      doctor={doctor}
      onClose={onClose}
      onSaved={onSaved}
    />
  );
}
