import type { Metadata } from "next";
import { getNewsPosts } from "@/lib/data";
import { NewsFeedClient } from "@/components/NewsFeedClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Blog & News",
  description:
    "Latest tournament dispatches, championship stories, roster news, and merch drops from Berserk Generation.",
};

export default async function NewsPage() {
  const posts = await getNewsPosts(50);

  return (
    <div>
      <section className="border-b border-white/10 hero-atmosphere py-14 lg:py-16">
        <div className="mx-auto max-w-[1220px] px-5 text-center">
          <span className="font-hud block text-xs font-bold uppercase tracking-[0.22em] text-[#ffc300]">
            Official Editorial
          </span>
          <h1 className="font-display mt-4 text-5xl text-white sm:text-7xl">
            BLOG &amp; <span className="text-[#ffc300]">NEWS</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-[#9fa3b0]">
            Match recaps, championship milestones, organization announcements, and apparel drops.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1220px] px-5 py-16">
        <NewsFeedClient posts={posts} />
      </section>
    </div>
  );
}
