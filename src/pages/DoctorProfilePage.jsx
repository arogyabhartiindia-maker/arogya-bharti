import { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  MapPin,
  Phone,
  Mail,
  Award,
  Building,
  Printer,
  CheckCircle2,
  ArrowLeft,
  ShieldAlert,
  Droplet,
  Calendar,
  Home,
  CreditCard,
  Lock,
  LogIn,
  Pencil,
  User,
} from 'lucide-react';
import { fetchDoctorById } from '../hooks/useDoctors';
import { useLanguage } from '../hooks/useLanguage';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/Button';
import { Loader } from '../components/Loader';
import { DoctorIdCard } from '../components/DoctorIdCard';
import { DoctorEditModal } from './admin/DoctorEditModal';

export function DoctorProfilePage() {
  const { id } = useParams();
  const { lang, t } = useLanguage();
  const { currentUser, currentDoctor, isAdmin } = useAuth();
  const printRef = useRef(null);
  const [doctor, setDoctor] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);

  useEffect(() => {
    let active = true;
    async function loadSingleDoctor() {
      setLoading(true);
      try {
        if (currentDoctor && (currentDoctor.id === id || currentDoctor.membershipId === id)) {
          if (active) setDoctor(currentDoctor);
        }
        const fetched = await fetchDoctorById(id);
        if (active) setDoctor(fetched);
      } catch (err) {
        console.warn('Could not fetch doctor profile:', err);
        if (active) setDoctor(null);
      } finally {
        if (active) setLoading(false);
      }
    }
    loadSingleDoctor();
    return () => {
      active = false;
    };
  }, [id, currentDoctor]);

  // Normal users cannot see full doctor info; only admins or the doctor themselves can
  const canViewFullInfo = Boolean(
    isAdmin ||
    currentUser?.isAdmin ||
    currentUser?.isSuperAdmin ||
    (currentUser?.doctorId && currentUser.doctorId === doctor?.id) ||
    (currentUser?.uid && currentUser.uid === doctor?.id) ||
    (currentDoctor?.id && currentDoctor.id === doctor?.id)
  );

  if (loading && !doctor) {
    return (
      <Loader
        fullScreen
        size="lg"
        text={lang === 'bn' ? 'চিকিৎসকের প্রোফাইল লোড হচ্ছে...' : lang === 'hi' ? 'चिकित्सक प्रोफ़ाइल लोड हो रही है...' : 'Loading practitioner profile...'}
      />
    );
  }

  if (!doctor) {
    return (
      <div className="py-24 max-w-lg mx-auto text-center px-4">
        <div className="w-16 h-16 bg-amber-50 text-amber-600 rounded-2xl mx-auto flex items-center justify-center text-2xl mb-4">
          ⚠️
        </div>
        <h2 className="text-2xl font-bold text-[#123b5d]">{t('noDoctorsFound')}</h2>
        <p className="text-sm text-[#607586] mt-2 mb-6">
          {t('notFoundDesc')}
        </p>
        <Link to="/doctors">
          <Button variant="primary" size="md">
            {t('allDoctors')}
          </Button>
        </Link>
      </div>
    );
  }

  const displayName = doctor.getDisplayName ? doctor.getDisplayName(lang) : doctor.displayName;
  const qualification = doctor.lastQualification || (doctor.getSpecialization ? doctor.getSpecialization(lang) : doctor.specialization);
  const location = doctor.getLocation ? doctor.getLocation(lang) : doctor.location;
  const experienceLabel = doctor.getExperienceLabel ? doctor.getExperienceLabel(lang) : doctor.experienceLabel;
  const chamberAddress = doctor.getFormattedChamberAddress ? doctor.getFormattedChamberAddress(lang) : doctor.formattedChamberAddress;
  const permanentAddress = doctor.getFormattedPermanentAddress ? doctor.getFormattedPermanentAddress(lang) : doctor.formattedPermanentAddress;
  const isVerifiedDoctor = Boolean(doctor?.isVerified || doctor?.verificationStatus === 'VERIFIED');
  const canPrintCard = Boolean(isAdmin && isVerifiedDoctor);

  const handlePrint = () => {
    if (!canPrintCard) {
      alert('Only administrators can print ID cards for verified doctors.');
      return;
    }
    window.print();
  };

  return (
    <div className="py-6 sm:py-16 max-w-4xl mx-auto px-3 sm:px-6">
      {/* Top back navigation */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 mb-4 sm:mb-8 print:hidden">
        <Link
          to="/doctors"
          className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold text-[#159a87] hover:underline"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>{t('allDoctors')}</span>
        </Link>

        {(isAdmin || canPrintCard) && (
          <div className="flex flex-wrap items-center gap-2">
            {isAdmin && (
              <Button
                variant="outline"
                size="sm"
                icon={Pencil}
                onClick={() => setShowEditModal(true)}
              >
                Edit Profile
              </Button>
            )}
            {canPrintCard && (
              <Button variant="secondary" size="sm" icon={Printer} onClick={handlePrint}>
                Print Doctor's Card
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Verification Notice Banners */}
      {doctor.verificationStatus === 'PENDING' && (
        <div className="mb-6 p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-900 text-xs sm:text-sm flex items-start gap-3 shadow-xs print:hidden">
          <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0 font-bold">
            ⏳
          </div>
          <div>
            <h4 className="font-bold">Application Under Review</h4>
            <p className="text-xs text-amber-800 mt-0.5 leading-relaxed">
              Your practitioner profile and payment UTR (<strong className="font-mono">{doctor.paymentDetails?.utrNo || 'Submitted'}</strong>) have been submitted. An Arogya Bharti administrator will inspect your details and activate your digital directory listing.
            </p>
          </div>
        </div>
      )}

      {doctor.verificationStatus === 'REJECTED' && (
        <div className="mb-6 p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-900 text-xs sm:text-sm flex items-start gap-3 shadow-xs print:hidden">
          <div className="w-8 h-8 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center shrink-0 font-bold">
            ⚠️
          </div>
          <div>
            <h4 className="font-bold">Verification Incomplete / Revision Requested</h4>
            <p className="text-xs text-rose-800 mt-0.5 leading-relaxed">
              Reason from Admin: <strong className="font-semibold">{doctor.rejectionReason || 'Please verify and re-submit your registration details.'}</strong>
            </p>
          </div>
        </div>
      )}

      {/* Main Digital Member Profile Card (Print friendly) */}
      <div
        ref={printRef}
        className="bg-white rounded-2xl sm:rounded-3xl border border-[#dce8ec] shadow-[0_20px_50px_-14px_rgba(18,59,93,0.12)] overflow-hidden print:shadow-none print:border-none"
      >
        {/* Top Brand Accent Bar */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[#123b5d] via-[#176b87] to-[#159a87]" />

        {/* Card Header Strip (Crisp White) */}
        <div className="bg-white border-b border-[#e6eff2] px-5 py-4 sm:px-8 sm:py-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-white border border-[#dce8ec] p-1.5 shadow-xs shrink-0 flex items-center justify-center">
                <img
                  src="/logo.png"
                  alt="Arogya Bharti Gramin Swasthya Parishebak Logo"
                  className="w-full h-full object-contain"
                />
              </div>
              <div>
                <span className="block text-[10px] sm:text-xs uppercase tracking-widest text-[#159a87] font-bold">
                  {t('topline')}
                </span>
                <h1 className="text-base sm:text-xl font-black tracking-tight text-[#123b5d]">
                  {t('org')}
                </h1>
              </div>
            </div>

            <div className="flex flex-wrap sm:flex-col items-start sm:items-end gap-1.5">
              {canViewFullInfo ? (
                <span className="inline-flex items-center px-3.5 py-1 bg-white text-[#123b5d] rounded-full text-xs font-extrabold tracking-wider uppercase border border-[#dce8ec] shadow-2xs">
                  {doctor.membershipId}
                </span>
              ) : (
                <span className="inline-flex items-center px-3.5 py-1 bg-white text-[#159a87] rounded-full text-xs font-bold tracking-wider border border-[#159a87]/30 shadow-2xs">
                  {t('verifiedMember')}
                </span>
              )}

              {doctor.isVerified || doctor.verificationStatus === 'VERIFIED' ? (
                <p className="text-[11px] text-emerald-700 font-semibold flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50/70 border border-emerald-200/80">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{t('verifiedMember')}</span>
                </p>
              ) : doctor.verificationStatus === 'REJECTED' ? (
                <p className="text-[11px] text-rose-700 font-semibold flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-50/70 border border-rose-200/80">
                  <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />
                  <span>Action Required</span>
                </p>
              ) : (
                <p className="text-[11px] text-amber-700 font-semibold flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50/70 border border-amber-200/80">
                  <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                  <span>Verification Pending</span>
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Doctor Identity Grid */}
        <div className="p-5 sm:p-8 lg:p-10 bg-white">
          <div className="flex flex-col md:flex-row gap-6 sm:gap-8 items-start">
            {/* Left: Avatar with Status */}
            <div className="flex flex-col items-center text-center w-full md:w-auto shrink-0">
              <div className="relative p-1.5 bg-white rounded-3xl border border-[#dce8ec] shadow-md">
                <img
                  src={doctor.photo}
                  alt={displayName}
                  className="w-28 h-28 sm:w-40 sm:h-40 rounded-[20px] object-cover bg-white"
                  onError={(e) => {
                    e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(doctor.fullName || 'Doctor')}&background=159a87&color=ffffff&size=256`;
                  }}
                />
                <span className="absolute -bottom-1 -right-1 sm:bottom-0 sm:right-0 w-8 h-8 bg-[#159a87] text-white rounded-full flex items-center justify-center shadow-md border-2 border-white">
                  <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" />
                </span>
              </div>
            </div>

            {/* Right: Info Fields */}
            <div className="flex-1 space-y-5 sm:space-y-6 w-full min-w-0">
              {canViewFullInfo ? (
                <>
                  <div className="pb-4 border-b border-[#edf3f5]">
                    {qualification && (
                      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-[#159a87]/30 text-[#159a87] text-xs font-bold mb-2.5 shadow-2xs">
                        <Award className="w-3.5 h-3.5" />
                        <span>{qualification}</span>
                      </div>
                    )}
                    <h2 className="text-xl sm:text-3xl font-black text-[#123b5d] tracking-tight">
                      {displayName}
                    </h2>
                    {location && (
                      <p className="text-xs sm:text-sm text-[#607586] mt-1.5 flex items-center gap-2">
                        <MapPin className="w-4 h-4 text-[#159a87] shrink-0" />
                        <span>{location}</span>
                      </p>
                    )}
                  </div>

                  {/* Details table grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {(doctor.fatherName || isAdmin) && (
                      <div className="p-3.5 rounded-2xl bg-white border border-[#e3edf1] shadow-[0_1px_3px_rgba(18,59,93,0.04)] hover:border-[#159a87]/40 transition-colors">
                        <span className="block text-[10px] font-bold uppercase text-[#607586] tracking-wider">
                          {t('fatherNameLabel')}
                        </span>
                        <span className="text-xs sm:text-sm font-bold text-[#123b5d] flex items-center gap-2 mt-1">
                          <span className="w-6 h-6 rounded-lg bg-[#eef7f8] text-[#159a87] flex items-center justify-center shrink-0">
                            <User className="w-3.5 h-3.5" />
                          </span>
                          {doctor.fatherName ? (
                            <span className="truncate">{doctor.fatherName}</span>
                          ) : (
                            <span className="text-[#607586] italic font-semibold">Not filled</span>
                          )}
                        </span>
                      </div>
                    )}

                    <div className="p-3.5 rounded-2xl bg-white border border-[#e3edf1] shadow-[0_1px_3px_rgba(18,59,93,0.04)] hover:border-[#159a87]/40 transition-colors">
                      <span className="block text-[10px] font-bold uppercase text-[#607586] tracking-wider">
                        {t('phoneLabel')}
                      </span>
                      <span className="text-xs sm:text-sm font-bold text-[#123b5d] flex items-center gap-2 mt-1">
                        <span className="w-6 h-6 rounded-lg bg-[#eef7f8] text-[#159a87] flex items-center justify-center shrink-0">
                          <Phone className="w-3.5 h-3.5" />
                        </span>
                        <span className="truncate">{doctor.phone}</span>
                      </span>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-white border border-[#e3edf1] shadow-[0_1px_3px_rgba(18,59,93,0.04)] hover:border-[#159a87]/40 transition-colors">
                      <span className="block text-[10px] font-bold uppercase text-[#607586] tracking-wider">
                        {t('experienceYears')}
                      </span>
                      <span className="text-xs sm:text-sm font-bold text-[#123b5d] flex items-center gap-2 mt-1">
                        <span className="w-6 h-6 rounded-lg bg-[#eef7f8] text-[#159a87] flex items-center justify-center shrink-0">
                          <Award className="w-3.5 h-3.5" />
                        </span>
                        <span>{experienceLabel}</span>
                      </span>
                    </div>

                    {doctor.bloodGroup && (
                      <div className="p-3.5 rounded-2xl bg-white border border-[#e3edf1] shadow-[0_1px_3px_rgba(18,59,93,0.04)] hover:border-rose-300 transition-colors">
                        <span className="block text-[10px] font-bold uppercase text-[#607586] tracking-wider">
                          {t('bloodGroupLabel')}
                        </span>
                        <span className="text-xs sm:text-sm font-bold text-rose-600 flex items-center gap-2 mt-1">
                          <span className="w-6 h-6 rounded-lg bg-rose-50 text-rose-500 flex items-center justify-center shrink-0">
                            <Droplet className="w-3.5 h-3.5" />
                          </span>
                          <span>{doctor.bloodGroup}</span>
                        </span>
                      </div>
                    )}

                    {doctor.gender && (
                      <div className="p-3.5 rounded-2xl bg-white border border-[#e3edf1] shadow-[0_1px_3px_rgba(18,59,93,0.04)] hover:border-[#159a87]/40 transition-colors">
                        <span className="block text-[10px] font-bold uppercase text-[#607586] tracking-wider">
                          {t('genderLabel')}
                        </span>
                        <span className="text-xs sm:text-sm font-bold text-[#123b5d] mt-1.5 block">
                          {doctor.gender}
                        </span>
                      </div>
                    )}

                    {doctor.dob && (
                      <div className="p-3.5 rounded-2xl bg-white border border-[#e3edf1] shadow-[0_1px_3px_rgba(18,59,93,0.04)] hover:border-[#159a87]/40 transition-colors">
                        <span className="block text-[10px] font-bold uppercase text-[#607586] tracking-wider">
                          {t('dobLabel')}
                        </span>
                        <span className="text-xs sm:text-sm font-bold text-[#123b5d] flex items-center gap-2 mt-1">
                          <span className="w-6 h-6 rounded-lg bg-[#eef7f8] text-[#159a87] flex items-center justify-center shrink-0">
                            <Calendar className="w-3.5 h-3.5" />
                          </span>
                          <span>{doctor.dob}</span>
                        </span>
                      </div>
                    )}

                    {doctor.email && (
                      <div className="p-3.5 rounded-2xl bg-white border border-[#e3edf1] shadow-[0_1px_3px_rgba(18,59,93,0.04)] hover:border-[#159a87]/40 transition-colors">
                        <span className="block text-[10px] font-bold uppercase text-[#607586] tracking-wider">
                          {t('emailLabel')}
                        </span>
                        <span className="text-xs sm:text-sm font-bold text-[#123b5d] flex items-center gap-2 mt-1 truncate">
                          <span className="w-6 h-6 rounded-lg bg-[#eef7f8] text-[#159a87] flex items-center justify-center shrink-0">
                            <Mail className="w-3.5 h-3.5" />
                          </span>
                          <span className="truncate">{doctor.email}</span>
                        </span>
                      </div>
                    )}

                    {doctor.paymentDetails?.utrNo && (
                      <div className="p-3.5 rounded-2xl bg-white border border-emerald-200 shadow-[0_1px_3px_rgba(16,185,129,0.06)] sm:col-span-2 md:col-span-3">
                        <span className="block text-[10px] font-bold uppercase text-[#087865] tracking-wider">
                          Verification Payment Status
                        </span>
                        <span className="text-xs sm:text-sm font-bold text-[#123b5d] flex flex-wrap items-center gap-2 mt-1">
                          <span className="w-6 h-6 rounded-lg bg-emerald-50 text-[#159a87] flex items-center justify-center shrink-0">
                            <CreditCard className="w-3.5 h-3.5" />
                          </span>
                          <span>UTR Ref: {doctor.paymentDetails.utrNo}</span>
                          <span className="px-2.5 py-0.5 bg-[#159a87] text-white text-[10px] font-bold rounded-full">
                            {doctor.paymentDetails.status || 'VERIFIED'}
                          </span>
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Chamber Address */}
                  {chamberAddress && (
                    <div className="p-4 rounded-2xl bg-white border border-[#e3edf1] shadow-[0_1px_3px_rgba(18,59,93,0.04)]">
                      <span className="text-[11px] font-bold uppercase text-[#176b87] tracking-wider mb-1.5 flex items-center gap-1.5">
                        <Building className="w-3.5 h-3.5 text-[#159a87]" />
                        <span>{t('chamberAddress')}</span>
                      </span>
                      <p className="text-xs sm:text-sm text-[#38566b] font-medium leading-relaxed">
                        {chamberAddress}
                      </p>
                    </div>
                  )}

                  {/* Permanent Address */}
                  {permanentAddress && permanentAddress !== chamberAddress && (
                    <div className="p-4 rounded-2xl bg-white border border-[#e3edf1] shadow-[0_1px_3px_rgba(18,59,93,0.04)]">
                      <span className="text-[11px] font-bold uppercase text-[#607586] tracking-wider mb-1.5 flex items-center gap-1.5">
                        <Home className="w-3.5 h-3.5 text-[#159a87]" />
                        <span>{t('permanentAddress')}</span>
                      </span>
                      <p className="text-xs sm:text-sm text-[#38566b] font-medium leading-relaxed">
                        {permanentAddress}
                      </p>
                    </div>
                  )}
                </>
              ) : (
                /* Normal User View: ONLY Name & Photo (+ Privacy restriction notice) */
                <div className="space-y-4">
                  <div className="pb-3 border-b border-[#edf3f5]">
                    <h2 className="text-xl sm:text-3xl font-black text-[#123b5d] tracking-tight">
                      {displayName}
                    </h2>
                    {doctor.isVerified && (
                      <p className="text-xs text-[#159a87] font-semibold mt-1.5 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>{t('verifiedMember')}</span>
                      </p>
                    )}
                  </div>

                  {/* Privacy Notice */}
                  <div className="p-4 sm:p-5 rounded-2xl bg-white border border-[#dce8ec] shadow-2xs space-y-2">
                    <div className="flex items-center gap-2 text-[#159a87] font-bold text-xs sm:text-sm">
                      <Lock className="w-4 h-4 shrink-0" />
                      <span>Contact & Detailed Information Restricted</span>
                    </div>
                    <p className="text-xs text-[#607586] leading-relaxed">
                      To safeguard practitioner privacy and institutional standards, full contact numbers, email addresses, and detailed profile records are restricted to authorized administrators and the doctor.
                    </p>
                    {!currentUser && (
                      <div className="pt-1.5">
                        <Link to="/login">
                          <Button variant="outline" size="sm" icon={LogIn}>
                            Practitioner / Admin Sign In
                          </Button>
                        </Link>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Legal Card Disclaimer */}
        <div className="px-5 sm:px-8 lg:px-10 py-4 bg-white border-t border-[#e6eff2] flex items-start gap-3 text-xs text-[#607586]">
          <ShieldAlert className="w-4 h-4 text-[#159a87] shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong>{t('legalDisclaimerTitle')}</strong> {t('legalCardNote')}
          </p>
        </div>
      </div>

      {/* Admin-only Edit Doctor Modal */}
      {isAdmin && (
        <DoctorEditModal
          doctor={doctor}
          isOpen={showEditModal}
          onClose={() => setShowEditModal(false)}
          onSaved={(updatedDoctor) => setDoctor(updatedDoctor)}
        />
      )}

      {/* Printable Doctor's Card Element (Visible ONLY to Admin for Printing Verified Doctors) */}
      {canPrintCard && (
        <div className="doctor-card-print-container atm-card-print-container">
          <DoctorIdCard doctor={doctor} />
        </div>
      )}
    </div>
  );
}
