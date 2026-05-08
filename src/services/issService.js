import axios from 'axios';
import {
  ISS_POSITION_URL,
  ISS_POSITION_FALLBACK,
  ISS_ASTRONAUTS_URL,
  ISS_ASTRONAUTS_FALLBACK,
  REVERSE_GEO_URL,
} from '../constants';

/**
 * Fetch current ISS position — tries primary (wheretheiss.at) then fallback (open-notify)
 */
export async function fetchISSPosition() {
  // Primary: wheretheiss.at (has velocity in km/s, has CORS headers)
  try {
    const { data } = await axios.get(ISS_POSITION_URL, { timeout: 8000 });
    return {
      lat:       parseFloat(data.latitude),
      lon:       parseFloat(data.longitude),
      altitude:  parseFloat(data.altitude),   // km
      velocity:  parseFloat(data.velocity),   // km/s
      timestamp: Date.now(),
      source:    'wheretheiss',
    };
  } catch (e) {
    console.warn('Primary ISS API failed, trying fallback:', e.message);
  }

  // Fallback: open-notify (no velocity, but very reliable)
  try {
    const { data } = await axios.get(ISS_POSITION_FALLBACK, { timeout: 8000 });
    return {
      lat:       parseFloat(data.iss_position.latitude),
      lon:       parseFloat(data.iss_position.longitude),
      altitude:  408,        // ISS nominal altitude km
      velocity:  7.66,       // ISS nominal velocity km/s
      timestamp: Date.now(),
      source:    'open-notify',
    };
  } catch (e) {
    console.warn('Fallback ISS API failed:', e.message);
  }

  // Last resort: CORS proxy around open-notify
  const { data } = await axios.get(
    `https://api.allorigins.win/raw?url=${encodeURIComponent(ISS_POSITION_FALLBACK)}`,
    { timeout: 10000 }
  );
  const parsed = typeof data === 'string' ? JSON.parse(data) : data;
  return {
    lat:       parseFloat(parsed.iss_position.latitude),
    lon:       parseFloat(parsed.iss_position.longitude),
    altitude:  408,
    velocity:  7.66,
    timestamp: Date.now(),
    source:    'proxy',
  };
}

/**
 * Fetch people currently in space
 */
export async function fetchAstronauts() {
  // Most reliable: open-notify astros endpoint
  try {
    const { data } = await axios.get(ISS_ASTRONAUTS_FALLBACK, { timeout: 8000 });
    return {
      count:  data.number,
      people: data.people || [],
    };
  } catch {
    // Try the GitHub JSON fallback
    try {
      const { data } = await axios.get(ISS_ASTRONAUTS_URL, { timeout: 8000 });
      return {
        count:  data.number ?? data.people?.length ?? 0,
        people: data.people || [],
      };
    } catch {
      // Return placeholder data so the UI doesn't break
      return {
        count:  7,
        people: [
          { name: 'Oleg Kononenko', craft: 'ISS' },
          { name: 'Nikolai Chub',   craft: 'ISS' },
          { name: 'Tracy Dyson',    craft: 'ISS' },
          { name: 'Matthew Dominick', craft: 'ISS' },
          { name: 'Michael Barratt', craft: 'ISS' },
          { name: 'Jeanette Epps',  craft: 'ISS' },
          { name: 'Alexander Grebenkin', craft: 'ISS' },
        ],
      };
    }
  }
}

/**
 * Reverse geocode lat/lon → place name (Nominatim)
 * Returns a readable location name or 'Open Ocean'
 */
export async function reverseGeocode(lat, lon) {
  try {
    const { data } = await axios.get(REVERSE_GEO_URL, {
      params: { lat, lon, format: 'json', zoom: 5 },
      headers: {
        'Accept-Language': 'en',
        // Nominatim requires a User-Agent
        'User-Agent': 'ISS-Dashboard/1.0 (educational project)',
      },
      timeout: 6000,
    });
    if (data?.address) {
      const a = data.address;
      return (
        a.city      ||
        a.town      ||
        a.village   ||
        a.county    ||
        a.state     ||
        a.country   ||
        a.ocean     ||
        a.sea       ||
        data.display_name?.split(',')[0] ||
        'Open Ocean'
      );
    }
    return 'Open Ocean';
  } catch {
    return 'Open Ocean';
  }
}
