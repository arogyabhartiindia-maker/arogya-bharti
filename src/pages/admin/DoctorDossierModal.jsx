import { useState } from 'react';
import {
  X,
  CheckCircle2,
  XCircle,
  Phone,
  Mail,
  MapPin,
  Calendar,
  CreditCard,
  Building,
  Award,
  AlertTriangle,
  Copy,
  Check,
  Printer,
  Users,
} from 'lucide-react';
import { Button } from '../../components/Button';
import { DoctorIdCard } from '../../components/DoctorIdCard';
import { useAuth } from '../../hooks/useAuth';
import { usePaymentQr } from '../../hooks/usePaymentQr';

export function DoctorDossierModal({ doctor, isOpen, onClose, onVerify, onReject, onToggleBlockMember }) {
  const { isAdmin } = useAuth();
  const { qrSettings, loading: qrLoading } = usePaymentQr();
  const [copiedUtr, setCopiedUtr] = useState(false);
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectInput, setShowRejectInput] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  if (!isOpen || !doctor) return null;

  const handleCopyUtr = () => {
    if (doctor.paymentDetails?.utrNo) {
      navigator.clipboard.writeText(doctor.paymentDetails.utrNo);
      setCopiedUtr(true);
      setTimeout(() => setCopiedUtr(false), 2000);
    }
  };

  const handleApprove = async () => {
    if (!window.confirm(`Are you sure you want to approve & verify ${doctor.fullName}? Their profile will become publicly visible.`)) {
      return;
    }
    setActionLoading(true);
    try {
      await onVerify(doctor.id);
      onClose();
    } catch (e) {
      alert(e.message || 'Approval failed');
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectConfirm = async () => {
    if (!rejectReason.trim()) {
      alert('Please specify a rejection reason (e.g. Invalid UTR, Unreadable degree certificate).');
      return;
    }
    setActionLoading(true);
    try {
      await onReject(doctor.id, rejectReason.trim());
      setShowRejectInput(false);
      onClose();
    } catch (e) {
      alert(e.message || 'Rejection failed');
    } finally {
      setActionLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-4 bg-slate-900/60 backdrop-blur-xs overflow-y-auto">
      <div className="bg-white rounded-2xl sm:rounded-3xl max-w-3xl w-full max-h-[92vh] sm:max-h-[90vh] flex flex-col shadow-2xl border border-[#dce8ec] overflow-hidden animate-in fade-in-50 zoom-in-95">
        {/* Header */}
        <div className="p-4 sm:p-6 bg-gradient-to-r from-[#123b5d] to-[#159a87] text-white flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="/logo.png"
              alt="Arogya Bharti Logo"
              className="w-10 h-10 object-contain shrink-0 bg-white rounded-xl p-0.5 shadow-sm"
            />
            <div>
              <h3 className="text-base sm:text-lg font-black leading-tight">
                {doctor.fullName || 'Doctor Details'}
              </h3>
              <p className="text-xs text-[#d9f0eb]">
                Membership ID: <span className="font-mono font-bold">{doctor.membershipId}</span>
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 text-[#123b5d]">
          {/* Status Ribbon */}
          <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-[#f8fbfa] border border-[#dce8ec]">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-[#607586]">Verification Status:</span>
              <span
                className={`px-3 py-1 rounded-full text-xs font-black uppercase tracking-wider ${doctor.verificationStatus === 'VERIFIED'
                  ? 'bg-emerald-100 text-emerald-700 border border-emerald-300'
                  : doctor.verificationStatus === 'REJECTED'
                    ? 'bg-rose-100 text-rose-700 border border-rose-300'
                    : 'bg-amber-100 text-amber-700 border border-amber-300'
                  }`}
              >
                {doctor.verificationStatus || 'PENDING'}
              </span>
            </div>

            {doctor.verifiedBy && (
              <span className="text-xs text-[#607586]">
                Reviewed by: <strong className="text-[#123b5d]">{doctor.verifiedBy}</strong>
              </span>
            )}
          </div>

          {/* Rejection Alert if already rejected */}
          {doctor.verificationStatus === 'REJECTED' && doctor.rejectionReason && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs sm:text-sm flex items-start gap-2.5">
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              <div>
                <p className="font-bold">Prior Rejection Reason:</p>
                <p className="mt-0.5 text-rose-700">{doctor.rejectionReason}</p>
              </div>
            </div>
          )}

          {/* Identity & Contact Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="flex flex-col items-center justify-center p-4 bg-slate-50 rounded-2xl border border-slate-100 text-center">
              <img
                src={doctor.photo}
                alt={doctor.fullName}
                className="w-24 h-24 rounded-2xl object-cover border-2 border-white shadow-md mb-2"
              />
              <span className="text-xs font-bold text-[#123b5d]">{doctor.fullName}</span>
              <span className="text-[11px] text-[#159a87] font-semibold">{doctor.lastQualification}</span>
            </div>

            <div className="sm:col-span-2 p-4 bg-[#fbfdfd] rounded-2xl border border-[#dce8ec] space-y-2 text-xs">
              <h4 className="font-bold text-[#123b5d] uppercase tracking-wider text-[11px] pb-1 border-b border-[#dce8ec]">
                Personal & Medical Credentials
              </h4>
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div>
                  <span className="text-[#607586] block text-[10px]">Email:</span>
                  <span className="font-semibold break-all">{doctor.email || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-[#607586] block text-[10px]">Phone:</span>
                  <span className="font-semibold">{doctor.phone || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-[#607586] block text-[10px]">Gender / Blood:</span>
                  <span className="font-semibold">{doctor.gender || 'N/A'} • {doctor.bloodGroup || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-[#607586] block text-[10px]">Experience:</span>
                  <span className="font-semibold">
                    {doctor.experienceYears
                      ? /^\d+$/.test(String(doctor.experienceYears).trim())
                        ? `${doctor.experienceYears} Years`
                        : doctor.experienceYears
                      : 'N/A'}
                  </span>
                </div>
                <div>
                  <span className="text-[#607586] block text-[10px]">Date of Birth:</span>
                  <span className="font-semibold">{doctor.dob || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-[#607586] block text-[10px]">Membership ID:</span>
                  <span className="font-semibold text-[#159a87]">{doctor.membershipId}</span>
                </div>
                <div>
                  <span className="text-[#607586] block text-[10px]">Aadhaar Number:</span>
                  {doctor.aadharNumber || doctor.aadhaarNumber ? (
                    <span className="font-semibold font-mono">
                      {doctor.aadharNumber || doctor.aadhaarNumber}
                    </span>
                  ) : (
                    <span className="font-semibold text-[#607586] italic">Not filled</span>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Payment & UTR Verification Section */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200">
            <div className="flex items-center justify-between pb-2 border-b border-amber-200/60 mb-2">
              <div className="flex items-center gap-2 text-amber-900 font-bold text-xs uppercase tracking-wider">
                <CreditCard className="w-4 h-4 text-amber-600" />
                <span>Registration Membership Fee Verification</span>
              </div>
              <span className="text-xs font-black text-amber-900">
                {qrLoading ? '₹...' : `₹${qrSettings?.amount ?? doctor.paymentDetails?.amount ?? 0}`}
              </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div>
                <span className="text-amber-800 text-[11px] block">Payment UTR / Transaction No:</span>
                <span className="font-mono font-black text-sm text-[#123b5d]">
                  {doctor.paymentDetails?.utrNo || 'No UTR provided'}
                </span>
              </div>

              {doctor.paymentDetails?.utrNo && (
                <button
                  type="button"
                  onClick={handleCopyUtr}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-amber-300 text-amber-800 text-xs font-bold shadow-xs hover:bg-amber-100 transition-colors cursor-pointer self-start sm:self-center"
                >
                  {copiedUtr ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                  <span>{copiedUtr ? 'Copied' : 'Copy UTR'}</span>
                </button>
              )}
            </div>
          </div>

          {/* Addresses: Chamber vs Permanent */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            {/* Chamber Address */}
            <div className="p-4 rounded-2xl bg-[#f8fbfa] border border-[#dce8ec]">
              <div className="flex items-center gap-1.5 text-[#159a87] font-bold uppercase tracking-wider text-[11px] mb-2">
                <Building className="w-3.5 h-3.5" />
                <span>Chamber / Clinic Address</span>
              </div>
              <p className="text-[#38566b] leading-relaxed">
                {doctor.formattedChamberAddress || 'No chamber address recorded'}
              </p>
            </div>

            {/* Permanent Address */}
            <div className="p-4 rounded-2xl bg-[#f8fbfa] border border-[#dce8ec]">
              <div className="flex items-center gap-1.5 text-[#123b5d] font-bold uppercase tracking-wider text-[11px] mb-2">
                <MapPin className="w-3.5 h-3.5" />
                <span>Permanent Address</span>
              </div>
              <p className="text-[#38566b] leading-relaxed">
                {doctor.formattedPermanentAddress || 'No permanent address recorded'}
              </p>
            </div>
          </div>

          {/* Block Membership Control (Admin Only, Verified Doctors Only) */}
          {onToggleBlockMember && isAdmin && (doctor.isVerified || doctor.verificationStatus === 'VERIFIED') && (
            <div className="p-4 rounded-2xl bg-[#eef7f8]/70 border border-[#dce8ec] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="space-y-1.5 flex-1">
                <div className="flex items-center gap-1.5 text-[#123b5d] font-bold text-xs">
                  <Users className="w-4 h-4 text-[#159a87]" />
                  <span>Block Membership</span>
                  {doctor.isBlockMember && (
                    <span className="px-2 py-0.5 rounded-full bg-[#159a87] text-white text-[10px] font-bold">
                      Active
                    </span>
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs text-[#38566b]">
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-[#dce8ec] font-semibold">
                    Block: <strong className="text-[#123b5d]">{doctor.assignedBlock || doctor.block || '—'}</strong>
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-[#dce8ec] font-semibold">
                    Dist: <strong className="text-[#123b5d]">{doctor.district || '—'}</strong>
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-[#dce8ec] font-semibold">
                    State: <strong className="text-[#123b5d]">{doctor.state || '—'}</strong>
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {doctor.isBlockMember ? (
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={actionLoading}
                    className="text-rose-600 border-rose-200 hover:bg-rose-50"
                    onClick={async () => {
                      setActionLoading(true);
                      try {
                        await onToggleBlockMember(doctor, false, '');
                      } finally {
                        setActionLoading(false);
                      }
                    }}
                  >
                    Remove Member
                  </Button>
                ) : (
                  <Button
                    variant="primary"
                    size="sm"
                    icon={Users}
                    disabled={actionLoading || !(doctor.assignedBlock || doctor.block)}
                    onClick={async () => {
                      setActionLoading(true);
                      try {
                        await onToggleBlockMember(doctor, true, doctor.assignedBlock || doctor.block);
                      } finally {
                        setActionLoading(false);
                      }
                    }}
                  >
                    Make Block Member
                  </Button>
                )}
              </div>
            </div>
          )}

          {/* Inline Rejection Input Form */}
          {showRejectInput && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-3 animate-in fade-in-50">
              <label className="block text-xs font-bold text-rose-900">
                Reason for Rejection / Correction Request:
              </label>
              <textarea
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="e.g. UTR reference not matching bank credits; please re-upload valid Medical Council certificate."
                className="w-full text-xs p-3 rounded-xl border border-rose-300 bg-white text-[#123b5d] focus:outline-hidden focus:ring-2 focus:ring-rose-400"
                rows={3}
              />
              <div className="flex items-center justify-end gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setShowRejectInput(false)}
                  disabled={actionLoading}
                >
                  Cancel
                </Button>
                <Button
                  variant="danger"
                  size="sm"
                  onClick={handleRejectConfirm}
                  disabled={actionLoading}
                >
                  {actionLoading ? 'Rejecting...' : 'Confirm Rejection'}
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer Actions */}
        <div className="p-3.5 sm:p-5 border-t border-[#dce8ec] bg-[#fbfdfd] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={onClose} className="flex-1 sm:flex-initial justify-center">
              Close
            </Button>
            {(doctor.isVerified || doctor.verificationStatus === 'VERIFIED') && (
              <Button
                variant="secondary"
                size="sm"
                icon={Printer}
                onClick={() => window.print()}
                className="flex-1 sm:flex-initial justify-center"
              >
                Print Card
              </Button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {!showRejectInput && doctor.verificationStatus !== 'REJECTED' && (
              <Button
                variant="outline"
                size="sm"
                icon={XCircle}
                className="text-rose-600 border-rose-200 hover:bg-rose-50 flex-1 sm:flex-initial justify-center"
                onClick={() => setShowRejectInput(true)}
                disabled={actionLoading}
              >
                Reject / Request Fix
              </Button>
            )}

            {doctor.verificationStatus !== 'VERIFIED' && (
              <Button
                variant="primary"
                size="sm"
                icon={CheckCircle2}
                onClick={handleApprove}
                disabled={actionLoading}
                className="flex-1 sm:flex-initial justify-center"
              >
                {actionLoading ? 'Processing...' : 'Approve & Verify'}
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Printable Doctor's Card Element (Offscreen on display, printed on print for Verified Doctors) */}
      {(doctor.isVerified || doctor.verificationStatus === 'VERIFIED') && (
        <div className="doctor-card-print-container atm-card-print-container">
          <DoctorIdCard doctor={doctor} />
        </div>
      )}
    </div>
  );
}
