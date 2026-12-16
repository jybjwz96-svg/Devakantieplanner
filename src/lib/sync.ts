"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { useCallback, useEffect, useRef, useState } from "react";
import { defaultName, normalizeTrip, type Trip } from "./trip";
import { tripTypeBySlug } from "./trips";

/* ---------- verbinding ---------- */

const URL_ = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";
export const online = Boolean(URL_ && KEY);

let client: SupabaseClient | null = null;
export function db(): SupabaseClient | null {
  if (!online) return null;
  client ??= createClient(URL_, KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  return client;
}

export const photoUrl = (path: string) => `${URL_}/storage/v1/object/public/fotos/${path}`;
export const docUrl = (path: string, download?: string) =>
  `${URL_}/storage/v1/object/public/documenten/${path}${download ? `?download=${encodeURIComponent(download)}` : ""}`;

/* ---------- database ---------- */

export async function fetchTrip(id: string): Promise<{ trip: Trip; version: number } | null> {
  const c = db();
  if (!c) return null;
  const { data, error } = await c.rpc("get_trip", { p_id: id });
  if (error) throw error;
  const row = Array.isArray(data) ? data[0] : null;
  if (!row) return null;
  const trip = normalizeTrip(row.data, id);
  return trip ? { trip, version: row.version as number } : null;
}

/** Geeft de nieuwe versie terug, of null als iemand anders intussen heeft opgeslagen. */
export async function saveTrip(trip: Trip, version: number): Promise<number | null> {
  const c = db();
  if (!c) return version + 1;
  const { data, error } = await c.rpc("save_trip", { p_id: trip.id, p_data: trip, p_version: version });
  if (error) throw error;
  return typeof data === "number" ? data : null;
}

/* ---------- op dit apparaat ---------- */

const CACHE = (id: string) => `vakantieplanners:trip:${id}`;
const INDEX = "vakantieplanners:mijn";

export interface TripSummary {
  id: string;
  name: string;
  type: string;
  destination: string;
  start: string;
  end: string;
  coverPath: string;
  progress: number;
  updated: number;
}

function readJson<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}
function writeJson(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // opslag vol of uitgezet
  }
}

export function cacheTrip(trip: Trip, version: number) {
  writeJson(CACHE(trip.id), { trip, version });
}
export function cachedTrip(id: string): { trip: Trip; version: number } | null {
  const c = readJson<{ trip: unknown; version: number }>(CACHE(id));
  const trip = c ? normalizeTrip(c.trip, id) : null;
  return trip && c ? { trip, version: typeof c.version === "number" ? c.version : 0 } : null;
}

export function myTrips(): TripSummary[] {
  const list = readJson<TripSummary[]>(INDEX);
  return Array.isArray(list) ? list.filter((t) => t && typeof t.id === "string").map((t) => ({ ...t, name: defaultName(t.name ?? "", tripTypeBySlug(t.type)?.name ?? t.name ?? "") })).sort((a, b) => (a.start || "9").localeCompare(b.start || "9")) : [];
}

/** De vakantie waar je nu mee bezig bent: de eerstvolgende (of lopende) reis, anders de laatst geopende. */
export function currentTrip(): TripSummary | null {
  const list = myTrips();
  if (list.length === 0) return null;
  const today = new Date().toISOString().slice(0, 10);
  const coming = list.filter((t) => t.start && (t.end || t.start) >= today);
  if (coming.length) return coming[0];
  return [...list].sort((a, b) => (b.updated ?? 0) - (a.updated ?? 0))[0];
}

export function rememberTrip(trip: Trip, progress: number) {
  const cover = trip.photos.find((p) => p.id === trip.coverPhotoId) ?? null;
  const summary: TripSummary = {
    id: trip.id,
    name: trip.name,
    type: trip.type,
    destination: trip.destination,
    start: trip.start,
    end: trip.end,
    coverPath: cover?.path ?? "",
    progress,
    updated: Date.now(),
  };
  writeJson(INDEX, [summary, ...myTrips().filter((t) => t.id !== trip.id)]);
}

export function forgetTrip(id: string) {
  writeJson(INDEX, myTrips().filter((t) => t.id !== id));
  try {
    localStorage.removeItem(CACHE(id));
  } catch {
    // niets aan te doen
  }
}

/** Nieuwe vakantie opslaan in de database (en op dit apparaat). */
export async function createRemote(trip: Trip): Promise<void> {
  cacheTrip(trip, 0);
  const v = await saveTrip(trip, 0);
  if (v === null) throw new Error("Deze vakantie bestaat al.");
  cacheTrip(trip, v);
}

