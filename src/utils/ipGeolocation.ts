import { isAfricanCountry } from '../data/countries';

export interface IpGeoResult {
  countryCode: string;
  countryName: string;
  continentCode: string;
  isAfrica: boolean;
}

const GEO_CACHE_KEY = 'refeir_visitor_geo_v1';

export async function detectVisitorLocation(): Promise<IpGeoResult | null> {
  try {
    const cached = sessionStorage.getItem(GEO_CACHE_KEY);
    if (cached) {
      const parsed = JSON.parse(cached) as IpGeoResult;
      if (parsed && typeof parsed.isAfrica === 'boolean' && parsed.countryName) {
        return parsed;
      }
    }
  } catch {}

  const fetchWithTimeout = async (url: string, ms = 3500) => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), ms);
    try {
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) return null;
      return await res.json();
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  };

  // Primary: ipapi.co
  const primary = await fetchWithTimeout('https://ipapi.co/json/');
  if (primary && (primary.country_name || primary.country_code)) {
    const countryName = String(primary.country_name || '');
    const countryCode = String(primary.country_code || '').toUpperCase();
    const continentCode = String(primary.continent_code || '').toUpperCase();
    const isAfrica =
      continentCode === 'AF' || isAfricanCountry(countryName) || isAfricanCountry(countryCode);
    const result: IpGeoResult = { countryCode, countryName, continentCode, isAfrica };
    try {
      sessionStorage.setItem(GEO_CACHE_KEY, JSON.stringify(result));
    } catch {}
    return result;
  }

  // Fallback: ipwho.is
  const fallback = await fetchWithTimeout('https://ipwho.is/');
  if (fallback && fallback.success !== false && (fallback.country || fallback.country_code)) {
    const countryName = String(fallback.country || '');
    const countryCode = String(fallback.country_code || '').toUpperCase();
    const continentCode = String(fallback.continent_code || '').toUpperCase();
    const isAfrica =
      continentCode === 'AF' || isAfricanCountry(countryName) || isAfricanCountry(countryCode);
    const result: IpGeoResult = { countryCode, countryName, continentCode, isAfrica };
    try {
      sessionStorage.setItem(GEO_CACHE_KEY, JSON.stringify(result));
    } catch {}
    return result;
  }

  return null;
}
