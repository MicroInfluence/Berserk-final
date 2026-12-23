import type { Metadata } from "next";
import { getRosterMembers } from "@/lib/data";
import { SOCIAL_LINKS } from "@/lib/seed-data";
import { RosterClient } from "@/components/RosterClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Players, Coaches & Creators",
  description:
    "Meet Berserk Generation's competitive players, coaching staff, analysts, content creators, and brand influencers.",
};

export default async function RosterPage() {
  const members = await getRosterMembers();

  return (
    <div>
      <section className="border-b border-white/10 hero-atmosphere py-14 lg:py-16">
        <div className="mx-auto max-w-[1220px] px-5 text-center">
          <span className="font-hud block text-xs font-bold uppercase tracking-[0.22em] text-[#ffc300]">
            Competitive &amp; Creator Network
          </span>
          <h1 className="font-display mt-4 text-5xl text-white sm:text-7xl">
            PLAYERS, COACHES &amp; <span className="text-[#ffc300]">CREATORS</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-[#9fa3b0]">
            Filter across Berserk Generation&apos;s competitive athletes, tactical coaching staff,
            and African gaming creators &amp; influencers.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1220px] px-5 py-16">
        <RosterClient members={members} />
      </section>

      <section className="border-t border-white/10 bg-[#0b0c10] py-16 text-center">
        <div className="mx-auto max-w-2xl px-5">
          <h2 className="font-display text-4xl text-white sm:text-5xl">
            WANT TO JOIN THE <span className="text-[#ffc300]">ROSTER?</span>
          </h2>
          <p className="mt-3 text-sm text-[#9fa3b0]">
            Players, coaches, streamers, and creators ready to represent Berserk Generation can
            reach our scouting desk directly.
          </p>
          <a
            href={SOCIAL_LINKS.applyWhatsapp}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-esports font-hud mt-6 inline-block bg-[#ffc300] px-7 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-[#141006] hover:bg-[#ff5a2c] hover:text-white transition-colors"
          >
            Apply To Join Berserk
          </a>
        </div>
      </section>
    </div>
  );
}
