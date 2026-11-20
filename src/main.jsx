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
