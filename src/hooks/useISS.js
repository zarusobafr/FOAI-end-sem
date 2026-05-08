import { useEffect, useRef, useCallback, useState } from 'react';
import { toast } from 'react-hot-toast';
import { fetchISSPosition, fetchAstronauts, reverseGeocode } from '../services/issService';
import { calcSpeed, ls } from '../utils/helpers';
import { STORAGE_KEYS, ISS_UPDATE_INTERVAL_MS, ISS_MAX_POSITIONS, ISS_SPEED_HISTORY_MAX } from '../constants';
import { useDashboard } from '../context/DashboardContext';

export function useISS() {
  const { updateISSData, addSpeed, addPosition, updateAstronauts } = useDashboard();
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);
  const prevPosRef              = useRef(null);
  const intervalRef             = useRef(null);
  const positionsRef            = useRef(ls.get(STORAGE_KEYS.ISS_POSITIONS, []));
  const speedHistRef            = useRef(ls.get(STORAGE_KEYS.SPEED_HISTORY, []));
  const geoThrottleRef          = useRef(0); // timestamp of last geocode call

  const fetchPosition = useCallback(async () => {
    try {
      const pos = await fetchISSPosition();
      const prevPos = prevPosRef.current;

      // --- Speed calculation ---
      // wheretheiss.at returns velocity in km/s → convert to km/h (*3600)
      // open-notify has no velocity → use Haversine between two positions
      let speed = null;
      if (pos.velocity && pos.velocity > 0) {
        speed = Math.round(pos.velocity * 3600); // km/s → km/h
      } else if (prevPos && prevPos.timestamp) {
        speed = calcSpeed(prevPos, pos);
      }
      // ISS is always ~27,600 km/h — use known value as final fallback
      if (!speed || speed < 1000 || speed > 40000) {
        speed = prevPosRef.current?.speed || 27600;
      }

      // --- Reverse geocode throttled (max 1 call per 45s to respect Nominatim) ---
      let location = prevPosRef.current?.location || 'Open Ocean';
      const now = Date.now();
      if (!prevPos || now - geoThrottleRef.current > 45000) {
        try {
          location = await reverseGeocode(pos.lat, pos.lon);
          geoThrottleRef.current = now;
        } catch {
          // keep previous location
        }
      }

      const enriched = { ...pos, speed, location };

      // --- Update positions history (keep max 15) ---
      const newPositions = [...positionsRef.current.slice(-(ISS_MAX_POSITIONS - 1)), enriched];
      positionsRef.current = newPositions;
      ls.set(STORAGE_KEYS.ISS_POSITIONS, newPositions);
      // ✅ FIX: Only add the NEW position, not all positions every tick
      addPosition(enriched);

      // --- Update speed history ---
      const entry = {
        time:  new Date(pos.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
        speed,
      };
      speedHistRef.current = [...speedHistRef.current.slice(-(ISS_SPEED_HISTORY_MAX - 1)), entry];
      ls.set(STORAGE_KEYS.SPEED_HISTORY, speedHistRef.current);
      addSpeed(entry);

      prevPosRef.current = enriched;
      updateISSData({
        ...enriched,
        lastUpdated:   pos.timestamp,
        positionCount: newPositions.length,
      });
      setError(null);
      setLoading(false);
    } catch (err) {
      console.error('ISS fetch error:', err);
      setError('Failed to fetch ISS position. Retrying…');
      setLoading(false);
    }
  }, [updateISSData, addSpeed, addPosition]);

  const fetchPeople = useCallback(async () => {
    try {
      const data = await fetchAstronauts();
      updateAstronauts(data);
    } catch (err) {
      console.warn('Astronaut fetch error:', err);
    }
  }, [updateAstronauts]);

  const manualRefresh = useCallback(() => {
    setLoading(true);
    fetchPosition();
    toast.success('ISS position refreshed!', { icon: '🛸' });
  }, [fetchPosition]);

  useEffect(() => {
    // Restore persisted positions into context (map path)
    const saved = ls.get(STORAGE_KEYS.ISS_POSITIONS, []);
    saved.forEach((p) => addPosition(p));

    // Restore speed history into context (chart)
    const savedSpeed = ls.get(STORAGE_KEYS.SPEED_HISTORY, []);
    savedSpeed.forEach((s) => addSpeed(s));

    fetchPosition();
    fetchPeople();
    intervalRef.current = setInterval(fetchPosition, ISS_UPDATE_INTERVAL_MS);
    return () => clearInterval(intervalRef.current);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return { loading, error, manualRefresh };
}
