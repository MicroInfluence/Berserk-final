import type { Metadata } from "next";
import { ExternalLink, Trophy } from "lucide-react";
import { getTournaments } from "@/lib/data";
import { GALLERY_EVENTS, SUPPORTED_GAMES } from "@/lib/seed-data";
import { GalleryLightbox } from "@/components/GalleryLightbox";
import { StatCounter } from "@/components/StatCounter";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Tournaments & Gallery",
  description:
    "Berserk Generation's competitive tournament record, supported titles, career earnings, and arena highlights.",
};

function tierTextClass(tier: string): string {
  if (tier === "gold") {
    return "text-[#ffc300]";
  }
  if (tier === "silver") {
    return "text-[#ff5a2c]";
  }
  if (tier === "finalist") {
    return "text-indigo-300";
  }
  return "text-[#cfd3df]";
}

export default async function GalleryPage() {
  const tournaments = await getTournaments();
  const featured = tournaments.filter((t) => t.is_featured === 1);

  return (
    <div>
      {/* Hero */}
      <section className="border-b border-white/10 hero-atmosphere py-14 lg:py-16">
        <div className="mx-auto max-w-[1220px] px-5 text-center">
          <span className="font-hud block text-xs font-bold uppercase tracking-[0.22em] text-[#ffc300]">
            Competitive Record
          </span>
          <h1 className="font-display mt-4 text-5xl text-white sm:text-7xl">
            TOURNAMENTS &amp; <span className="text-[#ffc300]">GALLERY</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-[#9fa3b0]">
            Headline titles, verified tournament placements, supported games, and moments from
            across African esports stages.
          </p>
        </div>
      </section>

      {/* Supported Games */}
      <section className="mx-auto max-w-[1220px] px-5 py-16">
        <div className="mb-8 text-center">
          <span className="font-hud text-xs font-bold uppercase tracking-[0.2em] text-[#ffc300]">
            Participating Games
          </span>
          <h2 className="font-display mt-2 text-4xl text-white sm:text-5xl">
            GAMES WE <span className="text-[#ffc300]">COMPETE IN</span>
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {SUPPORTED_GAMES.map((g) => (
            <div key={g.name} className="tactical-panel flex flex-col items-center gap-3 rounded-xl p-4">
              <div className="flex h-20 w-full items-center justify-center rounded-lg bg-black/40 p-2">
                <img
                  src={g.image}
                  alt={g.name}
                  loading="lazy"
                  className="max-h-full max-w-full object-contain"
                />
              </div>
              <span className="font-hud text-[11px] font-semibold uppercase tracking-[0.1em] text-[#d5d8e2]">
                {g.name}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Headline 4 Tournaments + Full Record */}
      <section id="achievements" className="border-y border-white/10 bg-[#0b0c10] py-20">
        <div className="mx-auto max-w-[1220px] px-5">
          <div className="mb-10 text-center">
            <span className="font-hud text-xs font-bold uppercase tracking-[0.2em] text-[#ff5a2c]">
              Tournament Record
            </span>
            <h2 className="font-display mt-2 text-4xl text-white sm:text-5xl">
              HEADLINE <span className="text-[#ffc300]">CHAMPIONSHIPS</span>
            </h2>
          </div>

          <div className="mb-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {featured.map((t) => (
              <div key={t.id} className="tactical-panel rounded-2xl p-5">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`font-hud inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.12em] ${tierTextClass(
                      t.tier
                    )}`}
                  >
                    <Trophy className="h-3.5 w-3.5" />
                    {t.placement}
                  </span>
                  <span className="font-hud text-xs text-[#666a76]">{t.year}</span>
                </div>
                <h3 className="mt-3 text-lg font-bold text-white">{t.name}</h3>
                <p className="mt-1 text-xs text-[#9fa3b0]">{t.notes ?? t.game}</p>
                <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3 text-xs">
                  <span className="font-hud font-semibold text-[#ff5a2c]">{t.prize ?? t.game}</span>
                  {t.proof_url ? (
                    <a
                      href={t.proof_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-hud inline-flex items-center gap-1 font-bold uppercase text-[#ffc300] hover:underline"
                    >
                      <span>VOD</span>
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : (
                    <span className="font-hud text-[10px] uppercase text-[#666a76]">
                      Data Pending Link
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#101218]">
            <div className="hidden grid-cols-[1.5fr_120px_140px_110px] gap-4 border-b border-white/10 bg-black/40 px-6 py-3.5 font-hud text-[11px] font-bold uppercase tracking-[0.16em] text-[#666a76] sm:grid">
              <span>Tournament</span>
              <span>Year / Game</span>
              <span>Result</span>
              <span className="text-right">Broadcast</span>
            </div>
            <div className="divide-y divide-white/5">
              {tournaments.map((t) => (
                <div
                  key={t.id}
                  className="grid items-center gap-3 px-6 py-4 transition-colors hover:bg-[#ffc300]/[0.04] sm:grid-cols-[1.5fr_120px_140px_110px]"
                >
                  <div>
                    <div className="font-semibold text-white">{t.name}</div>
                    {t.prize && <div className="text-xs text-[#9fa3b0]">{t.prize}</div>}
                  </div>
                  <div className="font-hud text-xs text-[#9fa3b0]">
                    {t.year} · {t.game}
                  </div>
                  <div>
                    <span
                      className={`font-hud text-xs font-bold uppercase tracking-[0.1em] ${tierTextClass(
                        t.tier
                      )}`}
                    >
                      {t.placement}
                    </span>
                  </div>
                  <div className="sm:text-right">
                    {t.proof_url ? (
                      <a
                        href={t.proof_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-hud inline-flex items-center gap-1.5 text-xs font-bold uppercase text-[#ffc300] hover:text-white"
                      >
                        <span>Watch</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    ) : (
                      <span className="font-hud text-[11px] uppercase text-[#666a76]">
                        Recorded
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Career Earnings */}
      <section className="mx-auto max-w-[1220px] px-5 py-16 text-center">
        <span className="font-hud text-xs font-bold uppercase tracking-[0.2em] text-[#ffc300]">
          Career Earnings
        </span>
        <div className="font-hud mt-2 text-5xl font-bold text-[#ffc300] sm:text-7xl">
          <StatCounter target={20000} prefix="$" suffix="+" />
        </div>
        <div className="font-hud mt-2 text-xs uppercase tracking-[0.2em] text-[#9fa3b0]">
          Total Prize Winnings
        </div>
      </section>

      {/* Event Gallery */}
      <section className="border-t border-white/10 bg-[#0b0c10] py-20">
        <div className="mx-auto max-w-[1220px] px-5">
          <div className="mb-10 text-center">
            <span className="font-hud text-xs font-bold uppercase tracking-[0.2em] text-[#ffc300]">
              Event Gallery
            </span>
            <h2 className="font-display mt-2 text-4xl text-white sm:text-5xl">
              MOMENTS FROM <span className="text-[#ffc300]">THE ARENA</span>
            </h2>
          </div>

          <GalleryLightbox events={GALLERY_EVENTS} />
        </div>
      </section>
    </div>
  );
}
