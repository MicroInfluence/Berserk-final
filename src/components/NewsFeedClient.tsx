"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { NewsPost } from "@/lib/seed-data";

export function NewsFeedClient({ posts }: { posts: NewsPost[] }) {
  const categories = useMemo(() => {
    const set = new Set(posts.map((p) => p.category));
    return ["All", ...Array.from(set)];
  }, [posts]);

  const [selected, setSelected] = useState("All");

  const filtered = useMemo(
    () => (selected === "All" ? posts : posts.filter((p) => p.category === selected)),
    [posts, selected]
  );

  const [featured, ...rest] = filtered;

  return (
    <div>
      <div className="mb-10 flex flex-wrap gap-2 border-b border-white/10 pb-4">
        {categories.map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => setSelected(cat)}
            className={`font-hud rounded-lg border px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] transition-colors ${
              selected === cat
                ? "border-[#ffc300] bg-[#ffc300] text-[#141006]"
                : "border-white/10 bg-white/[0.03] text-[#a8acb8] hover:border-white/30 hover:text-white"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {featured && (
        <Link
          href={`/news/${featured.slug}`}
          className="tactical-panel group mb-10 grid overflow-hidden rounded-2xl lg:grid-cols-[1.15fr_1fr]"
        >
          <div className="aspect-[16/10] w-full overflow-hidden bg-[#15171e] lg:aspect-auto">
            <img
              src={featured.cover_image ?? "/images/hero-detty-royale.jpg"}
              alt={featured.title}
              className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
            />
          </div>
          <div className="flex flex-col justify-center p-7 lg:p-10">
            <div className="flex items-center gap-3 text-xs">
              <span className="font-hud text-[11px] font-bold uppercase tracking-[0.14em] text-[#ffc300]">
                {featured.category}
              </span>
              <span className="text-[#666a76]">·</span>
              <span className="text-[#666a76]">
                {new Date(featured.published_at).toLocaleDateString("en-NG", {
                  month: "long",
                  day: "numeric",
                  year: "numeric",
                })}
              </span>
            </div>
            <h2 className="font-display mt-4 text-3xl text-white group-hover:text-[#ffc300] sm:text-5xl transition-colors">
              {featured.title}
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#a8acb8] sm:text-base">
              {featured.excerpt}
            </p>
            <span className="font-hud mt-6 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#ffc300]">
              <span>Read Full Story</span>
              <ArrowRight className="h-4 w-4" />
            </span>
          </div>
        </Link>
      )}

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {rest.map((post) => (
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
            <div className="flex flex-1 flex-col justify-between p-6">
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
                <h3 className="mt-2.5 text-lg font-bold text-white group-hover:text-[#ffc300] transition-colors">
                  {post.title}
                </h3>
                <p className="mt-2 line-clamp-3 text-sm text-[#9fa3b0]">{post.excerpt}</p>
              </div>
              <span className="font-hud mt-4 inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#ffc300]">
                <span>Read Article</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
