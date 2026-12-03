import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Stethoscope,
  Upload,
  User,
  Phone,
  Mail,
  MapPin,
  Award,
  Calendar,
  Droplet,
  QrCode,
  CreditCard,
  CheckCircle2,
  AlertCircle,
  Copy,
  Check,
  Building2,
  Home,
  UserCheck,
  Lock,
  Eye,
  EyeOff
} from 'lucide-react';
import { Button } from '../components/Button';
import { uploadIfLocal } from '../services/imagekit';
import { compressImage } from '../utils/imageCompressor';
import { useDoctors } from '../hooks/useDoctors';
import { useAuth } from '../hooks/useAuth';
import { useLanguage } from '../hooks/useLanguage';
import { usePaymentQr } from '../hooks/usePaymentQr';
import {
  STATES_LIST,
  getDistrictsForState,
  getBlocksForDistrict,
  findStateForDistrict,
  findDistrictAndStateForBlock,
} from '../data/geoData';

export function DoctorRegisterPage() {
  const { lang, t } = useLanguage();
  const { registerDoctor } = useDoctors();
  const { loginAsDoctor } = useAuth();
  const { qrSettings, effectiveQrUrl, generatedQrUrl } = usePaymentQr();

  // Initial Form State
  const [form, setForm] = useState({
    fullName: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
    gender: 'Male',
    dob: '',
    aadharNumber: '',
    bloodGroup: 'A+',
    avatarUrl: '',

    // Permanent Address
    permanentAddress: {
      at: '',
      po: '',
      ps: '',
      pin: '',
      anchalOrMunicipality: '',
      state: '',
      dist: '',
      block: '',
    },

    // Chamber Address
    sameAsPermanent: false,
    chamberAddress: {
      at: '',
      po: '',
      ps: '',
      pin: '',
      anchalOrMunicipality: '',
      state: '',
      dist: '',
      block: '',
    },

    // Qualification & Experience
    lastQualification: '',
    customQualification: '',
    experienceYears: '',

    // Payment details
    paymentUtrNo: '',
  });

  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoPreview, setPhotoPreview] = useState('');
  const [pendingPhotoFile, setPendingPhotoFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [copiedUpi, setCopiedUpi] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [registeredDoctor, setRegisteredDoctor] = useState(null);
  const [customPermDist, setCustomPermDist] = useState(false);
  const [customPermBlock, setCustomPermBlock] = useState(false);
  const [customChamberDist, setCustomChamberDist] = useState(false);
  const [customChamberBlock, setCustomChamberBlock] = useState(false);

  const bloodGroups = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  const qualificationsList = [
    'MBBS',
    'BAMS (Ayurvedic)',
    'BHMS (Homeopathic)',
    'BUMS (Unani)',
    'BDS (Dental)',
    'BNYS (Naturopathy & Yogic)',
    'MD / MS',
    'RMP (Registered Medical Practitioner)',
    'CMS-ED (Community Medical Services & Essential Drugs)',
    'Diploma in Rural Healthcare',
    'Paramedic / Health Worker',
    'Other Qualification',
  ];

  // Handle "Same as Permanent Address" Toggle
  const handleSameAsPermanentToggle = (checked) => {
    setForm((prev) => ({
      ...prev,
      sameAsPermanent: checked,
      chamberAddress: checked ? { ...prev.permanentAddress } : prev.chamberAddress,
    }));
  };

  // Update Permanent Address field helper (keeps Chamber in sync if checked)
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

  // Handle Permanent Address State Change
  const handlePermStateChange = (newState) => {
    setForm((prev) => {
      const updatedPerm = {
        ...prev.permanentAddress,
        state: newState,
      };
      return {
        ...prev,
        permanentAddress: updatedPerm,
        chamberAddress: prev.sameAsPermanent ? { ...updatedPerm } : prev.chamberAddress,
      };
    });
  };

  // Handle Permanent Address District Change
  const handlePermDistChange = (newDist) => {
    const deducedState = !form.permanentAddress.state ? findStateForDistrict(newDist) : form.permanentAddress.state;
    setForm((prev) => {
      const updatedPerm = {
        ...prev.permanentAddress,
        dist: newDist,
        state: deducedState || prev.permanentAddress.state,
      };
      return {
        ...prev,
        permanentAddress: updatedPerm,
        chamberAddress: prev.sameAsPermanent ? { ...updatedPerm } : prev.chamberAddress,
      };
    });
  };

  // Handle Permanent Address Block Change
  const handlePermBlockChange = (newBlock) => {
    const deduced = findDistrictAndStateForBlock(newBlock);
    setForm((prev) => {
      const updatedPerm = {
        ...prev.permanentAddress,
        block: newBlock,
        dist: prev.permanentAddress.dist || deduced.dist,
        state: prev.permanentAddress.state || deduced.state,
      };
      return {
        ...prev,
        permanentAddress: updatedPerm,
        chamberAddress: prev.sameAsPermanent ? { ...updatedPerm } : prev.chamberAddress,
      };
    });
  };

  // Handle Chamber Address State Change
  const handleChamberStateChange = (newState) => {
    setForm((prev) => ({
      ...prev,
      chamberAddress: {
        ...prev.chamberAddress,
        state: newState,
      },
    }));
  };

  // Handle Chamber Address District Change
  const handleChamberDistChange = (newDist) => {
    const deducedState = !form.chamberAddress.state ? findStateForDistrict(newDist) : form.chamberAddress.state;
    setForm((prev) => ({
      ...prev,
      chamberAddress: {
        ...prev.chamberAddress,
        dist: newDist,
        state: deducedState || prev.chamberAddress.state,
      },
    }));
  };

  // Handle Chamber Address Block Change
  const handleChamberBlockChange = (newBlock) => {
    const deduced = findDistrictAndStateForBlock(newBlock);
    setForm((prev) => ({
      ...prev,
      chamberAddress: {
        ...prev.chamberAddress,
        block: newBlock,
        dist: prev.chamberAddress.dist || deduced.dist,
        state: prev.chamberAddress.state || deduced.state,
      },
    }));
  };

  // Photo Selection Handler with Client-side Compression (deferred upload)
  const handlePhotoChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingPhoto(true);
    setErrorMessage('');

    try {
      // 1. Auto-compress photo to ~5 to 10 KB (WebP/JPEG) for instant local preview
      const compressed = await compressImage(file, { preset: 'doctor' });
      setPhotoPreview(compressed.dataUrl);
      setPendingPhotoFile(compressed.file);
      setForm((prev) => ({ ...prev, avatarUrl: compressed.dataUrl }));
    } catch (err) {
      console.error('Image compression error:', err);
      setErrorMessage(err.message || 'Failed to process photo.');
    } finally {
      setUploadingPhoto(false);
    }
  };

  // Copy UPI ID helper
  const handleCopyUpi = () => {
    navigator.clipboard.writeText(qrSettings.upiId || 'arogyabharti@upi');
    setCopiedUpi(true);
    setTimeout(() => setCopiedUpi(false), 2500);
  };

  // Form Submit Handler
  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setIsSubmitting(true);

    try {
      // Validate all required fields
      if (!form.fullName.trim()) throw new Error('Full Name is required.');
      if (!form.phone.trim() || form.phone.trim().length < 10) {
        throw new Error('Valid 10-digit Phone Number is required.');
      }
      if (!form.email.trim()) {
        throw new Error('Email Address is required for your account login.');
      }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(form.email.trim())) {
        throw new Error('Please enter a valid email address.');
      }
      if (!form.password) {
        throw new Error('Password is required.');
      }
      if (form.password.length < 6) {
        throw new Error('Password must be at least 6 characters long.');
      }
      if (form.password !== form.confirmPassword) {
        throw new Error('Passwords do not match. Please re-enter.');
      }
      if (!form.gender) throw new Error('Please select Gender.');
      if (!form.dob) throw new Error('Date of Birth is required.');
      const cleanAadhar = form.aadharNumber.replace(/\D/g, '');
      if (!cleanAadhar || cleanAadhar.length !== 12) {
        throw new Error('Valid 12-digit Aadhaar Number is required.');
      }
      if (!form.bloodGroup) throw new Error('Please select Blood Group.');

      // Validate Permanent Address
      if (!form.permanentAddress.at.trim()) throw new Error('Permanent Address: At (Village/Street) is required.');
      if (!form.permanentAddress.po.trim()) throw new Error('Permanent Address: Post Office (P.O.) is required.');
      if (!form.permanentAddress.ps.trim()) throw new Error('Permanent Address: Police Station (P.S.) is required.');
      if (!form.permanentAddress.pin.trim()) throw new Error('Permanent Address: PIN Code is required.');
      if (!form.permanentAddress.anchalOrMunicipality.trim()) {
        throw new Error('Permanent Address: Anchal / Municipality is required.');
      }
      if (!form.permanentAddress.state) throw new Error('Permanent Address: State is required.');
      if (!form.permanentAddress.dist) throw new Error('Permanent Address: District is required.');
      if (!form.permanentAddress.block) throw new Error('Permanent Address: Block is required.');

      // Validate Chamber Address
      if (!form.chamberAddress.at.trim()) throw new Error('Chamber Address: At is required.');
      if (!form.chamberAddress.po.trim()) throw new Error('Chamber Address: Post Office (P.O.) is required.');
      if (!form.chamberAddress.ps.trim()) throw new Error('Chamber Address: Police Station (P.S.) is required.');
      if (!form.chamberAddress.pin.trim()) throw new Error('Chamber Address: PIN Code is required.');
      if (!form.chamberAddress.anchalOrMunicipality.trim()) {
        throw new Error('Chamber Address: Anchal / Municipality is required.');
      }
      if (!form.chamberAddress.state) throw new Error('Chamber Address: State is required.');
      if (!form.chamberAddress.dist) throw new Error('Chamber Address: District is required.');
      if (!form.chamberAddress.block) throw new Error('Chamber Address: Block is required.');

      // Validate Payment UTR
      if (!form.paymentUtrNo.trim()) {
        throw new Error('Payment UTR / Transaction No is required to verify membership registration.');
      }
      if (form.paymentUtrNo.trim().length < 6) {
        throw new Error('Please enter a valid Payment UTR / Transaction Reference Number.');
      }

      // Validate Qualification & Experience
      if (!form.lastQualification.trim()) {
        throw new Error('Last Qualification is required.');
      }
      if (!form.experienceYears.trim()) {
        throw new Error('Experience is required.');
      }

      // Upload pending photo to ImageKit on submission (deferred upload)
      let finalAvatarUrl = form.avatarUrl || photoPreview || '';
      if (pendingPhotoFile || (finalAvatarUrl && finalAvatarUrl.startsWith('data:image/'))) {
        try {
          finalAvatarUrl = await uploadIfLocal(pendingPhotoFile || finalAvatarUrl, {
            folder: '/doctors',
            fileName: `doc_${Date.now()}.webp`,
          });
        } catch (uploadErr) {
          console.error('Failed to upload doctor photo to ImageKit:', uploadErr);
        }
      }

      const newDoctor = await registerDoctor({
        fullName: form.fullName,
        phone: form.phone,
        email: form.email,
        password: form.password,
        gender: form.gender,
        dob: form.dob,
        aadharNumber: cleanAadhar,
        bloodGroup: form.bloodGroup,
        lastQualification: form.lastQualification.trim(),
        experienceYears: form.experienceYears,
        permanentAddress: form.permanentAddress,
        chamberAddress: form.chamberAddress,
        paymentUtrNo: form.paymentUtrNo,
        paymentAmount: qrSettings.amount,
        avatarUrl: finalAvatarUrl,
      });

      loginAsDoctor(newDoctor);
      setRegisteredDoctor(newDoctor);
    } catch (err) {
      setErrorMessage(err.message || 'Registration failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Success view with Instant Verifiable Digital Card
  if (registeredDoctor) {
    const displayName = registeredDoctor.getDisplayName
      ? registeredDoctor.getDisplayName(lang)
      : registeredDoctor.displayName;
    const qualification = registeredDoctor.lastQualification || 'Registered Practitioner';
    const experienceText = registeredDoctor.getExperienceLabel
      ? registeredDoctor.getExperienceLabel(lang)
      : registeredDoctor.experienceLabel;
    const chamberLoc = `${registeredDoctor.chamberAddress?.dist || ''}, ${registeredDoctor.chamberAddress?.state || ''}`;

    return (
      <div className="py-12 sm:py-16 max-w-2xl mx-auto px-4 sm:px-6">
        <div className="bg-white rounded-3xl p-6 sm:p-10 border border-[#dce8ec] shadow-2xl text-center space-y-6 animate-in zoom-in-95">
          <div className="w-16 h-16 sm:w-20 sm:h-20 bg-[#d9f0eb] text-[#087865] rounded-3xl mx-auto flex items-center justify-center text-3xl sm:text-4xl shadow-inner">
            ✓
          </div>

          <div className="space-y-2">
            <span className="inline-block px-3.5 py-1 rounded-full bg-[#eef7f8] text-[#159a87] text-xs font-bold uppercase tracking-wider">
              {registeredDoctor.membershipId}
            </span>
            <h2 className="text-2xl sm:text-3xl font-black text-[#123b5d]">
              {t('doctorRegSuccessTitle')}
            </h2>
            <p className="text-xs sm:text-sm text-[#526b7b] max-w-md mx-auto">
              {t('doctorRegSuccessWelcome')}, {displayName}! {t('doctorRegSuccessSubtitle')}
            </p>
          </div>

          {/* Mini preview card */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#eef7f8] border border-[#dce8ec] max-w-lg mx-auto flex flex-col sm:flex-row items-center gap-4 text-left">
            <img
              src={registeredDoctor.photo}
              alt={displayName}
              className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-white shadow-sm shrink-0"
              onError={(e) => {
                e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(registeredDoctor.fullName || 'Doctor')}&background=159a87&color=ffffff&size=256`;
              }}
            />
            <div className="flex-1 min-w-0">
              <strong className="block text-base font-bold text-[#123b5d] truncate">
                {displayName}
              </strong>
              <p className="text-xs text-[#159a87] font-semibold truncate mt-0.5">
                {qualification} • {experienceText}
              </p>
              <p className="text-xs text-[#607586] flex items-center gap-1 mt-1 truncate">
                <MapPin className="w-3.5 h-3.5 text-[#176b87] shrink-0" />
                <span className="truncate">{chamberLoc}</span>
              </p>
              <div className="flex flex-wrap items-center gap-2 mt-2 text-[11px] font-semibold text-[#123b5d]">
                <span className="bg-white px-2 py-0.5 rounded-md border border-[#dce8ec]">
                  {t('bloodGroupLabel')}: {registeredDoctor.bloodGroup || 'N/A'}
                </span>
                <span className="bg-white px-2 py-0.5 rounded-md border border-[#dce8ec] text-[#087865]">
                  UTR: {registeredDoctor.paymentDetails?.utrNo || 'Submitted'}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-2 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link to={`/doctors/${registeredDoctor.id}`} className="w-full sm:w-auto">
              <Button variant="primary" size="lg" icon={UserCheck} className="w-full sm:w-auto">
                {t('viewProfile')}
              </Button>
            </Link>
            <Link to="/doctors" className="w-full sm:w-auto">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                {t('allDoctors')}
              </Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Active district & block lists for dynamic selectboxes
  const permDistricts = getDistrictsForState(form.permanentAddress.state);
  const permBlocks = getBlocksForDistrict(form.permanentAddress.state, form.permanentAddress.dist);

  const chamberDistricts = getDistrictsForState(form.chamberAddress.state);
  const chamberBlocks = getBlocksForDistrict(form.chamberAddress.state, form.chamberAddress.dist);

  return (
    <div className="py-6 sm:py-16 max-w-4xl mx-auto px-3 sm:px-6">
      {/* Form Page Header */}
      <div className="text-center max-w-2xl mx-auto mb-6 sm:mb-10 space-y-2">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-[#d9f0eb] text-[#087865] text-xs font-bold border border-[#b2e2d7] shadow-xs">
          <Stethoscope className="w-3.5 h-3.5 text-[#159a87]" />
          <span>{t('portalBadge')}</span>
        </div>
        <h1 className="text-xl sm:text-3xl md:text-4xl font-black text-[#123b5d] tracking-tight">
          {t('doctorRegTitle')}
        </h1>
        <p className="text-xs sm:text-sm text-[#607586] leading-relaxed">
          {t('doctorRegSub')}
        </p>
        <div className="pt-2">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#159a87] hover:underline bg-[#eef8f6] px-3.5 py-1.5 rounded-full border border-[#bfe4dc]"
          >
            <span>{t('alreadyRegistered')} &rarr;</span>
          </Link>
        </div>
      </div>

      {/* Main Registration Form Card */}
      <div className="bg-white rounded-2xl sm:rounded-3xl border border-[#dce8ec] shadow-xl p-4 sm:p-8 md:p-10">
        {errorMessage && (
          <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 text-xs sm:text-sm flex items-start gap-3">
            <AlertCircle className="w-5 h-5 shrink-0 text-rose-600 mt-0.5" />
            <div>
              <strong className="block font-bold">Please correct the following:</strong>
              <span>{errorMessage}</span>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* =================================================================== */}
          {/* SECTION 1: Personal Information & Photo                            */}
          {/* =================================================================== */}
          <div>
            <div className="flex items-center gap-2.5 pb-3 border-b border-[#dce8ec] mb-5">
              <div className="w-8 h-8 rounded-xl bg-[#d9f0eb] text-[#159a87] flex items-center justify-center font-bold text-sm">
                1
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-bold text-[#123b5d]">
                  {t('personalInfo')}
                </h2>
                <p className="text-[11px] sm:text-xs text-[#607586]">
                  Basic details, contact information, and portrait photo
                </p>
              </div>
            </div>

            {/* Photo Upload Row */}
            <div className="mb-6 p-4 rounded-2xl bg-[#fbfdfd] border border-[#dce8ec]">
              <label className="block text-xs font-bold text-[#123b5d] uppercase tracking-wider mb-2">
                {t('uploadPhoto')} *
              </label>
              <div className="flex flex-col sm:flex-row items-center gap-4">
                <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden bg-slate-100 border-2 border-dashed border-[#dce8ec] flex items-center justify-center shrink-0">
                  {photoPreview || form.avatarUrl ? (
                    <img
                      src={photoPreview || form.avatarUrl}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="w-10 h-10 text-slate-400" />
                  )}
                  {uploadingPhoto && (
                    <div className="absolute inset-0 bg-black/60 flex items-center justify-center text-white text-[10px] font-bold">
                      {t('uploadingPhotoText')}
                    </div>
                  )}
                </div>

                <div className="flex-1 text-center sm:text-left space-y-2">
                  <p className="text-xs text-[#607586]">
                    {t('uploadPhotoPrompt')}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white border border-[#dce8ec] text-[#123b5d] hover:bg-[#eef7f8] hover:border-[#159a87] text-xs font-bold cursor-pointer transition-all shadow-xs">
                      <Upload className="w-3.5 h-3.5 text-[#159a87]" />
                      <span>{t('choosePhoto')}</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handlePhotoChange}
                        className="hidden"
                      />
                    </label>
                    <span className="text-[11px] text-[#607586]">
                      PNG, JPG • Auto-compressed to ~5–10 KB
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Name, Phone, Email */}
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#123b5d] mb-1.5">
                  {t('fullNameLabel')} *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-[#607586] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                    placeholder="Amit Kumar Roy"
                    className="w-full pl-9 pr-3.5 py-2.5 text-xs sm:text-sm bg-white border border-[#dce8ec] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#123b5d] mb-1.5">
                  {t('phoneLabel')} *
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-[#607586] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required
                    maxLength="10"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value.replace(/[^0-9]/g, '') })}
                    placeholder="9876543210"
                    className="w-full pl-9 pr-3.5 py-2.5 text-xs sm:text-sm bg-white border border-[#dce8ec] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#123b5d] mb-1.5">
                  {t('emailLabel')} *
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#607586] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="doctor@example.com"
                    className="w-full pl-9 pr-3.5 py-2.5 text-xs sm:text-sm bg-white border border-[#dce8ec] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87]"
                  />
                </div>
              </div>

              {/* Gender */}
              <div>
                <label className="block text-xs font-bold text-[#123b5d] mb-1.5">
                  {t('genderLabel')} *
                </label>
                <select
                  value={form.gender}
                  onChange={(e) => setForm({ ...form, gender: e.target.value })}
                  className="w-full px-3 py-2.5 text-xs sm:text-sm bg-white border border-[#dce8ec] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87] cursor-pointer"
                >
                  <option value="Male">{t('genderMale')}</option>
                  <option value="Female">{t('genderFemale')}</option>
                  <option value="Other">{t('genderOther')}</option>
                </select>
              </div>

              {/* Blood Group */}
              <div>
                <label className="block text-xs font-bold text-[#123b5d] mb-1.5">
                  <span className="flex items-center gap-1">
                    <Droplet className="w-3.5 h-3.5 text-rose-500" />
                    <span>{t('bloodGroupLabel')} *</span>
                  </span>
                </label>
                <select
                  value={form.bloodGroup}
                  onChange={(e) => setForm({ ...form, bloodGroup: e.target.value })}
                  className="w-full px-3 py-2.5 text-xs sm:text-sm bg-white border border-[#dce8ec] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87] cursor-pointer"
                >
                  {bloodGroups.map((bg) => (
                    <option key={bg} value={bg}>
                      {bg}
                    </option>
                  ))}
                </select>
              </div>

              {/* Date of Birth */}
              <div>
                <label className="block text-xs font-bold text-[#123b5d] mb-1.5">
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3.5 h-3.5 text-[#159a87]" />
                    <span>{t('dobLabel')} *</span>
                  </span>
                </label>
                <input
                  type="date"
                  required
                  value={form.dob}
                  onChange={(e) => setForm({ ...form, dob: e.target.value })}
                  className="w-full px-3 py-2.5 text-xs sm:text-sm bg-white border border-[#dce8ec] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87]"
                />
              </div>

              {/* Aadhaar Number */}
              <div>
                <label className="block text-xs font-bold text-[#123b5d] mb-1.5">
                  <span className="flex items-center gap-1">
                    <CreditCard className="w-3.5 h-3.5 text-[#159a87]" />
                    <span>{t('aadharLabel')} *</span>
                  </span>
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  required
                  maxLength="12"
                  value={form.aadharNumber}
                  onChange={(e) =>
                    setForm({ ...form, aadharNumber: e.target.value.replace(/[^0-9]/g, '').slice(0, 12) })
                  }
                  placeholder="12-digit Aadhaar Number"
                  className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-white border border-[#dce8ec] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87]"
                />
              </div>
            </div>

            {/* Account Credentials / Password Setup */}
            <div className="mt-5 p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-[#eef8f6] to-[#f4faf8] border border-[#bfe4dc] space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <span className="text-xs font-extrabold text-[#123b5d] flex items-center gap-1.5">
                  <Lock className="w-4 h-4 text-[#159a87]" />
                  <span>{t('createPasswordTitle')}</span>
                </span>
                <span className="text-[11px] text-[#087865] font-semibold bg-white/90 px-2.5 py-0.5 rounded-full border border-[#bfe4dc] w-fit">
                  {t('passwordLoginNotice')}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#123b5d] mb-1.5 flex items-center justify-between">
                    <span>{t('passwordLabel')} *</span>
                    <span className="text-[10px] text-[#607586] font-normal">{t('minPasswordNotice')}</span>
                  </label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      placeholder={t('enterSecurePassword')}
                      className="w-full pl-3.5 pr-10 py-2.5 text-xs sm:text-sm bg-white border border-[#dce8ec] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#607586] hover:text-[#123b5d] p-1 cursor-pointer"
                      aria-label="Toggle password visibility"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#123b5d] mb-1.5">
                    {t('confirmPasswordLabel')} *
                  </label>
                  <div className="relative">
                    <input
                      type={showConfirmPassword ? 'text' : 'password'}
                      required
                      value={form.confirmPassword}
                      onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                      placeholder={t('reEnterPassword')}
                      className="w-full pl-3.5 pr-10 py-2.5 text-xs sm:text-sm bg-white border border-[#dce8ec] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-[#607586] hover:text-[#123b5d] p-1 cursor-pointer"
                      aria-label="Toggle confirm password visibility"
                    >
                      {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                  {form.confirmPassword && form.password !== form.confirmPassword && (
                    <p className="text-[11px] text-red-500 mt-1 font-semibold">{t('passwordMismatch')}</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* =================================================================== */}
          {/* SECTION 2: Qualification & Experience                               */}
          {/* =================================================================== */}
          <div>
            <div className="flex items-center gap-2.5 pb-3 border-b border-[#dce8ec] mb-5">
              <div className="w-8 h-8 rounded-xl bg-[#d9f0eb] text-[#159a87] flex items-center justify-center font-bold text-sm">
                2
              </div>
              <div>
                <h2 className="text-base sm:text-lg font-bold text-[#123b5d]">
                  {t('qualificationAndExp')}
                </h2>
                <p className="text-[11px] sm:text-xs text-[#607586]">
                  Last recognized medical/academic qualification and practicing experience
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#123b5d] mb-1.5">
                  <span className="flex items-center gap-1">
                    <Award className="w-3.5 h-3.5 text-[#159a87]" />
                    <span>{t('lastQualificationLabel')} *</span>
                  </span>
                </label>
                <div className="relative">
                  <input
                    type="text"
                    list="qualifications-list"
                    required
                    value={form.lastQualification}
                    onChange={(e) => setForm({ ...form, lastQualification: e.target.value })}
                    placeholder={t('lastQualificationPlaceholder')}
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-white border border-[#dce8ec] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87]"
                  />
                  <datalist id="qualifications-list">
                    {qualificationsList.map((q) => (
                      <option key={q} value={q} />
                    ))}
                  </datalist>
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#123b5d] mb-1.5">
                  {t('experienceYears')} *
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={form.experienceYears}
                    onChange={(e) => setForm({ ...form, experienceYears: e.target.value })}
                    placeholder="e.g. 5 Years"
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-white border border-[#dce8ec] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87]"
                  />
                </div>
              </div>
            </div>
          </div>

          {/* =================================================================== */}
          {/* SECTION 3: Permanent Address (With Block, Dist, State Selectboxes)  */}
          {/* =================================================================== */}
          <div>
            <div className="flex items-center gap-2.5 pb-3 border-b border-[#dce8ec] mb-5">
              <div className="w-8 h-8 rounded-xl bg-[#d9f0eb] text-[#159a87] flex items-center justify-center font-bold text-sm">
                3
              </div>
              <div className="flex items-center gap-2">
                <Home className="w-4 h-4 text-[#159a87]" />
                <h2 className="text-base sm:text-lg font-bold text-[#123b5d]">
                  {t('permanentAddress')}
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
              {/* State (Selectbox) */}
              <div>
                <label className="block text-xs font-bold text-[#123b5d] mb-1.5">
                  {t('stateLabel')} *
                </label>
                <select
                  required
                  value={form.permanentAddress.state}
                  onChange={(e) => handlePermStateChange(e.target.value)}
                  className="w-full px-3 py-2.5 text-xs sm:text-sm bg-white border border-[#dce8ec] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87] cursor-pointer"
                >
                  <option value="">{t('selectState')}</option>
                  {STATES_LIST.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              {/* District (Selectbox) */}
              <div>
                <label className="block text-xs font-bold text-[#123b5d] mb-1.5">
                  {t('distLabel')} *
                </label>
                <select
                  required
                  value={customPermDist ? '__other__' : form.permanentAddress.dist}
                  onChange={(e) => {
                    if (e.target.value === '__other__') {
                      setCustomPermDist(true);
                      updatePermField('dist', '');
                    } else {
                      setCustomPermDist(false);
                      handlePermDistChange(e.target.value);
                    }
                  }}
                  className="w-full px-3 py-2.5 text-xs sm:text-sm bg-white border border-[#dce8ec] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87] cursor-pointer"
                >
                  <option value="">{t('selectDist')}</option>
                  {permDistricts.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                  <option value="__other__">{t('otherDistOption')}</option>
                </select>
                {customPermDist && (
                  <input
                    type="text"
                    required
                    placeholder={t('enterCustomDist')}
                    value={form.permanentAddress.dist}
                    onChange={(e) => updatePermField('dist', e.target.value)}
                    className="mt-2 w-full px-3 py-2 text-xs sm:text-sm bg-white border border-[#159a87] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30"
                  />
                )}
              </div>

              {/* Block (Selectbox) */}
              <div>
                <label className="block text-xs font-bold text-[#123b5d] mb-1.5">
                  {t('blockLabel')} *
                </label>
                <select
                  required
                  value={customPermBlock ? '__other__' : form.permanentAddress.block}
                  onChange={(e) => {
                    if (e.target.value === '__other__') {
                      setCustomPermBlock(true);
                      updatePermField('block', '');
                    } else {
                      setCustomPermBlock(false);
                      handlePermBlockChange(e.target.value);
                    }
                  }}
                  className="w-full px-3 py-2.5 text-xs sm:text-sm bg-white border border-[#dce8ec] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87] cursor-pointer"
                >
                  <option value="">{t('selectBlock')}</option>
                  {permBlocks.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                  <option value="__other__">{t('otherBlockOption')}</option>
                </select>
                {customPermBlock && (
                  <input
                    type="text"
                    required
                    placeholder={t('enterCustomBlock')}
                    value={form.permanentAddress.block}
                    onChange={(e) => updatePermField('block', e.target.value)}
                    className="mt-2 w-full px-3 py-2 text-xs sm:text-sm bg-white border border-[#159a87] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30"
                  />
                )}
              </div>

              {/* PIN Code */}
              <div>
                <label className="block text-xs font-bold text-[#123b5d] mb-1.5">
                  {t('pinLabel')} *
                </label>
                <input
                  type="text"
                  required
                  maxLength="6"
                  placeholder="e.g. 713146"
                  value={form.permanentAddress.pin}
                  onChange={(e) => updatePermField('pin', e.target.value.replace(/[^0-9]/g, ''))}
                  className="w-full px-3 py-2.5 text-xs sm:text-sm bg-white border border-[#dce8ec] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87]"
                />
              </div>

              {/* At (Village / Street) */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[#123b5d] mb-1.5">
                  {t('atLabel')} *
                </label>
                <input
                  type="text"
                  required
                  placeholder={t('atPlaceholder')}
                  value={form.permanentAddress.at}
                  onChange={(e) => updatePermField('at', e.target.value)}
                  className="w-full px-3 py-2.5 text-xs sm:text-sm bg-white border border-[#dce8ec] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87]"
                />
              </div>

              {/* Post Office (P.O.) */}
              <div>
                <label className="block text-xs font-bold text-[#123b5d] mb-1.5">
                  {t('poLabel')} *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Memari"
                  value={form.permanentAddress.po}
                  onChange={(e) => updatePermField('po', e.target.value)}
                  className="w-full px-3 py-2.5 text-xs sm:text-sm bg-white border border-[#dce8ec] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87]"
                />
              </div>

              {/* Police Station (P.S.) */}
              <div>
                <label className="block text-xs font-bold text-[#123b5d] mb-1.5">
                  {t('psLabel')} *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Memari P.S."
                  value={form.permanentAddress.ps}
                  onChange={(e) => updatePermField('ps', e.target.value)}
                  className="w-full px-3 py-2.5 text-xs sm:text-sm bg-white border border-[#dce8ec] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87]"
                />
              </div>

              {/* Anchal / Municipality */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[#123b5d] mb-1.5">
                  {t('anchalLabel')} *
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Bagila GP or Memari Municipality"
                  value={form.permanentAddress.anchalOrMunicipality}
                  onChange={(e) => updatePermField('anchalOrMunicipality', e.target.value)}
                  className="w-full px-3 py-2.5 text-xs sm:text-sm bg-white border border-[#dce8ec] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87]"
                />
              </div>
            </div>
          </div>

          {/* =================================================================== */}
          {/* SECTION 4: Chamber Address (With Block, Dist, State Selectboxes)    */}
          {/* =================================================================== */}
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#dce8ec] mb-5">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#d9f0eb] text-[#159a87] flex items-center justify-center font-bold text-sm">
                  4
                </div>
                <div className="flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-[#159a87]" />
                  <h2 className="text-base sm:text-lg font-bold text-[#123b5d]">
                    {t('chamberAddress')}
                  </h2>
                </div>
              </div>

              {/* Same as permanent address toggle */}
              <label className="inline-flex items-center gap-2 text-xs font-bold text-[#159a87] cursor-pointer bg-[#eef7f8] px-3 py-1.5 rounded-xl border border-[#dce8ec] hover:border-[#159a87] transition-all">
                <input
                  type="checkbox"
                  checked={form.sameAsPermanent}
                  onChange={(e) => handleSameAsPermanentToggle(e.target.checked)}
                  className="w-4 h-4 rounded-md accent-[#159a87] cursor-pointer"
                />
                <span>{t('sameAsPermanent')}</span>
              </label>
            </div>

            <div className={`grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 ${form.sameAsPermanent ? 'opacity-70 pointer-events-none' : ''}`}>
              {/* Chamber State (Selectbox) */}
              <div>
                <label className="block text-xs font-bold text-[#123b5d] mb-1.5">
                  {t('stateLabel')} *
                </label>
                <select
                  required
                  disabled={form.sameAsPermanent}
                  value={form.chamberAddress.state}
                  onChange={(e) => handleChamberStateChange(e.target.value)}
                  className="w-full px-3 py-2.5 text-xs sm:text-sm bg-white border border-[#dce8ec] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87] cursor-pointer disabled:bg-slate-50 disabled:text-slate-400"
                >
                  <option value="">{t('selectState')}</option>
                  {STATES_LIST.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </div>

              {/* Chamber District (Selectbox) */}
              <div>
                <label className="block text-xs font-bold text-[#123b5d] mb-1.5">
                  {t('distLabel')} *
                </label>
                <select
                  required
                  disabled={form.sameAsPermanent}
                  value={customChamberDist ? '__other__' : form.chamberAddress.dist}
                  onChange={(e) => {
                    if (e.target.value === '__other__') {
                      setCustomChamberDist(true);
                      setForm((prev) => ({
                        ...prev,
                        chamberAddress: { ...prev.chamberAddress, dist: '' },
                      }));
                    } else {
                      setCustomChamberDist(false);
                      handleChamberDistChange(e.target.value);
                    }
                  }}
                  className="w-full px-3 py-2.5 text-xs sm:text-sm bg-white border border-[#dce8ec] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87] cursor-pointer disabled:bg-slate-50 disabled:text-slate-400"
                >
                  <option value="">{t('selectDist')}</option>
                  {chamberDistricts.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                  <option value="__other__">{t('otherDistOption')}</option>
                </select>
                {customChamberDist && (
                  <input
                    type="text"
                    required
                    disabled={form.sameAsPermanent}
                    placeholder={t('enterCustomDist')}
                    value={form.chamberAddress.dist}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        chamberAddress: { ...prev.chamberAddress, dist: e.target.value },
                      }))
                    }
                    className="mt-2 w-full px-3 py-2 text-xs sm:text-sm bg-white border border-[#159a87] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30"
                  />
                )}
              </div>

              {/* Chamber Block (Selectbox) */}
              <div>
                <label className="block text-xs font-bold text-[#123b5d] mb-1.5">
                  {t('blockLabel')} *
                </label>
                <select
                  required
                  disabled={form.sameAsPermanent}
                  value={customChamberBlock ? '__other__' : form.chamberAddress.block}
                  onChange={(e) => {
                    if (e.target.value === '__other__') {
                      setCustomChamberBlock(true);
                      setForm((prev) => ({
                        ...prev,
                        chamberAddress: { ...prev.chamberAddress, block: '' },
                      }));
                    } else {
                      setCustomChamberBlock(false);
                      handleChamberBlockChange(e.target.value);
                    }
                  }}
                  className="w-full px-3 py-2.5 text-xs sm:text-sm bg-white border border-[#dce8ec] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87] cursor-pointer disabled:bg-slate-50 disabled:text-slate-400"
                >
                  <option value="">{t('selectBlock')}</option>
                  {chamberBlocks.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                  <option value="__other__">{t('otherBlockOption')}</option>
                </select>
                {customChamberBlock && (
                  <input
                    type="text"
                    required
                    disabled={form.sameAsPermanent}
                    placeholder={t('enterCustomBlock')}
                    value={form.chamberAddress.block}
                    onChange={(e) =>
                      setForm((prev) => ({
                        ...prev,
                        chamberAddress: { ...prev.chamberAddress, block: e.target.value },
                      }))
                    }
                    className="mt-2 w-full px-3 py-2 text-xs sm:text-sm bg-white border border-[#159a87] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30"
                  />
                )}
              </div>

              {/* Chamber PIN Code */}
              <div>
                <label className="block text-xs font-bold text-[#123b5d] mb-1.5">
                  {t('pinLabel')} *
                </label>
                <input
                  type="text"
                  required
                  maxLength="6"
                  disabled={form.sameAsPermanent}
                  placeholder="e.g. 713146"
                  value={form.chamberAddress.pin}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      chamberAddress: {
                        ...form.chamberAddress,
                        pin: e.target.value.replace(/[^0-9]/g, ''),
                      },
                    })
                  }
                  className="w-full px-3 py-2.5 text-xs sm:text-sm bg-white border border-[#dce8ec] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87]"
                />
              </div>

              {/* Chamber At */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[#123b5d] mb-1.5">
                  {t('atLabel')} ({t('chamberVenueLabel')}) *
                </label>
                <input
                  type="text"
                  required
                  disabled={form.sameAsPermanent}
                  placeholder="e.g. Station Road, Near Central Pharmacy"
                  value={form.chamberAddress.at}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      chamberAddress: { ...form.chamberAddress, at: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2.5 text-xs sm:text-sm bg-white border border-[#dce8ec] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87]"
                />
              </div>

              {/* Chamber Post Office */}
              <div>
                <label className="block text-xs font-bold text-[#123b5d] mb-1.5">
                  {t('poLabel')} *
                </label>
                <input
                  type="text"
                  required
                  disabled={form.sameAsPermanent}
                  placeholder="e.g. Memari P.O."
                  value={form.chamberAddress.po}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      chamberAddress: { ...form.chamberAddress, po: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2.5 text-xs sm:text-sm bg-white border border-[#dce8ec] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87]"
                />
              </div>

              {/* Chamber Police Station */}
              <div>
                <label className="block text-xs font-bold text-[#123b5d] mb-1.5">
                  {t('psLabel')} *
                </label>
                <input
                  type="text"
                  required
                  disabled={form.sameAsPermanent}
                  placeholder="e.g. Memari P.S."
                  value={form.chamberAddress.ps}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      chamberAddress: { ...form.chamberAddress, ps: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2.5 text-xs sm:text-sm bg-white border border-[#dce8ec] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87]"
                />
              </div>

              {/* Chamber Anchal / Municipality */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-bold text-[#123b5d] mb-1.5">
                  {t('anchalLabel')} *
                </label>
                <input
                  type="text"
                  required
                  disabled={form.sameAsPermanent}
                  placeholder="e.g. Memari Ward 4"
                  value={form.chamberAddress.anchalOrMunicipality}
                  onChange={(e) =>
                    setForm({
                      ...form,
                      chamberAddress: {
                        ...form.chamberAddress,
                        anchalOrMunicipality: e.target.value,
                      },
                    })
                  }
                  className="w-full px-3 py-2.5 text-xs sm:text-sm bg-white border border-[#dce8ec] rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/30 focus:border-[#159a87]"
                />
              </div>
            </div>
          </div>

          {/* =================================================================== */}
          {/* SECTION 5: Payment QR & Payment UTR No                             */}
          {/* =================================================================== */}
          <div className="p-3.5 sm:p-7 rounded-2xl sm:rounded-3xl bg-gradient-to-br from-[#f7fbfc] via-[#eef7f8] to-[#e5f5f1] border border-[#b2e2d7]/70">
            <div className="flex items-center gap-2.5 pb-2.5 sm:pb-3 border-b border-[#dce8ec] mb-3.5 sm:mb-5">
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[#159a87] text-white flex items-center justify-center font-bold text-xs sm:text-sm shadow-xs shrink-0">
                5
              </div>
              <div className="min-w-0">
                <h2 className="text-sm sm:text-lg font-bold text-[#123b5d] flex items-center gap-1.5 sm:gap-2">
                  <CreditCard className="w-4 h-4 sm:w-5 sm:h-5 text-[#159a87] shrink-0" />
                  <span className="truncate">{t('paymentSection')}</span>
                </h2>
                <p className="text-[11px] sm:text-xs text-[#526b7b] hidden sm:block">
                  {t('paymentQrInstruction')}
                </p>
                <p className="text-[11px] text-[#526b7b] sm:hidden truncate">
                  Pay ₹{qrSettings.amount || 500} via UPI & enter 12-digit UTR below.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 sm:gap-6 items-center">
              {/* Payment QR Box */}
              <div className="md:col-span-5 flex flex-col items-center justify-center text-center p-3 sm:p-5 bg-white rounded-2xl border border-[#dce8ec] shadow-sm">
                <span className="text-[11px] sm:text-xs font-bold text-[#087865] uppercase tracking-wider mb-1.5 sm:mb-2">
                  Registration Fee: ₹{qrSettings.amount || 500}
                </span>

                {/* QR Code Graphic */}
                <div className="relative p-2 bg-white rounded-2xl border-2 border-[#159a87]/30 shadow-md">
                  <img
                    src={effectiveQrUrl}
                    alt="Registration Fee UPI QR"
                    className="w-32 h-32 sm:w-44 sm:h-44 object-contain max-w-full"
                    onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = generatedQrUrl;
                    }}
                  />
                </div>

                {/* UPI Details & Copy */}
                <div className="mt-2.5 sm:mt-3 w-full">
                  <div className="flex items-center justify-between p-2 rounded-xl bg-[#eef7f8] border border-[#dce8ec] text-xs font-semibold text-[#123b5d] min-w-0">
                    <span className="truncate text-[11px] sm:text-xs font-mono font-bold">UPI: {qrSettings.upiId || 'arogyabharti@upi'}</span>
                    <button
                      type="button"
                      onClick={handleCopyUpi}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[#159a87] hover:underline cursor-pointer shrink-0 ml-1.5"
                    >
                      {copiedUpi ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedUpi ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                  <p className="text-[10px] text-[#607586] mt-1 sm:mt-1.5 font-medium">
                    GPay • PhonePe • Paytm • BHIM UPI
                  </p>
                </div>

                {/* Optional Bank Details if configured by admin */}
                {(qrSettings.bankName || qrSettings.accountNumber) && (
                  <div className="mt-2 pt-2 border-t border-dashed border-[#dce8ec] w-full text-left text-[10px] text-[#607586] space-y-0.5">
                    {qrSettings.bankName && <div><span className="font-bold">Bank:</span> {qrSettings.bankName}</div>}
                    {qrSettings.accountNumber && <div><span className="font-bold">A/C:</span> {qrSettings.accountNumber}</div>}
                    {qrSettings.ifscCode && <div><span className="font-bold">IFSC:</span> {qrSettings.ifscCode}</div>}
                  </div>
                )}
              </div>

              {/* Payment UTR No Input */}
              <div className="md:col-span-7 space-y-3 sm:space-y-4">
                {/* Purpose of Payment */}
                <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-[#dce8ec] space-y-1">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#123b5d]">
                    Purpose of Payment
                  </div>
                  <p className="text-xs text-[#38566b] leading-relaxed">
                    This registration fee is collected for{' '}
                    <strong className="text-[#123b5d]">Admin Expenses</strong>,{' '}
                    <strong className="text-[#123b5d]">State Conference</strong>, and{' '}
                    <strong className="text-[#123b5d]">Other Organizational Costs</strong>.
                  </p>
                </div>

                {/* Purpose of Payment */}
                <div className="bg-white p-3.5 sm:p-4 rounded-2xl border border-[#dce8ec] space-y-1">
                  <div className="text-xs font-bold uppercase tracking-wider text-[#123b5d]">
                    Purpose of Payment
                  </div>
                  <p className="text-xs text-[#38566b] leading-relaxed">
                    This registration fee is collected for{' '}
                    <strong className="text-[#123b5d]">Admin Expenses</strong>,{' '}
                    <strong className="text-[#123b5d]">State Conference</strong>, and{' '}
                    <strong className="text-[#123b5d]">Other Organizational Costs</strong>.
                  </p>
                </div>

                <div className="bg-white p-3.5 sm:p-5 rounded-2xl border border-[#dce8ec] space-y-2.5 sm:space-y-3">
                  <label className="block text-xs sm:text-sm font-bold text-[#123b5d]">
                    <span className="flex items-center gap-1.5">
                      <QrCode className="w-4 h-4 text-[#159a87]" />
                      <span>{t('paymentUtrLabel')} *</span>
                    </span>
                  </label>

                  <input
                    type="text"
                    required
                    maxLength="20"
                    placeholder="e.g. 4210XXXXXXXX"
                    value={form.paymentUtrNo}
                    onChange={(e) =>
                      setForm({ ...form, paymentUtrNo: e.target.value.trim().toUpperCase() })
                    }
                    className="w-full px-3.5 py-2.5 sm:py-3 text-xs sm:text-sm font-mono font-bold text-[#123b5d] bg-[#fbfdfd] border-2 border-[#159a87]/40 rounded-xl focus:outline-hidden focus:ring-2 focus:ring-[#159a87]/40 focus:border-[#159a87]"
                  />

                  <p className="text-[11px] sm:text-xs text-[#526b7b] leading-snug">
                    <span className="sm:hidden">
                      💡 Enter the <strong>12-digit UTR / Ref No</strong> from your payment receipt or SMS.
                    </span>
                    <span className="hidden sm:inline">
                      💡 After completing payment via your UPI app, check your receipt or SMS for the <strong>12-digit UTR / UPI Ref No</strong> and enter it here for instant verification.
                    </span>
                  </p>
                </div>

                {/* Transparency / Trust Note */}
                <div className="p-2.5 sm:p-3 rounded-xl bg-white/80 border border-[#b2e2d7] text-[10px] sm:text-[11px] text-[#38566b] flex items-center gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#159a87] shrink-0" />
                  <span className="sm:hidden">
                    Ensures genuine credential listing in the national directory.
                  </span>
                  <span className="hidden sm:inline">
                    Your registration and payment verification ensures genuine credential listing on the national Arogya Bharti Swasthya Parishebak directory.
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Ethical Oath & Statutory Compliance Reminder */}
          <div className="p-3.5 sm:p-4 rounded-2xl bg-[#eef7f8] border border-[#dce8ec] flex items-start gap-3 text-xs sm:text-sm text-[#123b5d]">
            <CheckCircle2 className="w-4 h-4 text-[#159a87] shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-bold">
                {lang === 'bn'
                  ? 'নৈতিক শপথ ও আইনি সীমারেখা অঙ্গীকার'
                  : lang === 'hi'
                  ? 'नैतिक शपथ एवं वैधानिक सीमा अनुपालन'
                  : 'Ethical Oath & Statutory Compliance Pledge'}
              </p>
              <p className="text-[11px] sm:text-xs text-[#38566b] leading-relaxed">
                {lang === 'bn'
                  ? 'নিবন্ধনের মাধ্যমে আমি অঙ্গীকার করছি যে, অনুমোদিত মেডিকেল ডিগ্রি ছাড়া নামের আগে ‘ডাক্তার’ ব্যবহার করব না, নিজের প্রশিক্ষণের সীমা মেনে চলব এবং প্রয়োজনে রোগীদের নিবন্ধিত চিকিৎসকের কাছে রেফার করব।'
                  : lang === 'hi'
                  ? 'पंजीकरण के माध्यम से मैं संकल्प लेता हूँ कि मान्यता प्राप्त मेडिकल डिग्री के बिना नाम के आगे "डॉक्टर" नहीं लगाऊँगा, अपने प्रशिक्षण की सीमा का पालन करूँगा और आवश्यकता होने पर पंजीकृत चिकित्सक के पास रेफर करूँगा।'
                  : 'By registering, I pledge to uphold our 10-Point Ethical Oath: never use "Dr." without a recognized statutory medical degree, work strictly within my training limits, protect patient dignity, and refer patients to qualified doctors whenever required.'}{' '}
                <Link to="/philosophy#oath" className="text-[#159a87] font-bold hover:underline">
                  {lang === 'bn'
                    ? 'সম্পূর্ণ শপথ পড়ুন →'
                    : lang === 'hi'
                    ? 'पूरी शपथ पढ़ें →'
                    : 'Read Full Oath →'}
                </Link>
              </p>
            </div>
          </div>

          {/* Form Submit Button */}
          <div className="pt-2 sm:pt-4">
            <Button
              type="submit"
              variant="primary"
              size="lg"
              disabled={isSubmitting || uploadingPhoto}
              icon={Stethoscope}
              className="w-full justify-center text-xs sm:text-base font-bold shadow-lg shadow-[#159a87]/25 py-3 sm:py-4 cursor-pointer"
            >
              {isSubmitting ? 'Registering & Generating Card...' : t('submitDoctor')}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
