"use client";

import { db } from "./sync";
import { newId, type Photo } from "./trip";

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
