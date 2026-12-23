import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Globe, Target, Users } from "lucide-react";
import { CORE_STAFF, SOCIAL_LINKS } from "@/lib/seed-data";

export const metadata: Metadata = {
  title: "About & Core Team",
  description:
    "The story, history, mission, vision, and leadership behind Berserk Generation, Nigeria's championship esports and youth lifestyle organization.",
};

const TIMELINE = [
  {
    year: "2023",
    title: "Origins Under Top Rated Esports",
    body: "MACIEN helped form the roster that captured Infinix Gaming Masters 2023 (Clash Cup) in Lagos and made history winning Gamr X2 ($15,000 prize pool) in back-to-back LAN triumphs.",
  },
  {
    year: "2024",
    title: "TR Supreme Dominance",
    body: "Defended the Infinix Gaming Masters crown in 2024, placed Top 3 at Gamr X3 and Cade 2024, and claimed multiple African Cyber Gaming League (ACGL) championships.",
  },
  {
    year: "2025",
    title: "3 Crowns Partnership & Pro League",
    body: "Represented 3 Crowns Esports as its Free Fire division and secured 2nd place in the Nigeria Free Fire Pro League (NFL) 2025.",
  },
  {
    year: "2026",
    title: "Berserk Generation Launches",
    body: "After winning the $6,000 Free Fire Clash Cup Nigeria (first Sub-Saharan African team to lift an official Garena Free Fire title), Berserk Generation launched independently, winning DECA Cup 2026, Detty Royale, and becoming the first Nigerian team in FFWS Africa Top 3.",
  },
];

