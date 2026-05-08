// ─── ISS API Constants ───────────────────────────────────────────────────────
export const ISS_POSITION_URL = 'https://api.wheretheiss.at/v1/satellites/25544';
export const ISS_POSITION_FALLBACK = 'https://api.open-notify.org/iss-now.json';
export const ISS_ASTRONAUTS_URL = 'https://corquaid.github.io/international-space-station-APIs/JSON/people-in-space.json';
export const ISS_ASTRONAUTS_FALLBACK = 'https://api.open-notify.org/astros.json';
export const ISS_PASSES_URL = 'https://api.wheretheiss.at/v1/satellites/25544/positions';

export const ISS_UPDATE_INTERVAL_MS = 15000; // 15 seconds
export const ISS_MAX_POSITIONS = 15;
export const ISS_SPEED_HISTORY_MAX = 30;

// ─── News API Constants ───────────────────────────────────────────────────────
// Primary: GNews (no CORS issues, free tier 100 req/day)
export const GNEWS_BASE_URL = 'https://gnews.io/api/v4';
// Fallback: MediaStack
export const MEDIASTACK_BASE_URL = 'http://api.mediastack.com/v1';
// Fallback 2: The Guardian (no key needed for basic)
export const GUARDIAN_BASE_URL = 'https://content.guardianapis.com/search';

export const NEWS_CACHE_DURATION_MS = 15 * 60 * 1000; // 15 minutes
export const NEWS_MIN_ARTICLES = 10;

// ─── HuggingFace Constants ────────────────────────────────────────────────────
export const HF_MODEL = 'mistralai/Mistral-7B-Instruct-v0.2';
export const HF_API_URL = `https://api-inference.huggingface.co/models/${HF_MODEL}`;
export const CHAT_MAX_MESSAGES = 30;
export const CHAT_STORAGE_KEY = 'iss_chat_messages';

// ─── LocalStorage Keys ────────────────────────────────────────────────────────
export const STORAGE_KEYS = {
  ISS_POSITIONS:  'iss_positions',
  NEWS_CACHE:     'news_cache',
  NEWS_TIMESTAMP: 'news_timestamp',
  CHAT_MESSAGES:  'chat_messages',
  THEME:          'iss_dashboard_theme',
  SPEED_HISTORY:  'iss_speed_history',
};

// ─── Reverse Geocoding ────────────────────────────────────────────────────────
export const REVERSE_GEO_URL = 'https://nominatim.openstreetmap.org/reverse';

// ─── Map ──────────────────────────────────────────────────────────────────────
export const MAP_TILE_DARK  = 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png';
export const MAP_TILE_LIGHT = 'https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png';
export const MAP_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>';
