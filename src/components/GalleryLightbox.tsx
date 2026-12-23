"use client";

import React, { useEffect, useState } from "react";
import { X } from "lucide-react";

export interface GalleryEventItem {
  src: string;
  title: string;
  caption: string;
}

export function GalleryLightbox({ events }: { events: GalleryEventItem[] }) {
  const [selected, setSelected] = useState<GalleryEventItem | null>(null);

  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selected]);

  return (
    <div>
      <div className="columns-2 gap-4 md:columns-3 lg:columns-4">
        {events.map((item) => (
          <button
            key={`${item.src}-${item.title}`}
            type="button"
            onClick={() => setSelected(item)}
            className="tactical-panel group relative mb-4 block w-full break-inside-avoid overflow-hidden rounded-xl text-left"
          >
            <img
              src={item.src}
              alt={`${item.title} (${item.caption})`}
              loading="lazy"
              className="w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
            <div className="bg-gradient-to-t from-black/95 via-black/70 to-transparent p-3.5">
              <strong className="block text-xs font-bold text-white">{item.title}</strong>
              <span className="block text-[11px] text-[#9fa3b0]">{item.caption}</span>
            </div>
          </button>
        ))}
      </div>

      {selected && (
        <div
          role="dialog"
          aria-modal="true"
          onClick={() => setSelected(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-5 backdrop-blur-md"
        >
          <button
            type="button"
            onClick={() => setSelected(null)}
            aria-label="Close preview"
            className="absolute right-6 top-6 flex h-11 w-11 items-center justify-center rounded-full border border-[#ffc300]/60 bg-black/70 text-[#ffc300] hover:bg-[#ffc300] hover:text-[#141006] transition-colors"
          >
            <X className="h-5 w-5" />
          </button>
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-2xl w-full overflow-hidden rounded-2xl border border-[#ffc300]/50 bg-[#0e0f13] shadow-2xl"
          >
            <img
              src={selected.src}
              alt={selected.title}
              className="max-h-[70vh] w-full object-contain bg-black"
            />
            <div className="p-5">
              <h3 className="font-display text-2xl text-white">{selected.title}</h3>
              <p className="mt-1 text-sm text-[#9fa3b0]">{selected.caption}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
