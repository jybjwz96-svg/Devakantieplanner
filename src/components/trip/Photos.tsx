"use client";

import { useRef, useState } from "react";
import { Empty, btn } from "@/components/ui";
import { uploadPhoto } from "@/lib/photos";
import { online, photoUrl } from "@/lib/sync";
import type { Photo } from "@/lib/trip";
import type { TabProps } from "./TripApp";

/** Knop om foto's te kiezen en te uploaden. Geeft de nieuwe foto's terug. */
export function useUpload(tripId: string, notify: (m: string) => void) {
  const [busy, setBusy] = useState(0);
  async function upload(files: FileList | null): Promise<Photo[]> {
    if (!files?.length) return [];
    if (!online) {
      notify("Foto's toevoegen kan alleen met internet.");
      return [];
    }
    const list = Array.from(files).slice(0, 20);
    setBusy(list.length);
    const out: Photo[] = [];
    for (const f of list) {
      try {
        out.push(await uploadPhoto(tripId, f));
      } catch (e) {
        notify(e instanceof Error ? e.message : "Uploaden lukte niet.");
      }
      setBusy((n) => n - 1);
    }
    return out;
  }
  return { upload, busy };
}

export function Photos({ trip, update, notify }: TabProps) {
  const input = useRef<HTMLInputElement>(null);
  const { upload, busy } = useUpload(trip.id, notify);
  const [open, setOpen] = useState<Photo | null>(null);

  async function add(files: FileList | null) {
    const added = await upload(files);
    if (added.length) {
      update((t) => ({ ...t, photos: [...added, ...t.photos].slice(0, 300), coverPhotoId: t.coverPhotoId || added[0].id }));
      notify(added.length === 1 ? "Foto toegevoegd 📸" : `${added.length} foto's toegevoegd 📸`);
    }
    if (input.current) input.current.value = "";
  }

  const linked = (id: string) => trip.activities.find((a) => a.photoId === id);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-2xl font-semibold">Moodboard en herinneringen</h2>
          <p className="mt-1 text-sm text-ink-soft">Inspiratie vooraf, foto&apos;s tijdens de reis. Iedereen met de link kan foto&apos;s toevoegen.</p>
        </div>
        <button type="button" onClick={() => input.current?.click()} disabled={busy > 0} className={btn.primary}>
          {busy ? `Uploaden… (${busy})` : "📸 Foto's toevoegen"}
        </button>
        <input ref={input} type="file" accept="image/*" multiple hidden onChange={(e) => add(e.target.files)} />
      </div>

      {trip.photos.length === 0 ? (
        <Empty emoji="🖼️" title="Nog geen foto's" text="Voeg foto's toe van je bestemming, de camping of dingen die je wilt doen. Je eerste foto wordt de omslag van je vakantie.">
          <button type="button" onClick={() => input.current?.click()} className={btn.sea}>
            Eerste foto toevoegen
          </button>
        </Empty>
      ) : (
        <div className="columns-2 gap-3 sm:columns-3 lg:columns-4 [&>*]:mb-3">
          {trip.photos.map((ph, i) => {
            const act = linked(ph.id);
            return (
              <figure
                key={ph.id}
                className={`group relative break-inside-avoid overflow-hidden rounded-2xl bg-white shadow-[var(--shadow-soft)] transition hover:shadow-[var(--shadow-lift)] ${i % 5 === 1 ? "sm:rotate-[0.6deg]" : i % 5 === 3 ? "sm:-rotate-[0.6deg]" : ""}`}
              >
                <button type="button" onClick={() => setOpen(ph)} className="block w-full">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={photoUrl(ph.path)} alt={ph.caption || "Vakantiefoto"} loading="lazy" width={ph.w} height={ph.h} className="h-auto w-full transition duration-500 group-hover:scale-[1.03]" />
                </button>
                {trip.coverPhotoId === ph.id && <span className="absolute left-2 top-2 rounded-full bg-white/90 px-2 py-0.5 text-xs font-semibold">⭐ Omslag</span>}
                {(ph.caption || act) && (
                  <figcaption className="px-3 py-2 text-sm">
                    {ph.caption}
                    {act && <span className="block text-xs text-ink-muted">📍 {act.title}</span>}
                  </figcaption>
                )}
              </figure>
            );
          })}
        </div>
      )}

      {open && <Lightbox photo={open} trip={trip} update={update} onClose={() => setOpen(null)} notify={notify} />}
    </div>
  );
}

function Lightbox({ photo, trip, update, onClose, notify }: { photo: Photo; onClose: () => void } & Pick<TabProps, "trip" | "update" | "notify">) {
  const [caption, setCaption] = useState(photo.caption);
  const save = () => caption !== photo.caption && update((t) => ({ ...t, photos: t.photos.map((p) => (p.id === photo.id ? { ...p, caption: caption.slice(0, 200) } : p)) }));
  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-ink/90 p-4 backdrop-blur" onClick={() => (save(), onClose())}>
      <div className="mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center gap-3" onClick={(e) => e.stopPropagation()}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photoUrl(photo.path)} alt={photo.caption || "Vakantiefoto"} className="max-h-[70dvh] w-full rounded-2xl object-contain" />
        <input value={caption} onChange={(e) => setCaption(e.target.value)} onBlur={save} placeholder="Schrijf er iets bij…" maxLength={200} className="w-full rounded-xl bg-white/10 px-4 py-3 text-white outline-none placeholder:text-white/50 focus:bg-white/15" />
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-ink"
            onClick={() => {
              save();
              update((t) => ({ ...t, coverPhotoId: photo.id }));
              notify("Omslagfoto ingesteld ⭐");
              onClose();
            }}
          >
            ⭐ Als omslag
          </button>
          <button
            type="button"
            className="rounded-full bg-white/15 px-4 py-2 text-sm font-semibold text-white"
            onClick={() => {
              if (!window.confirm("Deze foto verwijderen uit de vakantie?")) return;
              update((t) => ({
                ...t,
                photos: t.photos.filter((p) => p.id !== photo.id),
                coverPhotoId: t.coverPhotoId === photo.id ? "" : t.coverPhotoId,
                activities: t.activities.map((a) => (a.photoId === photo.id ? { ...a, photoId: "" } : a)),
              }));
              onClose();
            }}
          >
            Verwijderen
          </button>
          <button type="button" onClick={() => (save(), onClose())} className="ml-auto rounded-full bg-white/15 px-4 py-2 text-sm font-semibold text-white">
            Sluiten
          </button>
        </div>
        <p className="text-xs text-white/50">Deze foto hoort bij: {trip.name}</p>
      </div>
    </div>
  );
}
