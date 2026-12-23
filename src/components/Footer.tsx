import React from "react";
import Link from "next/link";
import { SOCIAL_LINKS } from "@/lib/seed-data";

export function Footer() {
  return (
    <footer className="relative border-t border-white/10 bg-[#07080b]">
      <div className="section-hairline" aria-hidden="true" />
      <div className="mx-auto max-w-[1220px] px-5 py-10">
        <div className="grid gap-8 md:grid-cols-3 lg:grid-cols-[1.3fr_1fr_1fr]">
          <div className="space-y-3.5">
            <Link href="/" className="inline-flex items-center gap-3">
              <div className="h-10 w-10 overflow-hidden rounded-full border border-[#ffc300]/50 bg-black/50 p-0.5">
                <img
                  src="/images/logo.png"
                  alt="Berserk Generation logo"
                  className="h-full w-full rounded-full object-contain"
                />
              </div>
              <div className="leading-none">
                <span className="font-display block text-2xl tracking-wider text-white">
                  BERSERK
                </span>
                <span className="font-hud block text-[9px] font-semibold uppercase tracking-[0.22em] text-[#8d92a0]">
                  GENERATION · ESPORTS
                </span>
              </div>
            </Link>
            <p className="max-w-xs text-sm leading-relaxed text-[#9fa3b0]">
              Empowering African youth through esports, streetwear, technology, and culture.
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                { label: "IG", href: SOCIAL_LINKS.instagram, aria: "Instagram" },
                { label: "TT", href: SOCIAL_LINKS.tiktok, aria: "TikTok" },
                { label: "X", href: SOCIAL_LINKS.x, aria: "X" },
                { label: "WA", href: SOCIAL_LINKS.whatsapp, aria: "WhatsApp" },
                { label: "DC", href: SOCIAL_LINKS.discord, aria: "Discord" },
              ].map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={s.aria}
                  className="font-hud flex h-9 w-9 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-[11px] font-bold text-[#9fa3b0] transition-all hover:border-[#ffc300] hover:bg-[#ffc300] hover:text-[#141006]"
                >
                  {s.label}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-hud mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[#666a76]">
              Explore
            </h4>
            <ul className="grid grid-cols-2 gap-x-4 gap-y-2 text-sm text-[#9fa3b0]">
              <li>
                <Link href="/" className="hover:text-[#ffc300] transition-colors">
                  Home
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-[#ffc300] transition-colors">
                  About
                </Link>
              </li>
              <li>
                <Link href="/roster" className="hover:text-[#ffc300] transition-colors">
                  Roster
                </Link>
              </li>
              <li>
                <Link href="/news" className="hover:text-[#ffc300] transition-colors">
                  News
                </Link>
              </li>
              <li>
                <Link href="/gallery" className="hover:text-[#ffc300] transition-colors">
                  Gallery
                </Link>
              </li>
              <li>
                <Link href="/merch" className="hover:text-[#ffc300] transition-colors">
                  Merch
                </Link>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="font-hud mb-3 text-xs font-bold uppercase tracking-[0.16em] text-[#666a76]">
              Contact
            </h4>
            <ul className="space-y-2 text-sm text-[#9fa3b0]">
              <li>
                <a
                  href="mailto:generationberserk@gmail.com"
                  className="hover:text-[#ffc300] transition-colors break-all"
                >
                  generationberserk@gmail.com
                </a>
              </li>
              <li>
                <a href="tel:+2347068307149" className="hover:text-[#ffc300] transition-colors">
                  +234 706 830 7149
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-white/10 pt-5 font-hud text-[11px] uppercase tracking-[0.12em] text-[#666a76]">
          <span>© 2026 Berserk Generation. All rights reserved.</span>
          <span>
            Designed by{" "}
            <a
              href="https://microinfluence.com.ng"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#ffc300] hover:text-white underline-offset-4 hover:underline transition-colors"
            >
              MicroInfluence
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
}
