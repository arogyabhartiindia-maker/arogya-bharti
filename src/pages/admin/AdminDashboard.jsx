import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  UserCheck,
  Users,
  Building2,
  Clock,
  CalendarDays,
  Image as ImageIcon,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  QrCode,
} from 'lucide-react';
import { countDoctors, fetchLatestDoctors } from '../../hooks/useDoctors';
import { useEvents } from '../../hooks/useEvents';
import { useBanners } from '../../hooks/useBanners';
import { useAdminRoles } from '../../hooks/useAdminRoles';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../../components/Button';
import { Loader } from '../../components/Loader';

export function AdminDashboard() {
  const { currentUser, isSuperAdmin } = useAuth();
  const { events, currentEvents, upcomingEvents, loading: loadingEvents } = useEvents();
  const { activeBanners, loading: loadingBanners } = useBanners();
  const { loading: loadingAdmins } = useAdminRoles();

  const [pendingCount, setPendingCount] = useState(0);
  const [verifiedCount, setVerifiedCount] = useState(0);
  const [pendingDoctors, setPendingDoctors] = useState([]);
  const [loadingDocs, setLoadingDocs] = useState(true);

  useEffect(() => {
    let active = true;
    async function loadDashboardDoctorStats() {
      setLoadingDocs(true);
      try {
        const [pendingTotal, verifiedTotal, latestPending] = await Promise.all([
          countDoctors({ verificationStatus: 'PENDING' }),
          countDoctors({ verificationStatus: 'VERIFIED' }),
          fetchLatestDoctors({ verificationStatus: 'PENDING', count: 5 }),
        ]);
        if (!active) return;
        setPendingCount(pendingTotal);
        setVerifiedCount(verifiedTotal);
        setPendingDoctors(latestPending);
      } catch (err) {
        console.warn('Could not load dashboard doctor metrics:', err);
      } finally {
        if (active) setLoadingDocs(false);
      }
    }
    loadDashboardDoctorStats();
    return () => {
      active = false;
    };
  }, []);

  const isDashboardLoading = loadingDocs || loadingEvents || loadingBanners || loadingAdmins;

  if (isDashboardLoading && pendingDoctors.length === 0 && events.length === 0) {
    return (
      <Loader
        fullScreen
        size="lg"
        text="Loading central administration console & metrics..."
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-[#123b5d] via-[#176b87] to-[#159a87] text-white p-6 sm:p-8 rounded-3xl shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <span className="inline-block px-3 py-1 rounded-full bg-white/20 backdrop-blur-xs text-xs font-bold uppercase tracking-wider mb-2 border border-white/30">
            {isSuperAdmin ? '👑 Superadmin Console' : '🛡️ Administrator Console'}
          </span>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight">
            Welcome back, {currentUser?.displayName || 'Administrator'}
          </h1>
          <p className="text-xs sm:text-sm text-[#d9f0eb] mt-1 max-w-xl">
            Arogya Bharti central administrative dashboard. Monitor pending practitioner applications, upcoming medical camps, and homepage banner content.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <Link to="/admin/doctors">
            <Button variant="secondary" size="md" icon={UserCheck}>
              Doctor Verification
            </Button>
          </Link>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Pending Card */}
        <Link
          to="/admin/doctors"
          className="p-5 rounded-3xl bg-white border border-amber-200 shadow-xs hover:shadow-md transition-shadow group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-amber-700 uppercase tracking-wider">
              Pending Verifications
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-black text-amber-900 mt-2">{pendingCount}</p>
          <span className="text-[11px] text-amber-700 font-semibold mt-1 inline-flex items-center gap-1 group-hover:underline">
            Action required <ArrowRight className="w-3 h-3" />
          </span>
        </Link>

        {/* Verified Doctors */}
        <Link
          to="/admin/doctors"
          className="p-5 rounded-3xl bg-white border border-[#dce8ec] shadow-xs hover:shadow-md transition-shadow group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#607586] uppercase tracking-wider">
              Verified Doctors
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-black text-[#123b5d] mt-2">{verifiedCount}</p>
          <span className="text-[11px] text-[#159a87] font-semibold mt-1 inline-flex items-center gap-1 group-hover:underline">
            Active in Directory <ArrowRight className="w-3 h-3" />
          </span>
        </Link>

        {/* Upcoming Camps / Events */}
        <Link
          to="/admin/events"
          className="p-5 rounded-3xl bg-white border border-[#dce8ec] shadow-xs hover:shadow-md transition-shadow group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#607586] uppercase tracking-wider">
              Active Events
            </span>
            <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <CalendarDays className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-baseline gap-2 mt-2">
            <p className="text-3xl font-black text-[#123b5d]">{upcomingEvents.length + currentEvents.length}</p>
            {currentEvents.length > 0 && (
              <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                {currentEvents.length} today
              </span>
            )}
          </div>
          <span className="text-[11px] text-blue-600 font-semibold mt-1 inline-flex items-center gap-1 group-hover:underline">
            Manage Camps <ArrowRight className="w-3 h-3" />
          </span>
        </Link>

        {/* Slider Banners */}
        <Link
          to="/admin/banners"
          className="p-5 rounded-3xl bg-white border border-[#dce8ec] shadow-xs hover:shadow-md transition-shadow group"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#607586] uppercase tracking-wider">
              Live Hero Banners
            </span>
            <div className="w-9 h-9 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center">
              <ImageIcon className="w-5 h-5" />
            </div>
          </div>
          <p className="text-3xl font-black text-[#123b5d] mt-2">{activeBanners.length}</p>
          <span className="text-[11px] text-purple-600 font-semibold mt-1 inline-flex items-center gap-1 group-hover:underline">
            Configure Slider <ArrowRight className="w-3 h-3" />
          </span>
        </Link>
      </div>

      {/* Grid: Pending Applications & Quick Shortcuts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Doctor Applications Queue */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-[#dce8ec] p-5 sm:p-6 shadow-xs">
          <div className="flex items-center justify-between pb-4 border-b border-[#dce8ec] mb-4">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-600" />
              <h3 className="text-sm font-bold text-[#123b5d] uppercase tracking-wider">
                Pending Verification Queue ({pendingCount})
              </h3>
            </div>
            <Link
              to="/admin/doctors"
              className="text-xs font-bold text-[#159a87] hover:underline flex items-center gap-1"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {pendingDoctors.length === 0 ? (
            <div className="p-8 text-center text-slate-400">
              <CheckCircle2 className="w-10 h-10 text-emerald-500 mx-auto mb-2 opacity-80" />
              <p className="text-xs font-bold text-[#123b5d]">All applications reviewed</p>
              <p className="text-[11px] text-[#607586] mt-0.5">
                There are no pending doctor verification requests at this time.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {pendingDoctors.slice(0, 5).map((doc) => (
                <div
                  key={doc.id}
                  className="p-3.5 rounded-2xl bg-[#f8fbfa] border border-[#dce8ec] flex items-center justify-between gap-3 hover:bg-[#eef7f8] transition-colors"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={doc.photo}
                      alt={doc.fullName}
                      className="w-10 h-10 rounded-xl object-cover border border-[#dce8ec] shrink-0"
                    />
                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-[#123b5d] truncate">{doc.fullName}</h4>
                      <p className="text-[10px] text-[#607586] truncate">
                        {doc.lastQualification} • UTR: {doc.paymentDetails?.utrNo || 'Submitted'}
                      </p>
                    </div>
                  </div>

                  <Link
                    to="/admin/doctors"
                    className="px-3 py-1.5 rounded-xl bg-white border border-[#dce8ec] text-[#159a87] hover:bg-[#159a87] hover:text-white text-xs font-bold transition-colors shrink-0 shadow-xs"
                  >
                    Review
                  </Link>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right 1 Col: Quick Administration Shortcuts */}
        <div className="space-y-6">
          <div className="bg-white rounded-3xl border border-[#dce8ec] p-5 sm:p-6 shadow-xs">
            <h3 className="text-sm font-bold text-[#123b5d] uppercase tracking-wider mb-4 pb-3 border-b border-[#dce8ec]">
              Quick Admin Actions
            </h3>

            <div className="space-y-2.5">
              <Link
                to="/admin/doctors"
                className="flex items-center justify-between p-3 rounded-2xl bg-[#f8fbfa] hover:bg-[#eef7f8] text-[#123b5d] font-bold text-xs transition-colors border border-[#dce8ec]"
              >
                <span className="flex items-center gap-2.5">
                  <UserCheck className="w-4 h-4 text-[#159a87]" />
                  <span>Verify Doctor Applications</span>
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </Link>

              <Link
                to="/admin/members"
                className="flex items-center justify-between p-3 rounded-2xl bg-[#f8fbfa] hover:bg-[#eef7f8] text-[#123b5d] font-bold text-xs transition-colors border border-[#dce8ec]"
              >
                <span className="flex items-center gap-2.5">
                  <Users className="w-4 h-4 text-[#159a87]" />
                  <span>Manage Block Members</span>
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </Link>

              <Link
                to="/admin/committees"
                className="flex items-center justify-between p-3 rounded-2xl bg-[#f8fbfa] hover:bg-[#eef7f8] text-[#123b5d] font-bold text-xs transition-colors border border-[#dce8ec]"
              >
                <span className="flex items-center gap-2.5">
                  <Building2 className="w-4 h-4 text-[#159a87]" />
                  <span>Manage Committees</span>
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </Link>

              <Link
                to="/admin/events"
                className="flex items-center justify-between p-3 rounded-2xl bg-[#f8fbfa] hover:bg-[#eef7f8] text-[#123b5d] font-bold text-xs transition-colors border border-[#dce8ec]"
              >
                <span className="flex items-center gap-2.5">
                  <CalendarDays className="w-4 h-4 text-[#159a87]" />
                  <span>Add Health Checkup Camp</span>
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </Link>

              <Link
                to="/admin/banners"
                className="flex items-center justify-between p-3 rounded-2xl bg-[#f8fbfa] hover:bg-[#eef7f8] text-[#123b5d] font-bold text-xs transition-colors border border-[#dce8ec]"
              >
                <span className="flex items-center gap-2.5">
                  <ImageIcon className="w-4 h-4 text-[#159a87]" />
                  <span>Update Hero Slider</span>
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </Link>

              <Link
                to="/admin/payment-qr"
                className="flex items-center justify-between p-3 rounded-2xl bg-[#f8fbfa] hover:bg-[#eef7f8] text-[#123b5d] font-bold text-xs transition-colors border border-[#dce8ec]"
              >
                <span className="flex items-center gap-2.5">
                  <QrCode className="w-4 h-4 text-[#159a87]" />
                  <span>Update Registration QR & Fee</span>
                </span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
              </Link>

              {isSuperAdmin && (
                <Link
                  to="/admin/roles"
                  className="flex items-center justify-between p-3 rounded-2xl bg-purple-50 hover:bg-purple-100 text-purple-900 font-bold text-xs transition-colors border border-purple-200"
                >
                  <span className="flex items-center gap-2.5">
                    <ShieldCheck className="w-4 h-4 text-purple-700" />
                    <span>Manage Admin Team</span>
                  </span>
                  <ArrowRight className="w-3.5 h-3.5 text-purple-500" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
