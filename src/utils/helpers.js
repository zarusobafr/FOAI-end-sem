/**
 * Haversine formula — distance between two lat/lon points in km
 */
export function haversineDistance(lat1, lon1, lat2, lon2) {
  const R = 6371; // Earth radius in km
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg) {
  return (deg * Math.PI) / 180;
}

/**
 * Calculate ISS speed in km/h given two position objects {lat, lon, timestamp}
 */
export function calcSpeed(pos1, pos2) {
  if (!pos1 || !pos2) return 0;
  const distKm = haversineDistance(pos1.lat, pos1.lon, pos2.lat, pos2.lon);
  const dtHours = Math.abs(pos2.timestamp - pos1.timestamp) / 3_600_000;
  if (dtHours === 0) return 0;
  return Math.round(distKm / dtHours);
}

/**
 * Format a Unix timestamp (ms) into a human-readable local time string
 */
export function formatTime(ts) {
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

/**
 * Format a date string into readable format
 */
export function formatDate(dateStr) {
  if (!dateStr) return 'Unknown';
  try {
    return new Date(dateStr).toLocaleDateString([], {
      year: 'numeric', month: 'short', day: 'numeric',
    });
  } catch {
    return dateStr;
  }
}

/**
 * Truncate text to maxLen characters
 */
export function truncate(text, maxLen = 120) {
  if (!text) return '';
  return text.length <= maxLen ? text : text.slice(0, maxLen).trimEnd() + '…';
}

/**
 * Decode HTML entities in a string
 */
export function decodeHtml(html) {
  const txt = document.createElement('textarea');
  txt.innerHTML = html;
  return txt.value;
}

/**
 * Get a color from a string (deterministic, for chart slices)
 */
const PALETTE = [
  '#6366f1','#8b5cf6','#ec4899','#f59e0b','#10b981',
  '#3b82f6','#ef4444','#14b8a6','#f97316','#a855f7',
];
export function strColor(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
  return PALETTE[Math.abs(hash) % PALETTE.length];
}

/**
 * LocalStorage helpers with error handling
 */
export const ls = {
  get(key, fallback = null) {
    try {
      const val = localStorage.getItem(key);
      return val ? JSON.parse(val) : fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.warn('localStorage write failed:', e);
    }
  },
  remove(key) {
    try {
      localStorage.removeItem(key);
    } catch { /* noop */ }
  },
};

/**
 * Sleep utility
 */
export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Clamp a number between min and max
 */
export const clamp = (n, min, max) => Math.min(Math.max(n, min), max);
