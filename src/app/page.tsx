import React from "react";
import Link from "next/link";
import { ArrowRight, ExternalLink, Newspaper, ShoppingBag, Trophy, Users } from "lucide-react";
import { getNewsPosts, getTournaments } from "@/lib/data";
import { SOCIAL_LINKS } from "@/lib/seed-data";
import { StatCounter } from "@/components/StatCounter";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [tournaments, news] = await Promise.all([getTournaments(), getNewsPosts(3)]);
  const featuredTournaments = tournaments.filter((t) => t.is_featured === 1).slice(0, 4);

  const tickerItems = [
    { name: "Detty Royale", result: "Champions" },
    { name: "Nigerian Free Fire Pro (NFL)", result: "Champions" },
    { name: "OGR Series 2 Arc 1", result: "198 Pts · Winners" },
    { name: "FFWS Africa Grand Finals", result: "Top 3 · First in Nigeria" },
    { name: "FF Clash Cup Nigeria", result: "Champions" },
    { name: "The Development League", result: "Champions" },
    { name: "Elite Central Esports", result: "Winners" },
  ];

  return (
    <div>
      {/* ========================= HERO FULL-BLEED ========================= */}
      <section className="relative overflow-hidden border-b border-white/10 bg-[#060608]">
        <div className="pointer-events-none absolute inset-0">
          <img
            src="/images/hero-bg-players.jpg"
            alt=""
            aria-hidden="true"
            className="h-full w-full object-cover object-[50%_25%] opacity-40 brightness-75 saturate-110"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#060608]/80 via-[#060608]/50 to-[#060608]" />
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_20%,#060608_95%)]" />
        </div>

        <div className="relative z-10 mx-auto max-w-4xl space-y-6 px-5 py-20 text-center lg:py-28">
          <h1 className="font-display text-[clamp(52px,8vw,96px)] leading-[0.94] text-white drop-shadow-[0_6px_28px_rgba(0,0,0,0.85)]">
            WE DON&apos;T JUST BUILD <br />
            <span className="text-[#ffc300] drop-shadow-[0_0_28px_rgba(255,195,0,0.3)]">
              CHAMPIONS.
            </span>
          </h1>

          <p className="mx-auto max-w-2xl text-base leading-relaxed text-[#cfd3df] sm:text-lg">
            Berserk Generation empowers African youth through competitive esports, streetwear,
            technology, and creative culture. Born in competition in 2023 and built into a
            movement.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/merch"
              className="btn-esports font-hud inline-flex items-center gap-2 bg-[#ffc300] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-[#141006] hover:bg-[#ff5a2c] hover:text-white transition-colors"
            >
              <ShoppingBag className="h-4 w-4" />
              <span>Shop Official Merch</span>
            </Link>
            <Link
              href="/roster"
              className="font-hud inline-flex items-center gap-2 rounded-lg border border-white/20 bg-[#060608]/70 px-6 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-white backdrop-blur-md hover:border-[#ffc300]/60 hover:text-[#ffc300] transition-colors"
            >
              <Users className="h-4 w-4" />
              <span>Roster &amp; Creators</span>
            </Link>
            <Link
              href="/news"
              className="font-hud inline-flex items-center gap-1.5 px-3 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-[#ffc300] hover:text-[#ff5a2c] transition-colors"
            >
              <span>Latest News</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mx-auto grid max-w-3xl grid-cols-2 gap-2.5 pt-4 text-left sm:grid-cols-4">
            {[
              { label: "Detty Royale", tag: "Champions" },
              { label: "Nigeria Free Fire Pro", tag: "Champions" },
              { label: "FF Clash Cup", tag: "1st Place" },
              { label: "FFWS Africa", tag: "Top 3" },
            ].map((item) => (
              <Link
                key={item.label}
                href="/gallery#achievements"
                className="rounded-xl border border-white/15 bg-[#060608]/75 px-3.5 py-2.5 backdrop-blur-md hover:border-[#ffc300]/60 transition-colors"
              >
                <span className="font-hud block text-[10px] font-bold uppercase tracking-[0.12em] text-[#ffc300]">
                  {item.tag}
                </span>
                <span className="mt-0.5 block truncate text-xs font-semibold text-white">
                  {item.label}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ========================= TICKER ========================= */}
      <div className="overflow-hidden border-b border-white/10 bg-[#0b0c10] py-3">
        <div className="marquee-track gap-10">
          {[...tickerItems, ...tickerItems].map((item, idx) => (
            <div
              key={`${item.name}-${idx}`}
              className="font-hud flex items-center gap-3 whitespace-nowrap text-xs uppercase tracking-[0.14em] text-[#9fa3b0]"
            >
              <Trophy className="h-3.5 w-3.5 text-[#ffc300]" />
              <span className="font-bold text-white">{item.name}</span>
              <span className="text-[#ff5a2c]">/</span>
              <span className="text-[#ffc300]">{item.result}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ========================= BY THE NUMBERS ========================= */}
      <section className="mx-auto max-w-[1220px] px-5 py-14 lg:py-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-hud text-xs font-bold uppercase tracking-[0.2em] text-[#ffc300]">
              By The Numbers
            </span>
            <h2 className="font-display mt-1.5 text-4xl text-white sm:text-5xl">
              BUILT ON A <span className="text-[#ffc300]">CHAMPIONSHIP</span> LEGACY
            </h2>
          </div>
          <Link
            href="/about"
            className="font-hud inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#ffc300] hover:text-white transition-colors"
          >
            <span>Read Our Story</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {[
            { label: "Prize Winnings", target: 20, prefix: "$", suffix: "K+" },
            { label: "Community Members", target: 10000, suffix: "+" },
            { label: "Monthly Engagements", target: 1.5, decimals: 1, suffix: "M+" },
            { label: "Major Awards", target: 5, suffix: "+" },
          ].map((stat) => (
            <div
              key={stat.label}
              className="tactical-panel relative overflow-hidden rounded-2xl p-6 text-center"
            >
              <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-[#ffc300]/70 to-transparent" />
              <div className="font-hud text-3xl font-bold text-[#ffc300] sm:text-4xl">
                <StatCounter
                  target={stat.target}
                  prefix={stat.prefix}
                  suffix={stat.suffix}
                  decimals={stat.decimals}
                />
              </div>
              <div className="font-hud mt-2 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#9fa3b0]">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ========================= 4 HEADLINE TOURNAMENTS ========================= */}
      <section className="border-y border-white/10 bg-[#0b0c10] py-14 lg:py-16">
        <div className="mx-auto max-w-[1220px] px-5">
          <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="font-hud text-xs font-bold uppercase tracking-[0.2em] text-[#ff5a2c]">
                Competitive Milestones
              </span>
              <h2 className="font-display mt-1.5 text-4xl text-white sm:text-5xl">
                HEADLINE <span className="text-[#ffc300]">TOURNAMENTS</span>
              </h2>
            </div>
            <Link
              href="/gallery#achievements"
              className="font-hud inline-flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2.5 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:border-[#ffc300] hover:text-[#ffc300] transition-colors"
            >
              <span>Full Tournament Record</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
            {featuredTournaments.map((t) => (
              <article key={t.id} className="tactical-panel flex flex-col overflow-hidden rounded-2xl">
                <div className="aspect-[16/10] w-full overflow-hidden bg-[#15171e]">
                  <img
                    src={t.image_url ?? "/images/hero-detty-royale.jpg"}
                    alt={t.name}
                    loading="lazy"
                    className="h-full w-full object-cover object-top transition-transform duration-500 hover:scale-105"
                  />
                </div>
                <div className="flex flex-1 flex-col justify-between p-5">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-hud text-[11px] font-bold uppercase tracking-[0.14em] text-[#ffc300]">
                        {t.placement}
                      </span>
                      <span className="font-hud text-[11px] text-[#666a76]">{t.year}</span>
                    </div>
                    <h3 className="mt-2.5 text-lg font-bold text-white">{t.name}</h3>
                    <p className="mt-1.5 text-xs leading-relaxed text-[#9fa3b0]">
                      {t.notes ?? `${t.game} · ${t.prize ?? t.placement}`}
                    </p>
                  </div>
                  <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
                    <span className="font-hud text-[11px] font-semibold uppercase text-[#ff5a2c]">
                      {t.prize ?? t.game}
                    </span>
                    {t.proof_url ? (
                      <a
                        href={t.proof_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-hud inline-flex items-center gap-1 text-[11px] font-bold uppercase text-[#ffc300] hover:underline"
                      >
                        <span>Watch</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    ) : (
                      <span className="font-hud text-[10px] uppercase tracking-[0.12em] text-[#666a76]">
                        Verified
                      </span>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* ========================= LATEST NEWS ========================= */}
      <section className="mx-auto max-w-[1220px] px-5 py-14 lg:py-16">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-hud inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-[#ffc300]">
              <Newspaper className="h-3.5 w-3.5" />
              Blog &amp; News
            </span>
            <h2 className="font-display mt-1.5 text-4xl text-white sm:text-5xl">
              LATEST <span className="text-[#ffc300]">DISPATCHES</span>
            </h2>
          </div>
          <Link
            href="/news"
            className="font-hud inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#ffc300] hover:text-white transition-colors"
          >
            <span>All News &amp; Articles</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {news.map((post) => (
            <Link
              key={post.slug}
              href={`/news/${post.slug}`}
              className="tactical-panel group flex flex-col overflow-hidden rounded-2xl"
            >
              <div className="aspect-[16/10] w-full overflow-hidden bg-[#15171e]">
                <img
                  src={post.cover_image ?? "/images/story-berserk-up.jpg"}
                  alt={post.title}
                  loading="lazy"
                  className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-hud font-bold uppercase tracking-[0.14em] text-[#ff5a2c]">
                      {post.category}
                    </span>
                    <span className="text-[#666a76]">
                      {new Date(post.published_at).toLocaleDateString("en-NG", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })}
                    </span>
                  </div>
                  <h3 className="mt-2.5 text-lg font-bold leading-snug text-white group-hover:text-[#ffc300] transition-colors">
                    {post.title}
                  </h3>
                  <p className="mt-2 line-clamp-2 text-sm text-[#9fa3b0]">{post.excerpt}</p>
                </div>
                <span className="font-hud mt-4 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#ffc300]">
                  <span>Read Story</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ========================= INVITATION & COMMUNITY CLOSING ========================= */}
      <section id="tournament-invite" className="border-t border-white/10 bg-[#0b0c10] py-14 lg:py-16">
        <div className="mx-auto max-w-[1220px] space-y-10 px-5">
          <div className="tactical-panel grid items-center gap-8 rounded-2xl p-6 sm:p-8 lg:grid-cols-[1.1fr_0.9fr]">
            <div className="space-y-4">
              <span className="font-hud text-xs font-bold uppercase tracking-[0.2em] text-[#ff5a2c]">
                Tournament Invitation
              </span>
              <h2 className="font-display text-4xl text-white sm:text-5xl">
                INVITE BERSERK <span className="text-[#ffc300]">TO COMPETE</span>
              </h2>
              <p className="text-sm leading-relaxed text-[#9fa3b0] sm:text-base">
                Running a tournament or looking for a championship-caliber African esports roster?
                Berserk Generation brings proven titles and a high-energy fanbase to every stage.
              </p>
              <div className="flex flex-wrap gap-3 pt-1">
                <a
                  href="mailto:generationberserk@gmail.com"
                  className="btn-esports font-hud inline-flex items-center gap-2 bg-[#ffc300] px-6 py-3 text-xs font-bold uppercase tracking-[0.14em] text-[#141006] hover:bg-[#ff5a2c] hover:text-white transition-colors"
                >
                  Send An Invitation
                </a>
                <Link
                  href="/gallery#achievements"
                  className="font-hud inline-flex items-center gap-2 rounded-lg border border-white/15 px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:border-[#ffc300] hover:text-[#ffc300] transition-colors"
                >
                  See Our Results
                </Link>
              </div>
            </div>
            <div className="overflow-hidden rounded-xl border border-white/10 bg-[#15171e]">
              <img
                src="/images/invite-jersey.jpg"
                alt="Berserk Generation Official Esports Jersey"
                loading="lazy"
                className="aspect-[16/10] w-full object-cover"
              />
            </div>
          </div>

          <div
            id="join"
            className="flex flex-col items-center justify-between gap-6 rounded-2xl border border-[#ffc300]/25 bg-gradient-to-r from-[#ffc300]/[0.06] via-[#0e0f13] to-[#ff5a2c]/[0.06] px-6 py-8 text-center lg:flex-row lg:text-left"
          >
            <div>
              <span className="font-hud text-[11px] font-bold uppercase tracking-[0.2em] text-[#ffc300]">
                Join The Movement
              </span>
              <h3 className="font-display mt-1 text-3xl text-white sm:text-4xl">
                JOIN <span className="text-[#ffc300]">BERSERK GENERATION</span>
              </h3>
              <p className="mt-1 text-sm text-[#9fa3b0]">
                Connect with players, creators, and fans on WhatsApp &amp; Discord.
              </p>
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              <a
                href={SOCIAL_LINKS.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-esports font-hud bg-[#ffc300] px-6 py-3 text-xs font-bold uppercase tracking-[0.14em] text-[#141006] hover:bg-[#ff5a2c] hover:text-white transition-colors"
              >
                Join WhatsApp
              </a>
              <a
                href={SOCIAL_LINKS.discord}
                target="_blank"
                rel="noopener noreferrer"
                className="font-hud rounded-lg border border-white/15 bg-white/[0.04] px-6 py-3 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:border-[#ffc300] hover:text-[#ffc300] transition-colors"
              >
                Join Discord
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