/* ---------- samen plannen: de vakantie live bijhouden ---------- */

export type SyncStatus = "laden" | "opgeslagen" | "opslaan" | "offline" | "niet-gevonden";
type Op = (t: Trip) => Trip;

export function useTrip(id: string) {
  const [trip, setTrip] = useState<Trip | null>(null);
  const [status, setStatus] = useState<SyncStatus>("laden");
  const server = useRef<{ trip: Trip; version: number } | null>(null);
  const queue = useRef<Op[]>([]);
  const busy = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const applyQueue = (base: Trip) => queue.current.reduce((t, op) => op(t), base);

  const flush = useCallback(async () => {
    if (busy.current || queue.current.length === 0 || !server.current) return;
    busy.current = true;
    setStatus("opslaan");
    const ops = queue.current.splice(0);
    const base = server.current;
    const next = ops.reduce((t, op) => op(t), base.trip);
    try {
      const v = await saveTrip(next, base.version);
      if (v !== null) {
        server.current = { trip: next, version: v };
        cacheTrip(applyQueue(next), v);
        setStatus(queue.current.length ? "opslaan" : "opgeslagen");
      } else {
        // Iemand anders was ons voor: nieuwste versie ophalen en onze wijzigingen daar opnieuw op toepassen.
        queue.current.unshift(...ops);
        const latest = await fetchTrip(id);
        if (latest) {
          server.current = latest;
          setTrip(applyQueue(latest.trip));
        }
      }
    } catch {
      queue.current.unshift(...ops);
      setStatus("offline");
      busy.current = false;
      timer.current = setTimeout(flush, 5000);
      return;
    }
    busy.current = false;
    if (queue.current.length) timer.current = setTimeout(flush, 50);
  }, [id]);

  const update = useCallback(
    (op: Op) => {
      queue.current.push(op);
      setTrip((t) => {
        if (!t) return t;
        const next = op(t);
        cacheTrip(next, server.current?.version ?? 0);
        return next;
      });
      setStatus("opslaan");
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(flush, 400);
    },
    [flush],
  );

  const refresh = useCallback(async () => {
    if (busy.current || queue.current.length) return;
    try {
      const latest = await fetchTrip(id);
      if (!latest) return;
      if (!server.current || latest.version > server.current.version) {
        server.current = latest;
        cacheTrip(latest.trip, latest.version);
        setTrip(latest.trip);
      }
      setStatus((s) => (s === "offline" ? "opgeslagen" : s));
    } catch {
      setStatus("offline");
    }
  }, [id]);

  // Eerst wat op dit apparaat staat (direct zichtbaar), dan de nieuwste versie uit de database.
  useEffect(() => {
    let stop = false;
    const cached = cachedTrip(id);
    if (cached) {
      setTrip(cached.trip);
      server.current = cached.version > 0 ? cached : null;
    }
    (async () => {
      if (!online) {
        if (cached) {
          server.current = cached;
          setStatus("opgeslagen");
        } else setStatus("niet-gevonden");
        return;
      }
      try {
        const remote = await fetchTrip(id);
        if (stop) return;
        if (remote) {
          server.current = remote;
          cacheTrip(remote.trip, remote.version);
          setTrip(applyQueue(remote.trip));
          setStatus("opgeslagen");
          if (queue.current.length) setTimeout(flush, 50);
        } else if (cached && cached.version === 0) {
          // Aangemaakt zonder verbinding: alsnog opslaan.
          const v = await saveTrip(cached.trip, 0);
          server.current = { trip: cached.trip, version: v ?? 1 };
          setStatus("opgeslagen");
        } else {
          setStatus("niet-gevonden");
        }
      } catch {
        if (!stop) setStatus(cached ? "offline" : "niet-gevonden");
        if (cached) server.current = cached;
      }
    })();
    return () => {
      stop = true;
    };
  }, [id, flush]);

  // Wijzigingen van reisgenoten binnenhalen: elke paar seconden, en meteen als je terugkomt in de app.
  useEffect(() => {
    if (!online) return;
    const iv = setInterval(() => {
      if (document.visibilityState === "visible") refresh();
    }, 6000);
    const onVis = () => document.visibilityState === "visible" && refresh();
    document.addEventListener("visibilitychange", onVis);
    return () => {
      clearInterval(iv);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, [refresh]);

  // Niets kwijtraken bij wegklikken.
  useEffect(() => () => void flush(), [flush]);

  return { trip, status, update };
}
