import { useEffect, useState } from "react";

// Live weather from Open-Meteo (free, no API key). Shape matches the
// `weather` fields Home renders, so it can be merged with the backend value.
export interface LiveWeather {
  temperatureC: number;
  summary: string;
  humidityPct: number;
  wind: string;
  sunrise: string;
  sunset: string;
}

// Default to Yogyakarta (Tugu Jogja), same centre the map uses.
const YOGYA = { lat: -7.7956, lng: 110.3695 };

// WMO weather interpretation codes -> short human summary.
const WEATHER_CODE: Record<number, string> = {
  0: "Clear",
  1: "Mostly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Fog",
  48: "Rime fog",
  51: "Light drizzle",
  53: "Drizzle",
  55: "Heavy drizzle",
  56: "Freezing drizzle",
  57: "Freezing drizzle",
  61: "Light rain",
  63: "Rain",
  65: "Heavy rain",
  66: "Freezing rain",
  67: "Freezing rain",
  71: "Light snow",
  73: "Snow",
  75: "Heavy snow",
  77: "Snow grains",
  80: "Light showers",
  81: "Showers",
  82: "Heavy showers",
  85: "Snow showers",
  86: "Snow showers",
  95: "Thunderstorm",
  96: "Thunderstorm, hail",
  99: "Thunderstorm, hail",
};

const hhmm = (iso: string) =>
  new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", hour12: false });

/** Current conditions from Open-Meteo. Returns null until the first fetch resolves. */
export function useWeather(lat = YOGYA.lat, lng = YOGYA.lng): LiveWeather | null {
  const [weather, setWeather] = useState<LiveWeather | null>(null);

  useEffect(() => {
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}` +
      `&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m` +
      `&daily=sunrise,sunset&timezone=Asia%2FJakarta&forecast_days=1`;

    let cancelled = false;
    fetch(url)
      .then((r) => r.json())
      .then((d) => {
        if (cancelled || !d?.current) return;
        const c = d.current;
        const daily = d.daily ?? {};
        setWeather({
          temperatureC: Math.round(c.temperature_2m),
          summary: WEATHER_CODE[c.weather_code] ?? "—",
          humidityPct: Math.round(c.relative_humidity_2m),
          wind: `${Math.round(c.wind_speed_10m)} km/h`,
          sunrise: daily.sunrise?.[0] ? hhmm(daily.sunrise[0]) : "—",
          sunset: daily.sunset?.[0] ? hhmm(daily.sunset[0]) : "—",
        });
      })
      .catch(() => {
        /* keep null; Home falls back to the backend value */
      });

    return () => {
      cancelled = true;
    };
  }, [lat, lng]);

  return weather;
}
