/**
 * Strips undefined fields and prepares objects for Firestore ingestion
 */
export function sanitizeForFirestore(obj) {
  if (obj === null || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(sanitizeForFirestore);
  
  const clean = {};
  for (const [key, value] of Object.entries(obj)) {
    if (value !== undefined) {
      clean[key] = typeof value === 'object' && value !== null && !(value instanceof Date)
        ? sanitizeForFirestore(value)
        : value;
    }
  }
  return clean;
}

/**
 * Converts Firestore Timestamps or dates into standard JavaScript Date objects
 */
export function deserializeFromFirestore(data) {
  if (!data || typeof data !== 'object') return data;
  if (data.toDate && typeof data.toDate === 'function') return data.toDate();
  if (Array.isArray(data)) return data.map(deserializeFromFirestore);
  const parsed = {};
  for (const [key, val] of Object.entries(data)) {
    if (val && typeof val === 'object' && val.toDate && typeof val.toDate === 'function') {
      parsed[key] = val.toDate();
    } else if (val && typeof val === 'object' && !(val instanceof Date)) {
      parsed[key] = deserializeFromFirestore(val);
    } else {
      parsed[key] = val;
    }
  }
  return parsed;
}

