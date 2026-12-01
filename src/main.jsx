import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// Clean up legacy and unnecessary localStorage keys on application startup
const OBSOLETE_LOCAL_STORAGE_KEYS = [
  'arogya_registered_doctors',
  'arogya_registered_doctors_v2',
  'arogya_cached_events',
  'arogya_cached_events_v2',
  'arogya_cached_banners',
  'arogya_current_doctor_id',
  'arogya_auth_user',
  'arogya_committees_data',
  'arogya_notice_section_settings',
  'arogya_notice_ticker_settings',
  'arogya_payment_qr_settings',
  'arogya_lang',
];
OBSOLETE_LOCAL_STORAGE_KEYS.forEach((key) => {
  try {
    localStorage.removeItem(key);
  } catch {
    // ignore
  }
});

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
