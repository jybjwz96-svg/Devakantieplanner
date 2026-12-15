"use client";

import { db } from "./sync";
import { newId, type Doc, type Photo } from "./trip";

const MAX = 1600;

/** Foto verkleinen op het apparaat zelf (snel uploaden, weinig opslag) en als JPEG teruggeven. */
async function shrink(file: File): Promise<{ blob: Blob; w: number; h: number }> {
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file);
  } catch {
    throw new Error("Deze foto kan niet worden geopend. Probeer een JPG of PNG.");
  }
  const scale = Math.min(1, MAX / Math.max(bitmap.width, bitmap.height));
  const w = Math.round(bitmap.width * scale);
  const h = Math.round(bitmap.height * scale);
  const canvas = document.createElement("canvas");
  canvas.width = w;
  canvas.height = h;
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, w, h);
  bitmap.close();
  const blob = await new Promise<Blob | null>((res) => canvas.toBlob(res, "image/jpeg", 0.82));
  if (!blob) throw new Error("Deze foto kon niet worden verwerkt.");
  return { blob, w, h };
}

export async function uploadPhoto(tripId: string, file: File): Promise<Photo> {
  if (!file.type.startsWith("image/")) throw new Error("Dit is geen foto.");
  const c = db();
  if (!c) throw new Error("Foto's toevoegen kan alleen met internet.");
  const { blob, w, h } = await shrink(file);
  const id = newId(16);
  const path = `${tripId}/${id}.jpg`;
  const { error } = await c.storage.from("fotos").upload(path, blob, { contentType: "image/jpeg", cacheControl: "31536000", upsert: false });
  if (error) throw new Error("Uploaden lukte niet. Probeer het nog eens.");
  return { id, path, caption: "", w, h };
}

const DOC_TYPES = ["application/pdf", "image/jpeg", "image/png", "image/webp"];

/** Ticket of bevestiging bewaren (PDF of foto, max. 10 MB). */
export async function uploadDocument(tripId: string, file: File, bookingId = ""): Promise<Doc> {
  if (!DOC_TYPES.includes(file.type)) throw new Error("Alleen PDF's en foto's (JPG, PNG) kunnen worden bewaard.");
  if (file.size > 10 * 1024 * 1024) throw new Error("Dit bestand is groter dan 10 MB.");
  const c = db();
  if (!c) throw new Error("Documenten toevoegen kan alleen met internet.");
  const id = newId(16);
  const safe = file.name.normalize("NFKD").replace(/[^\w.-]+/g, "-").replace(/-+/g, "-").slice(-60) || "document";
  const path = `${tripId}/${id}-${safe}`;
  const { error } = await c.storage.from("documenten").upload(path, file, { contentType: file.type, cacheControl: "3600", upsert: false });
  if (error) throw new Error("Uploaden lukte niet. Probeer het nog eens.");
  return { id, path, name: file.name.slice(0, 120), size: file.size, mime: file.type, bookingId };
}
