import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Calendar, User } from "lucide-react";
import { getNewsBySlug, getNewsPosts } from "@/lib/data";
import { sanitizeSafeUrl } from "@/lib/sanitize";

export const dynamic = "force-dynamic";

type ArticleBlock =
  | { type: "heading"; text: string }
  | { type: "image"; src: string; alt: string; portrait: boolean }
  | { type: "blockquote"; paragraphs: string[]; attribution?: string }
  | { type: "list"; items: string[] }
  | { type: "callout"; text: string }
  | { type: "paragraph"; text: string };

function parseArticleContent(raw: string): ArticleBlock[] {
  const normalized = raw.replace(/\\n/g, "\n");
  const chunks = normalized
    .split(/\n\s*\n/)
    .map((chunk) => chunk.trim())
    .filter(Boolean);

  const blocks: ArticleBlock[] = [];

  for (let i = 0; i < chunks.length; i += 1) {
    const chunk = chunks[i];

    if (chunk.startsWith("## ")) {
      blocks.push({ type: "heading", text: chunk.slice(3).trim() });
      continue;
    }

    const imageMatch = chunk.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
    if (imageMatch) {
      const rawAlt = imageMatch[1].trim();
      const rawUrl = imageMatch[2].trim();
      const safeUrl = sanitizeSafeUrl(rawUrl);
      if (safeUrl) {
        const isPortrait = rawAlt.endsWith("|portrait");
        const cleanAlt = isPortrait ? rawAlt.slice(0, -"|portrait".length).trim() : rawAlt;
        blocks.push({
          type: "image",
          src: safeUrl,
          alt: cleanAlt,
          portrait: isPortrait,
        });
      }
      continue;
    }

    if (chunk.startsWith("> ")) {
      const quoteParagraphs: string[] = [];
      let attribution: string | undefined;

      while (i < chunks.length && chunks[i].startsWith("> ")) {
        const lineText = chunks[i]
          .split("\n")
          .map((line) => line.replace(/^>\s?/, "").trim())
          .join("\n")
          .trim();

        if (lineText.startsWith("~ ")) {
          attribution = lineText.slice(2).trim();
        } else if (lineText.startsWith("-- ")) {
          attribution = lineText.slice(3).trim();
        } else if (lineText) {
          quoteParagraphs.push(lineText);
        }
        i += 1;
      }
      i -= 1;

      if (quoteParagraphs.length > 0 || attribution) {
        blocks.push({ type: "blockquote", paragraphs: quoteParagraphs, attribution });
      }
      continue;
    }

    const lines = chunk.split("\n").map((line) => line.trim());
    if (lines.length > 0 && lines.every((line) => line.startsWith("- "))) {
      blocks.push({
        type: "list",
        items: lines.map((line) => line.slice(2).trim()).filter(Boolean),
      });
      continue;
    }

    if (chunk.startsWith("**") && chunk.endsWith("**") && chunk.length > 4) {
      blocks.push({ type: "callout", text: chunk.slice(2, -2).trim() });
      continue;
    }

    blocks.push({ type: "paragraph", text: chunk });
  }

  return blocks;
}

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
  const blocks = parseArticleContent(post.content);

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
            className="max-h-[560px] w-full object-cover object-top"
          />
        </div>
      )}

      <div className="mt-8 space-y-5 text-base leading-relaxed text-[#cfd3df]">
        {blocks.map((block, idx) => {
          if (block.type === "heading") {
            return (
              <h2
                key={idx}
                className="font-display pt-5 text-3xl leading-tight text-white sm:text-4xl"
              >
                {block.text}
              </h2>
            );
          }

          if (block.type === "image") {
            return (
              <figure
                key={idx}
                className={block.portrait ? "my-7 mx-auto max-w-[460px]" : "my-7 w-full"}
              >
                <div className="overflow-hidden rounded-2xl border border-white/10 bg-[#15171e]">
                  <img
                    src={block.src}
                    alt={block.alt}
                    loading="lazy"
                    className="h-auto w-full object-cover"
                  />
                </div>
                {block.alt && (
                  <figcaption className="mt-2.5 text-center text-xs text-[#9fa3b0]">
                    {block.alt}
                  </figcaption>
                )}
              </figure>
            );
          }

          if (block.type === "blockquote") {
            return (
              <blockquote
                key={idx}
                className="my-7 space-y-4 rounded-r-2xl border-l-2 border-[#ffc300] bg-white/[0.03] px-6 py-6 text-[#e4e7f0] sm:px-8"
              >
                {block.paragraphs.map((p, pIdx) => (
                  <p key={pIdx} className="leading-relaxed">
                    {p}
                  </p>
                ))}
                {block.attribution && (
                  <footer className="font-hud text-xs font-bold uppercase tracking-[0.14em] text-[#ffc300] not-italic">
                    {block.attribution}
                  </footer>
                )}
              </blockquote>
            );
          }

          if (block.type === "list") {
            return (
              <ul key={idx} className="list-disc space-y-2 pl-6 text-[#cfd3df]">
                {block.items.map((item, itemIdx) => (
                  <li key={itemIdx}>{item}</li>
                ))}
              </ul>
            );
          }

          if (block.type === "callout") {
            return (
              <p
                key={idx}
                className="font-hud text-sm font-bold uppercase tracking-[0.14em] text-[#ffc300]"
              >
                {block.text}
              </p>
            );
          }

          return (
            <p key={idx} className="whitespace-pre-line">
              {block.text}
            </p>
          );
        })}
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
