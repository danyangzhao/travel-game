export interface ClimateData {
  t_min_c: number;
  t_max_c: number;
  humidity_band: 'low' | 'moderate' | 'high';
  humidity_percent: number;
}

export const CLIMATE_DATA: Record<string, Record<string, ClimateData>> = {
  "Prague": {
    "jan": { t_min_c: -2, t_max_c: 3, humidity_band: "moderate", humidity_percent: 75 },
    "feb": { t_min_c: -1, t_max_c: 5, humidity_band: "moderate", humidity_percent: 72 },
    "mar": { t_min_c: 3, t_max_c: 10, humidity_band: "moderate", humidity_percent: 68 },
    "apr": { t_min_c: 7, t_max_c: 15, humidity_band: "moderate", humidity_percent: 65 },
    "may": { t_min_c: 12, t_max_c: 20, humidity_band: "moderate", humidity_percent: 68 },
    "jun": { t_min_c: 15, t_max_c: 23, humidity_band: "moderate", humidity_percent: 70 },
    "jul": { t_min_c: 17, t_max_c: 25, humidity_band: "moderate", humidity_percent: 71 },
    "aug": { t_min_c: 17, t_max_c: 25, humidity_band: "moderate", humidity_percent: 72 },
    "sep": { t_min_c: 13, t_max_c: 20, humidity_band: "moderate", humidity_percent: 70 },
    "oct": { t_min_c: 8, t_max_c: 14, humidity_band: "moderate", humidity_percent: 73 },
    "nov": { t_min_c: 3, t_max_c: 8, humidity_band: "moderate", humidity_percent: 76 },
    "dec": { t_min_c: 0, t_max_c: 4, humidity_band: "moderate", humidity_percent: 78 }
  },
  "Lisbon": {
    "jan": { t_min_c: 8, t_max_c: 15, humidity_band: "moderate", humidity_percent: 72 },
    "feb": { t_min_c: 9, t_max_c: 16, humidity_band: "moderate", humidity_percent: 69 },
    "mar": { t_min_c: 11, t_max_c: 19, humidity_band: "moderate", humidity_percent: 65 },
    "apr": { t_min_c: 13, t_max_c: 20, humidity_band: "moderate", humidity_percent: 62 },
    "may": { t_min_c: 15, t_max_c: 23, humidity_band: "moderate", humidity_percent: 60 },
    "jun": { t_min_c: 18, t_max_c: 27, humidity_band: "moderate", humidity_percent: 58 },
    "jul": { t_min_c: 20, t_max_c: 29, humidity_band: "moderate", humidity_percent: 55 },
    "aug": { t_min_c: 20, t_max_c: 29, humidity_band: "moderate", humidity_percent: 57 },
    "sep": { t_min_c: 18, t_max_c: 27, humidity_band: "moderate", humidity_percent: 60 },
    "oct": { t_min_c: 15, t_max_c: 23, humidity_band: "moderate", humidity_percent: 65 },
    "nov": { t_min_c: 11, t_max_c: 18, humidity_band: "moderate", humidity_percent: 69 },
    "dec": { t_min_c: 9, t_max_c: 15, humidity_band: "moderate", humidity_percent: 73 }
  },
  "Budapest": {
    "jan": { t_min_c: -3, t_max_c: 3, humidity_band: "high", humidity_percent: 80 },
    "feb": { t_min_c: -1, t_max_c: 6, humidity_band: "high", humidity_percent: 75 },
    "mar": { t_min_c: 4, t_max_c: 12, humidity_band: "moderate", humidity_percent: 68 },
    "apr": { t_min_c: 9, t_max_c: 18, humidity_band: "moderate", humidity_percent: 62 },
    "may": { t_min_c: 14, t_max_c: 23, humidity_band: "moderate", humidity_percent: 65 },
    "jun": { t_min_c: 17, t_max_c: 26, humidity_band: "moderate", humidity_percent: 68 },
    "jul": { t_min_c: 19, t_max_c: 28, humidity_band: "high", humidity_percent: 70 },
    "aug": { t_min_c: 19, t_max_c: 28, humidity_band: "high", humidity_percent: 71 },
    "sep": { t_min_c: 15, t_max_c: 23, humidity_band: "moderate", humidity_percent: 68 },
    "oct": { t_min_c: 10, t_max_c: 17, humidity_band: "moderate", humidity_percent: 72 },
    "nov": { t_min_c: 5, t_max_c: 10, humidity_band: "high", humidity_percent: 78 },
    "dec": { t_min_c: 0, t_max_c: 5, humidity_band: "high", humidity_percent: 82 }
  }
};

export function getClimateForDate(city: string, date: string): ClimateData | null {
  const month = new Date(date).toLocaleDateString('en', { month: 'short' }).toLowerCase();
  return CLIMATE_DATA[city]?.[month] || null;
}

export function checkClimateCompatibility(
  city: string,
  checkInDate: string,
  climatePrefs: { temp_c_min: number; temp_c_max: number; humidity_max: number }
): 'good' | 'warning' | 'bad' {
  const climate = getClimateForDate(city, checkInDate);
  if (!climate) return 'warning';

  const tempOk = climate.t_min_c >= climatePrefs.temp_c_min && climate.t_max_c <= climatePrefs.temp_c_max;
  const humidityOk = climate.humidity_percent <= climatePrefs.humidity_max;

  if (tempOk && humidityOk) return 'good';
  if (tempOk || humidityOk) return 'warning';
  return 'bad';
}