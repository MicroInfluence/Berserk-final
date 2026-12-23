"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FileText, Menu, ShoppingBag, X } from "lucide-react";
import { useCart } from "./CartContext";
import { SOCIAL_LINKS } from "@/lib/seed-data";

const NAV_ITEMS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/roster", label: "Roster" },
  { href: "/news", label: "News" },
  { href: "/gallery", label: "Gallery" },
  { href: "/merch", label: "Merch" },
];

export function Navbar() {
  const pathname = usePathname();
  const { totalCount } = useCart();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!open) {
      document.body.style.overflow = "";
      return;
    }
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <>
      <header
        className={`sticky top-0 z-[100] border-b transition-colors duration-200 ${
          scrolled || open
            ? "border-white/10 bg-[#060608]/95 backdrop-blur-xl"
            : "border-white/5 bg-[#060608]/80 backdrop-blur-md"
        }`}
      >
        <div className="mx-auto flex h-[76px] max-w-[1220px] items-center justify-between gap-4 px-5">
          <Link href="/" onClick={() => setOpen(false)} className="flex items-center gap-3 group">
            <div className="relative h-11 w-11 shrink-0 overflow-hidden rounded-full border border-[#ffc300]/50 bg-black/60 p-0.5 shadow-[0_0_20px_rgba(255,195,0,0.22)]">
              <img
                src="/images/logo.png"
                alt="Berserk Generation Crest"
                className="h-full w-full rounded-full object-contain"
              />
            </div>
            <div className="leading-none">
              <span className="font-display block text-2xl tracking-wider text-white group-hover:text-[#ffc300] transition-colors">
                BERSERK
              </span>
              <span className="font-hud block text-[9px] font-semibold uppercase tracking-[0.22em] text-[#8d92a0]">
                GENERATION · ESPORTS
              </span>
            </div>
          </Link>

          <nav className="hidden lg:flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] p-1">
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`font-hud rounded-md px-4 py-2 text-[11px] font-semibold uppercase tracking-[0.12em] transition-all ${
                    active
                      ? "bg-[#ffc300] text-[#110d04]"
                      : "text-[#a4a8b5] hover:bg-white/[0.06] hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>

          <div className="hidden lg:flex items-center gap-2.5">
            <Link
              href="/merch#cart"
              className="font-hud inline-flex items-center gap-2 rounded-lg border border-white/15 bg-white/[0.04] px-4 py-2.5 text-[11px] font-semibold uppercase tracking-[0.1em] text-white hover:border-[#ffc300]/60 hover:text-[#ffc300] transition-colors"
            >
              <ShoppingBag className="h-3.5 w-3.5" />
              <span>Cart{totalCount > 0 ? ` (${totalCount})` : ""}</span>
            </Link>
            <a
              href="/documents/berserk-generation-proposal.pdf"
              target="_blank"
              rel="noopener noreferrer"
              className="btn-esports font-hud inline-flex items-center gap-1.5 bg-[#ffc300] px-5 py-2.5 text-[11px] font-bold uppercase tracking-[0.1em] text-[#141006] hover:bg-[#ff5a2c] hover:text-white transition-colors"
            >
              <FileText className="h-3.5 w-3.5" />
              <span>Proposal PDF</span>
            </a>
          </div>

          <div className="relative z-[110] flex items-center gap-2 lg:hidden">
            <Link
              href="/merch#cart"
              onClick={() => setOpen(false)}
              aria-label="Merch Cart"
              className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-white"
            >
              <ShoppingBag className="h-4 w-4" />
              {totalCount > 0 && (
                <span className="font-hud absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded bg-[#ffc300] px-1 text-[10px] font-bold text-[#141006]">
                  {totalCount}
                </span>
              )}
            </Link>
            <button
              type="button"
              onClick={() => setOpen((prev) => !prev)}
              aria-label={open ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={open}
              aria-controls="mobile-nav-drawer"
              className="relative z-[110] flex h-10 w-10 cursor-pointer touch-manipulation select-none items-center justify-center rounded-lg border border-white/15 bg-white/[0.06] text-[#ffc300] hover:border-[#ffc300]"
            >
              {open ? (
                <X className="pointer-events-none h-5 w-5" />
              ) : (
                <Menu className="pointer-events-none h-5 w-5" />
              )}
            </button>
          </div>
        </div>
      </header>

      {open && (
        <div
          id="mobile-nav-drawer"
          className="fixed inset-x-0 top-[76px] bottom-0 z-[95] overflow-y-auto border-t border-white/10 bg-[#060608]/98 px-5 py-6 backdrop-blur-xl lg:hidden"
        >
          <nav className="flex flex-col gap-1.5">
            {NAV_ITEMS.map((item) => {
              const active =
                item.href === "/" ? pathname === "/" : pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className={`font-hud rounded-lg px-4 py-3.5 text-xs font-semibold uppercase tracking-[0.14em] ${
                    active
                      ? "bg-[#ffc300] text-[#141006]"
                      : "text-[#c0c4cf] hover:bg-white/[0.05] hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
            <a
              href="/documents/berserk-generation-proposal.pdf"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="font-hud mt-3 inline-flex items-center justify-center gap-2 rounded-lg bg-[#ffc300] px-4 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-[#141006]"
            >
              <FileText className="h-4 w-4" />
              Proposal PDF
            </a>

            <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/10 pt-4">
              {[
                { label: "Instagram", href: SOCIAL_LINKS.instagram },
                { label: "TikTok", href: SOCIAL_LINKS.tiktok },
                { label: "X", href: SOCIAL_LINKS.x },
                { label: "WhatsApp", href: SOCIAL_LINKS.whatsapp },
                { label: "Discord", href: SOCIAL_LINKS.discord },
              ].map((s) => (
                <a
                  key={s.label}
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setOpen(false)}
                  className="font-hud rounded-lg border border-white/10 px-3 py-2 text-[10px] font-semibold uppercase tracking-[0.12em] text-[#9fa3b0] hover:border-[#ffc300] hover:text-[#ffc300]"
                >
                  {s.label}
                </a>
              ))}
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
