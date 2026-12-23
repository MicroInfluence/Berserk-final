"use client";

import React from "react";
import Link from "next/link";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="mx-auto max-w-xl px-5 py-28 text-center">
      <span className="font-hud text-xs font-bold uppercase tracking-[0.2em] text-[#ff5a2c]">
        Unexpected Error
      </span>
      <h1 className="font-display mt-3 text-5xl text-white">SOMETHING WENT WRONG</h1>
      <p className="mt-3 text-sm text-[#9fa3b0]">
        Try reloading this section or head back to the homepage.
      </p>
      <div className="mt-7 flex justify-center gap-3">
        <button
          type="button"
          onClick={reset}
          className="btn-esports font-hud bg-[#ffc300] px-6 py-3 text-xs font-bold uppercase text-[#141006]"
        >
          Retry
        </button>
        <Link
          href="/"
          className="font-hud rounded-lg border border-white/15 px-6 py-3 text-xs font-semibold uppercase text-white"
        >
          Home
        </Link>
      </div>
    </div>
  );
}
