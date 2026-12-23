import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, User } from "lucide-react";
import { getNewsBySlug, getNewsPosts } from "@/lib/data";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = await getNewsBySlug(slug);
  if (!post) {
    return { title: "Article Not Found" };
  }
  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      title: post.title,
      description: post.excerpt,
      images: post.cover_image ? [{ url: post.cover_image }] : undefined,
    },
  };
}

export default async function NewsArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [post, allPosts] = await Promise.all([getNewsBySlug(slug), getNewsPosts(6)]);
  if (!post) {
    notFound();
  }

  const related = allPosts.filter((p) => p.slug !== post.slug).slice(0, 3);
  const paragraphs = post.content.split(/\n\s*\n/).filter(Boolean);

  return (
    <div className="mx-auto max-w-[920px] px-5 py-14">
      <Link
        href="/news"
        className="font-hud inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#ffc300] hover:text-white transition-colors"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Blog &amp; News</span>
      </Link>

      <header className="mt-6 space-y-4">
        <span className="font-hud block text-xs font-bold uppercase tracking-[0.16em] text-[#ffc300]">
          {post.category}
        </span>
        <h1 className="font-display text-4xl leading-[0.98] text-white sm:text-6xl">
          {post.title}
        </h1>
        <div className="flex flex-wrap items-center gap-5 text-xs text-[#9fa3b0]">
          <span className="inline-flex items-center gap-1.5">
            <User className="h-3.5 w-3.5 text-[#ffc300]" />
            {post.author}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-[#ffc300]" />
            {new Date(post.published_at).toLocaleDateString("en-NG", {
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </span>
        </div>
      </header>

      {post.cover_image && (
        <div className="mt-8 overflow-hidden rounded-2xl border border-white/10 bg-[#15171e]">
          <img
            src={post.cover_image}
            alt={post.title}
            className="max-h-[540px] w-full object-cover"
          />
        </div>
      )}

      <div className="mt-8 space-y-5 text-base leading-relaxed text-[#cfd3df]">
        {paragraphs.map((para, idx) => (
          <p key={idx} className="whitespace-pre-line">
            {para}
          </p>
        ))}
      </div>

      {related.length > 0 && (
        <section className="mt-16 border-t border-white/10 pt-10">
          <h2 className="font-display text-3xl text-white">
            MORE FROM <span className="text-[#ffc300]">BERSERK</span>
          </h2>
          <div className="mt-6 grid gap-5 sm:grid-cols-3">
            {related.map((r) => (
              <Link
                key={r.slug}
                href={`/news/${r.slug}`}
                className="tactical-panel rounded-xl p-4"
              >
                <span className="font-hud text-[10px] font-bold uppercase tracking-[0.14em] text-[#ff5a2c]">
                  {r.category}
                </span>
                <h3 className="mt-1.5 text-sm font-bold text-white hover:text-[#ffc300]">
                  {r.title}
                </h3>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
