import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { HomePage } from '../pages/HomePage';
import { DoctorsPage } from '../pages/DoctorsPage';
import { BlockCommitteesPage } from '../pages/BlockCommitteesPage';
import { DoctorProfilePage } from '../pages/DoctorProfilePage';
import { DoctorRegisterPage } from '../pages/DoctorRegisterPage';
import { DoctorLoginPage } from '../pages/DoctorLoginPage';
import { EventsPage } from '../pages/EventsPage';
import { EventDetailPage } from '../pages/EventDetailPage';
import { AboutPage } from '../pages/AboutPage';
import { PhilosophyPage } from '../pages/PhilosophyPage';
import { LeadershipPage } from '../pages/LeadershipPage';
import { NationalCommitteePage } from '../pages/NationalCommitteePage';
import { StateCommitteesPage } from '../pages/StateCommitteesPage';
import { DistrictCommitteesPage } from '../pages/DistrictCommitteesPage';
import { MediaGalleryPage } from '../pages/MediaGalleryPage';
import { VideoGalleryPage } from '../pages/VideoGalleryPage';
import { DownloadsPage } from '../pages/DownloadsPage';
import { ContactPage } from '../pages/ContactPage';
import { NotFoundPage } from '../pages/NotFoundPage';

// Admin Portal Imports
import { AdminRoute } from '../components/AdminRoute';
import { GuestRoute } from '../components/GuestRoute';
import { AdminLayout } from '../pages/admin/AdminLayout';
import { AdminDashboard } from '../pages/admin/AdminDashboard';
import { DoctorVerification } from '../pages/admin/DoctorVerification';
import { CommitteeManager } from '../pages/admin/CommitteeManager';
import { LocationManager } from '../pages/admin/LocationManager';
import { EventsManager } from '../pages/admin/EventsManager';
import { BannerManager } from '../pages/admin/BannerManager';
import { NoticeManager } from '../pages/admin/NoticeManager';
import { RoleManager } from '../pages/admin/RoleManager';
import { PaymentQrManager } from '../pages/admin/PaymentQrManager';

function MembersRedirect() {
  const { search } = useLocation();
  return <Navigate to={`/organisation/block-committees${search || ''}`} replace />;
}

export function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/doctors" element={<DoctorsPage />} />
      <Route path="/members" element={<MembersRedirect />} />
      <Route path="/doctors/:id" element={<DoctorProfilePage />} />
      <Route path="/register-doctor" element={<DoctorRegisterPage />} />
      <Route
        path="/login"
        element={
          <GuestRoute>
            <DoctorLoginPage />
          </GuestRoute>
        }
      />
      <Route path="/events" element={<EventsPage />} />
      <Route path="/events/:id" element={<EventDetailPage />} />

      {/* About & Organisation Pages */}
      <Route path="/about" element={<AboutPage />} />
      <Route path="/philosophy" element={<PhilosophyPage />} />
      <Route path="/leadership" element={<LeadershipPage />} />
      <Route path="/organisation/national-committee" element={<NationalCommitteePage />} />
      <Route path="/organisation/state-committees" element={<StateCommitteesPage />} />
      <Route path="/organisation/district-committees" element={<DistrictCommitteesPage />} />
      <Route path="/organisation/block-committees" element={<BlockCommitteesPage />} />

      {/* Media, Downloads & Contact */}
      <Route path="/media/gallery" element={<MediaGalleryPage />} />
      <Route path="/media/videos" element={<VideoGalleryPage />} />
      <Route path="/downloads" element={<DownloadsPage />} />
      <Route path="/contact" element={<ContactPage />} />

      {/* Protected Admin Console Routes */}
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="doctors" element={<DoctorVerification />} />
        <Route path="members" element={<Navigate to="/admin/committees" replace />} />
        <Route path="committees" element={<CommitteeManager />} />
        <Route path="locations" element={<LocationManager />} />
        <Route path="events" element={<EventsManager />} />
        <Route path="banners" element={<BannerManager />} />
        <Route path="notice" element={<NoticeManager />} />
        <Route path="notice-section" element={<Navigate to="/admin/notice" replace />} />
        <Route path="payment-qr" element={<PaymentQrManager />} />
        <Route
          path="roles"
          element={
            <AdminRoute requireSuperAdmin>
              <RoleManager />
            </AdminRoute>
          }
        />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}
