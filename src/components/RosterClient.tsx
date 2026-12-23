"use client";

import React, { useMemo, useState } from "react";
import { ExternalLink, Users } from "lucide-react";
import type { RosterMember } from "@/lib/seed-data";

const TABS = [
  { id: "all", label: "All Talent" },
  { id: "player", label: "Players" },
  { id: "coach", label: "Coaches & Analysts" },
  { id: "creator", label: "Creators & Influencers" },
] as const;

function hasProperPhoto(m: RosterMember): boolean {
  return Boolean(m.image_url && m.image_url !== "/images/logo.png");
}

function formatCategoryLabel(category: string): string {
  if (category === "player_coach") return "Player & Coach";
  return category;
}

export function RosterClient({ members }: { members: RosterMember[] }) {
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]["id"]>("all");

  const counts = useMemo(
    () => ({
      all: members.length,
      player: members.filter((m) => m.category === "player" || m.category === "player_coach").length,
      coach: members.filter((m) => m.category === "coach" || m.category === "player_coach").length,
      creator: members.filter((m) => m.category === "creator").length,
    }),
    [members]
  );

  const visible = useMemo(() => {
    const filtered =
      activeTab === "all"
        ? members
        : activeTab === "player"
          ? members.filter((m) => m.category === "player" || m.category === "player_coach")
          : activeTab === "coach"
            ? members.filter((m) => m.category === "coach" || m.category === "player_coach")
            : members.filter((m) => m.category === activeTab);

    return [...filtered].sort((a, b) => {
      const aHasPhoto = hasProperPhoto(a) ? 0 : 1;
      const bHasPhoto = hasProperPhoto(b) ? 0 : 1;
      if (aHasPhoto !== bHasPhoto) return aHasPhoto - bHasPhoto;
      return a.sort_order - b.sort_order;
    });
  }, [members, activeTab]);

  return (
    <div>
      <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-4">
        <div className="flex flex-wrap gap-2">
          {TABS.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`font-hud inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-xs font-bold uppercase tracking-[0.12em] transition-all ${
                  active
                    ? "border-[#ffc300] bg-[#ffc300] text-[#141006]"
                    : "border-white/10 bg-white/[0.03] text-[#a8acb8] hover:border-white/30 hover:text-white"
                }`}
              >
                <span>{tab.label}</span>
                <span className={active ? "text-[#141006]/70" : "text-[#666a76]"}>
                  ({counts[tab.id]})
                </span>
              </button>
            );
          })}
        </div>
        <div className="font-hud inline-flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-[#666a76]">
          <Users className="h-4 w-4 text-[#ffc300]" />
          <span>{visible.length} Active Profiles</span>
        </div>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {visible.map((m) => (
          <article key={m.id} className="tactical-panel flex flex-col rounded-2xl p-4">
            <div className="aspect-square overflow-hidden rounded-xl bg-[#15171e]">
              <img
                src={m.image_url ?? "/images/logo.png"}
                alt={`${m.ign}, ${m.role}`}
                loading="lazy"
                className="h-full w-full object-cover object-top"
              />
            </div>

            <div className="mt-4 flex flex-1 flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 text-[11px]">
                  <span className="font-hud font-semibold uppercase tracking-[0.14em] text-[#ff5a2c]">
                    {m.game}
                  </span>
                  <span className="font-hud font-bold uppercase tracking-[0.12em] text-[#ffc300]">
                    {formatCategoryLabel(m.category)}
                  </span>
                </div>
                <h3 className="mt-1.5 text-xl font-bold text-white">{m.ign}</h3>
                <p className="text-xs font-medium text-[#9fa3b0]">
                  {m.name} · {m.role}
                </p>
                {m.quote && (
                  <p className="mt-3 border-l-2 border-[#ffc300]/40 pl-3 text-xs italic leading-relaxed text-[#8d92a0]">
                    &ldquo;{m.quote}&rdquo;
                  </p>
                )}
              </div>

              {m.social_url && (
                <a
                  href={m.social_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-hud mt-4 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#ffc300] hover:text-white transition-colors"
                >
                  <span>Follow Profile</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