export default function AboutPage() {
  return (
    <div>
      {/* Hero */}
      <section className="border-b border-white/10 hero-atmosphere py-14 lg:py-16">
        <div className="mx-auto max-w-[1220px] px-5 text-center">
          <span className="font-hud block text-xs font-bold uppercase tracking-[0.22em] text-[#ffc300]">
            Our Organization
          </span>
          <h1 className="font-display mt-4 text-5xl text-white sm:text-7xl">
            ABOUT <span className="text-[#ffc300]">BERSERK GENERATION</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-relaxed text-[#9fa3b0]">
            A Nigerian esports and gaming lifestyle organization built on a championship legacy:
            our story, our leadership, and our mission for African youth culture.
          </p>
        </div>
      </section>

      {/* Story */}
      <section className="mx-auto max-w-3xl space-y-5 px-5 py-16 text-center">
        <span className="font-hud block text-xs font-bold uppercase tracking-[0.2em] text-[#ffc300]">
          Our Story
        </span>
        <h2 className="font-display text-4xl text-white sm:text-5xl">
          A CHAMPIONSHIP <span className="text-[#ffc300]">LEGACY</span>
        </h2>
        <p className="text-base leading-relaxed text-[#a8acb8]">
          Founded in 2026 by Anyanwu Peter Amarachukwu (MACIEN) on a championship foundation dating
          back to 2023, Berserk Generation brings esports, streetwear, creativity, technology, and
          community together to shape the future of youth culture in Africa.
        </p>
        <p className="text-base leading-relaxed text-[#a8acb8]">
          Every trophy we lift is another step toward proving African talent belongs on the global
          stage.
        </p>
      </section>

      {/* Timeline */}
      <section className="border-y border-white/10 bg-[#0b0c10] py-20">
        <div className="mx-auto max-w-[1220px] px-5">
          <div className="mb-12 text-center">
            <span className="font-hud text-xs font-bold uppercase tracking-[0.2em] text-[#ff5a2c]">
              Our History
            </span>
            <h2 className="font-display mt-2 text-4xl text-white sm:text-5xl">
              THE BERSERK <span className="text-[#ffc300]">TIMELINE</span>
            </h2>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            {TIMELINE.map((item) => (
              <div key={item.year} className="tactical-panel rounded-2xl p-6">
                <span className="font-hud block text-xs font-bold uppercase tracking-[0.18em] text-[#ffc300]">
                  {item.year}
                </span>
                <h3 className="mt-3 text-xl font-bold text-white">{item.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#9fa3b0]">{item.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="mx-auto max-w-[1220px] px-5 py-20">
        <div className="grid gap-6 md:grid-cols-2">
          <div className="tactical-panel rounded-2xl p-8">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[#ffc300]/30 bg-[#ffc300]/10 text-[#ffc300]">
              <Target className="h-6 w-6" />
            </div>
            <h3 className="text-2xl font-bold text-white">Our Mission</h3>
            <p className="mt-3 text-base leading-relaxed text-[#a8acb8]">
              &ldquo;To empower African youth by creating opportunities through esports, gaming,
              fashion, technology, and creative expression.&rdquo;
            </p>
          </div>
          <div className="tactical-panel rounded-2xl p-8">
            <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl border border-[#ff5a2c]/30 bg-[#ff5a2c]/10 text-[#ff5a2c]">
              <Globe className="h-6 w-6" />
            </div>
            <h3 className="text-2xl font-bold text-white">Our Vision</h3>
            <p className="mt-3 text-base leading-relaxed text-[#a8acb8]">
              &ldquo;To build Africa&apos;s leading gaming and youth culture brand.&rdquo;
            </p>
          </div>
        </div>
      </section>

      {/* Core Team (Leadership & Operations ONLY; Players live on /roster) */}
      <section id="core-team" className="border-y border-white/10 bg-[#0b0c10] py-20">
        <div className="mx-auto max-w-[1220px] px-5">
          <div className="mb-12 flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="font-hud text-xs font-bold uppercase tracking-[0.2em] text-[#ffc300]">
                Leadership &amp; Operations
              </span>
              <h2 className="font-display mt-2 text-4xl text-white sm:text-5xl">
                CORE <span className="text-[#ffc300]">TEAM</span>
              </h2>
              <p className="mt-2 max-w-xl text-sm text-[#9fa3b0]">
                The leadership and operations personnel driving Berserk Generation behind every
                championship and drop.
              </p>
            </div>
            <Link
              href="/roster"
              className="btn-esports font-hud inline-flex items-center gap-2 bg-[#ffc300] px-6 py-3 text-xs font-bold uppercase tracking-[0.14em] text-[#141006] hover:bg-[#ff5a2c] hover:text-white transition-colors"
            >
              <Users className="h-4 w-4" />
              <span>View Players, Coaches &amp; Creators</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {CORE_STAFF.map((member) => (
              <div key={member.name} className="tactical-panel rounded-2xl p-4">
                <div className="aspect-square overflow-hidden rounded-xl bg-[#15171e]">
                  <img
                    src={member.image}
                    alt={`${member.name} (${member.role})`}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <h3 className="mt-3 text-base font-bold text-white">{member.name}</h3>
                <p className="mt-0.5 text-xs text-[#9fa3b0]">{member.role}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Join CTA */}
      <section className="mx-auto max-w-[1220px] px-5 py-20 text-center">
        <span className="font-hud text-xs font-bold uppercase tracking-[0.2em] text-[#ff5a2c]">
          Ready To Compete?
        </span>
        <h2 className="font-display mt-2 text-4xl text-white sm:text-5xl">
          SCOUTING THE NEXT <span className="text-[#ffc300]">GENERATION</span>
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-base text-[#9fa3b0]">
          Think you have what it takes to wear the crest as a player, coach, or content creator?
        </p>
        <div className="mt-7 flex flex-wrap justify-center gap-4">
          <a
            href={SOCIAL_LINKS.applyWhatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-esports font-hud bg-[#ffc300] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-[#141006] hover:bg-[#ff5a2c] hover:text-white transition-colors"
          >
            Apply To Join Berserk
          </a>
          <Link
            href="/roster"
            className="font-hud rounded-lg border border-white/15 px-7 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] text-white hover:border-[#ffc300] hover:text-[#ffc300] transition-colors"
          >
            Explore Full Roster
          </Link>
        </div>
      </section>
    </div>
  );
}
