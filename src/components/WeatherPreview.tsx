"use client";

import { useEffect, useState } from "react";
import type { Place } from "@/lib/trip";
import { fmtDate, parseDate } from "@/lib/trip";
import { periodOf, rainWords, weatherEmoji, weatherText, type ClimateMonth, type WeatherResult } from "@/lib/weather";

const climateCache = new Map<string, Promise<(ClimateMonth | null)[] | null>>();

/** Normaal weer per maand voor een plek (meerjarig gemiddelde). Eén keer per plek per bezoek opgehaald. */
export function useClimate(lat?: number, lon?: number, enabled = true) {
  const [months, setMonths] = useState<(ClimateMonth | null)[] | null>(null);
  useEffect(() => {
    if (!enabled || lat === undefined || lon === undefined) return;
    const k = `${lat.toFixed(1)},${lon.toFixed(1)}`;
    if (!climateCache.has(k)) {
      climateCache.set(
        k,
        fetch(`/api/klimaat?lat=${lat.toFixed(1)}&lon=${lon.toFixed(1)}`)
          .then((r) => (r.ok ? r.json() : null))
          .then((j: { months?: (ClimateMonth | null)[] } | null) => j?.months ?? null)
          .catch(() => {
            climateCache.delete(k);
            return null;
          }),
      );
    }
    let stop = false;
    climateCache.get(k)!.then((m) => !stop && setMonths(m));
    return () => {
      stop = true;
    };
  }, [lat, lon, enabled]);
  return months;
}

/** Weersverwachting (MET Norway, ±9 dagen) voor een plek. */
export function useForecast(lat?: number, lon?: number) {
  const [data, setData] = useState<WeatherResult | null>(null);
  useEffect(() => {
    if (lat === undefined || lon === undefined) return;
    let stop = false;
    fetch(`/api/weer?lat=${lat}&lon=${lon}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((j: WeatherResult | null) => !stop && j && setData(j))
      .catch(() => {});
    return () => {
      stop = true;
    };
  }, [lat, lon]);
  return data;
}

/** Eén regel: zo is het weer daar nu, en zo is het rond jullie vertrek. Voor het plannen-formulier. */
export function WeatherPreview({ place, start }: { place: Place; start: string }) {
  const forecast = useForecast(place.lat, place.lon);
  const day = start ? forecast?.days.find((d) => d.date === start) : undefined;
  const lastForecast = forecast?.days.at(-1)?.date ?? "";
  const needClimate = Boolean(start) && (!forecast || start > lastForecast);
  const climate = useClimate(place.lat, place.lon, needClimate);
  const normal = start && needClimate ? climate?.[Number(start.slice(5, 7)) - 1] : null;
  const where = place.name.split(", ")[0];
  if (!forecast?.now && !day && !normal) return null;

  return (
    <div className="mt-4 rounded-2xl bg-sea-soft/60 px-4 py-3 text-sm">
      {forecast?.now && (
        <p>
          <span className="font-semibold">
            {weatherEmoji(forecast.now.symbol)} Nu in {where}: {forecast.now.temp}°
          </span>
          {weatherText(forecast.now.symbol) && <span className="text-ink-soft">, {weatherText(forecast.now.symbol)}</span>}
        </p>
      )}
      {day && (
        <p className="mt-1">
          Op {fmtDate(parseDate(day.date), { weekday: "long", day: "numeric", month: "long" })}: {weatherEmoji(day.symbol)} {day.max}° / {day.min}°
          {weatherText(day.symbol) && `, ${weatherText(day.symbol)}`} <span className="text-ink-muted">(verwachting)</span>
        </p>
      )}
      {normal && (
        <p className="mt-1">
          {periodOf(start).replace(/^./, (c) => c.toUpperCase())} is het daar normaal <strong>{normal.max}°</strong> overdag en {normal.min}° &apos;s nachts, {rainWords(normal.rain)}.{" "}
          <span className="text-ink-muted">(gemiddelde, geen voorspelling)</span>
        </p>
      )}
    </div>
  );
}
