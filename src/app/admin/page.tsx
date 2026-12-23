"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Lock,
  LogOut,
  Newspaper,
  Package,
  Pencil,
  ShieldCheck,
  Trash2,
  Trophy,
  Upload,
  Users,
  X,
} from "lucide-react";
import { formatNgn } from "@/lib/store-catalog";

interface AdminUser {
  email: string;
  name: string;
}

interface OrderLineItem {
  name: string;
  quantity: number;
  size: string | null;
  lineTotalNgn: number;
  sleevesTotal?: number;
}

interface OrderRow {
  id: number;
  order_code: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  delivery_address: string;
  delivery_state: string;
  items_json: string;
  subtotal_ngn: number;
  shipping_ngn: number;
  total_ngn: number;
  status: string;
  receipt_key: string | null;
  transfer_reference: string | null;
  admin_note: string | null;
  created_at: string;
}

interface NewsRow {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  cover_image: string | null;
  author: string;
  featured: number;
  status: string;
  published_at: string;
}

interface TournamentRow {
  id: number;
  name: string;
  game: string;
  placement: string;
  tier: string;
  year: string;
  prize: string | null;
  proof_url: string | null;
  image_url: string | null;
  is_featured: number;
  notes: string | null;
}

interface RosterRow {
  id: number;
  name: string;
  ign: string;
  category: string;
  game: string;
  role: string;
  image_url: string | null;
}

const ORDER_FILTERS = [
  { id: "all", label: "All" },
  { id: "awaiting_verification", label: "Awaiting Verification" },
  { id: "pending_transfer", label: "Pending Transfer" },
  { id: "paid", label: "Paid" },
  { id: "shipped", label: "Shipped" },
  { id: "declined", label: "Declined" },
] as const;

const DEFAULT_NEWS_FORM = {
  title: "",
  excerpt: "",
  content: "",
  category: "Tournaments",
  coverImage: "/images/hero-detty-royale.jpg",
  author: "Berserk Editorial",
  featured: false,
  status: "published" as "published" | "draft",
};

const DEFAULT_TOURNAMENT_FORM = {
  name: "",
  game: "Free Fire",
  placement: "1st Place",
  tier: "gold" as "gold" | "silver" | "bronze" | "finalist",
  year: "2026",
  prize: "",
  proofUrl: "",
  notes: "",
  isFeatured: false,
};

function parseOrderItems(itemsJson: string): OrderLineItem[] {
  try {
    const parsed = JSON.parse(itemsJson) as OrderLineItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export default function AdminPage() {
  const [user, setUser] = useState<AdminUser | null>(null);
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState<string | null>(null);

  const [tab, setTab] = useState<"orders" | "news" | "tournaments" | "roster" | "account">("orders");
  const [orderFilter, setOrderFilter] = useState<(typeof ORDER_FILTERS)[number]["id"]>("all");
  const [orders, setOrders] = useState<OrderRow[]>([]);
  const [posts, setPosts] = useState<NewsRow[]>([]);
  const [tournaments, setTournaments] = useState<TournamentRow[]>([]);
  const [members, setMembers] = useState<RosterRow[]>([]);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);

  const [editingNewsId, setEditingNewsId] = useState<number | null>(null);
  const [newsForm, setNewsForm] = useState(DEFAULT_NEWS_FORM);
  const [uploadingCover, setUploadingCover] = useState(false);

  const [editingTournamentId, setEditingTournamentId] = useState<number | null>(null);
  const [tForm, setTForm] = useState(DEFAULT_TOURNAMENT_FORM);

  const [rForm, setRForm] = useState({
    name: "",
    ign: "",
    category: "player" as "player" | "coach" | "creator" | "player_coach",
    game: "Free Fire",
    role: "",
    quote: "",
    imageUrl: "/images/logo.png",
    socialUrl: "",
  });
  const [uploadingRosterImg, setUploadingRosterImg] = useState(false);
  const [pwForm, setPwForm] = useState({ currentPassword: "", newPassword: "" });

  const loadAll = async () => {
    const [oRes, nRes, tRes, rRes] = await Promise.all([
      fetch("/api/admin/orders"),
      fetch("/api/admin/news"),
      fetch("/api/admin/tournaments"),
      fetch("/api/admin/roster"),
    ]);
    if (oRes.ok) setOrders(((await oRes.json()) as { orders: OrderRow[] }).orders);
    if (nRes.ok) setPosts(((await nRes.json()) as { posts: NewsRow[] }).posts);
    if (tRes.ok) setTournaments(((await tRes.json()) as { tournaments: TournamentRow[] }).tournaments);
    if (rRes.ok) setMembers(((await rRes.json()) as { members: RosterRow[] }).members);
  };

  useEffect(() => {
    fetch("/api/auth/me")
      .then(async (res) => {
        if (res.ok) {
          const data = (await res.json()) as { user: AdminUser };
          setUser(data.user);
          await loadAll();
        }
      })
      .finally(() => setChecking(false));
  }, []);

  const orderCounts = useMemo(() => {
    const counts: Record<string, number> = { all: orders.length };
    for (const f of ORDER_FILTERS) {
      if (f.id !== "all") {
        counts[f.id] = orders.filter((o) => o.status === f.id).length;
      }
    }
    return counts;
  }, [orders]);

  const filteredOrders = useMemo(
    () => (orderFilter === "all" ? orders : orders.filter((o) => o.status === orderFilter)),
    [orders, orderFilter]
  );

  const uploadAdminImage = async (file: File): Promise<string | null> => {
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = (await res.json()) as { ok?: boolean; url?: string; error?: string };
    if (!res.ok || !data.url) {
      setStatusMsg(data.error ?? "Image upload failed.");
      return null;
    }
    setStatusMsg("Image uploaded to R2 storage.");
    return data.url;
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = (await res.json()) as { user?: AdminUser; error?: string };
    if (!res.ok || !data.user) {
      setLoginError(data.error ?? "Login failed.");
      return;
    }
    setUser(data.user);
    await loadAll();
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
  };

  const updateOrderStatus = async (id: number, status: string) => {
    const note = window.prompt("Optional note for customer / internal record:") ?? "";
    const res = await fetch(`/api/admin/orders/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, adminNote: note }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setStatusMsg(data.error ?? "Failed to update order.");
      return;
    }
    setStatusMsg(`Order updated to ${status}.`);
    await loadAll();
  };

  const saveNews = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingNewsId ? `/api/admin/news/${editingNewsId}` : "/api/admin/news";
    const method = editingNewsId ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newsForm),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setStatusMsg(data.error ?? "Failed to save article.");
      return;
    }
    setStatusMsg(editingNewsId ? "News article updated." : "News article saved.");
    setEditingNewsId(null);
    setNewsForm(DEFAULT_NEWS_FORM);
    await loadAll();
  };

  const startEditNews = (p: NewsRow) => {
    setEditingNewsId(p.id);
    setNewsForm({
      title: p.title,
      excerpt: p.excerpt,
      content: p.content,
      category: p.category,
      coverImage: p.cover_image ?? "",
      author: p.author,
      featured: p.featured === 1,
      status: p.status === "draft" ? "draft" : "published",
    });
    setStatusMsg(`Editing article: ${p.title}`);
  };

  const deleteNews = async (id: number) => {
    if (!window.confirm("Delete this news article?")) return;
    await fetch(`/api/admin/news/${id}`, { method: "DELETE" });
    if (editingNewsId === id) {
      setEditingNewsId(null);
      setNewsForm(DEFAULT_NEWS_FORM);
    }
    await loadAll();
  };

  const saveTournament = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editingTournamentId
      ? `/api/admin/tournaments/${editingTournamentId}`
      : "/api/admin/tournaments";
    const method = editingTournamentId ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...tForm,
        prize: tForm.prize.trim() || (editingTournamentId ? null : undefined),
        proofUrl: tForm.proofUrl.trim() || (editingTournamentId ? null : undefined),
        notes: tForm.notes.trim() || (editingTournamentId ? null : undefined),
      }),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setStatusMsg(data.error ?? "Failed to save tournament.");
      return;
    }
    setStatusMsg(editingTournamentId ? "Tournament updated." : "Tournament added.");
    setEditingTournamentId(null);
    setTForm(DEFAULT_TOURNAMENT_FORM);
    await loadAll();
  };

  const startEditTournament = (t: TournamentRow) => {
    setEditingTournamentId(t.id);
    setTForm({
      name: t.name,
      game: t.game,
      placement: t.placement,
      tier: (["gold", "silver", "bronze", "finalist"].includes(t.tier)
        ? t.tier
        : "gold") as "gold" | "silver" | "bronze" | "finalist",
      year: t.year,
      prize: t.prize ?? "",
      proofUrl: t.proof_url ?? "",
      notes: t.notes ?? "",
      isFeatured: t.is_featured === 1,
    });
    setStatusMsg(`Editing tournament: ${t.name}`);
  };

  const deleteTournament = async (id: number) => {
    if (!window.confirm("Delete this tournament record?")) return;
    await fetch(`/api/admin/tournaments/${id}`, { method: "DELETE" });
    if (editingTournamentId === id) {
      setEditingTournamentId(null);
      setTForm(DEFAULT_TOURNAMENT_FORM);
    }
    await loadAll();
  };

  const createRosterMember = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/admin/roster", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(rForm),
    });
    const data = (await res.json()) as { error?: string };
    if (!res.ok) {
      setStatusMsg(data.error ?? "Failed to add roster profile.");
      return;
    }
    setRForm({
      name: "",
      ign: "",
      category: "player",
      game: "Free Fire",
      role: "",
      quote: "",
      imageUrl: "/images/logo.png",
      socialUrl: "",
    });
    setStatusMsg("Roster member added.");
    await loadAll();
  };

  const deleteRosterMember = async (id: number) => {
    if (!window.confirm("Remove this roster profile?")) return;
    await fetch(`/api/admin/roster/${id}`, { method: "DELETE" });
    await loadAll();
  };

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/auth/password", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(pwForm),
    });
    const data = (await res.json()) as { ok?: boolean; error?: string };
    setStatusMsg(res.ok ? "Password updated." : data.error ?? "Update failed.");
    if (res.ok) setPwForm({ currentPassword: "", newPassword: "" });
  };

  if (checking) {
    return (
      <div className="mx-auto max-w-md px-5 py-24 text-center text-sm text-[#9fa3b0]">
        Checking admin session...
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md px-5 py-20">
        <form onSubmit={handleLogin} className="tactical-panel space-y-5 rounded-2xl p-7">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#ffc300]/15 text-[#ffc300]">
              <Lock className="h-5 w-5" />
            </div>
            <div>
              <span className="font-hud text-[10px] font-bold uppercase tracking-[0.16em] text-[#ffc300]">
                Operations Portal
              </span>
              <h1 className="font-display text-3xl text-white">ADMIN SIGN IN</h1>
            </div>
          </div>

          <div>
            <label className="font-hud mb-1 block text-[11px] font-bold uppercase tracking-[0.12em] text-[#9fa3b0]">
              Admin Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#ffc300]"
            />
          </div>

          <div>
            <label className="font-hud mb-1 block text-[11px] font-bold uppercase tracking-[0.12em] text-[#9fa3b0]">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#ffc300]"
            />
          </div>

          {loginError && <p className="text-sm text-rose-400">{loginError}</p>}

          <button
            type="submit"
            className="btn-esports font-hud w-full bg-[#ffc300] py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-[#141006]"
          >
            Sign In
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1220px] px-5 py-12">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
        <div>
          <span className="font-hud text-xs font-bold uppercase tracking-[0.18em] text-[#ffc300]">
            Berserk Operations
          </span>
          <h1 className="font-display mt-1 text-4xl text-white">ADMIN DASHBOARD</h1>
          <p className="text-xs text-[#9fa3b0]">Signed in as {user.email}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="font-hud inline-flex items-center gap-2 rounded-lg border border-white/15 px-4 py-2 text-xs font-semibold uppercase text-white hover:border-rose-400 hover:text-rose-300"
        >
          <LogOut className="h-4 w-4" />
          <span>Sign Out</span>
        </button>
      </div>

      {statusMsg && (
        <div className="mb-6 flex items-center justify-between gap-3 rounded-lg border border-[#ffc300]/35 bg-[#ffc300]/10 px-4 py-3 text-sm text-[#ffe38a]">
          <span>{statusMsg}</span>
          <button
            type="button"
            onClick={() => setStatusMsg(null)}
            aria-label="Dismiss notice"
            className="text-[#ffe38a]/70 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="mb-8 flex flex-wrap gap-2">
        {[
          { id: "orders", label: "Orders", icon: Package },
          { id: "news", label: "Blog & News", icon: Newspaper },
          { id: "tournaments", label: "Tournaments", icon: Trophy },
          { id: "roster", label: "Roster", icon: Users },
          { id: "account", label: "Password", icon: ShieldCheck },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={`font-hud inline-flex items-center gap-2 rounded-lg border px-4 py-2 text-xs font-bold uppercase tracking-[0.12em] ${
                active
                  ? "border-[#ffc300] bg-[#ffc300] text-[#141006]"
                  : "border-white/15 bg-white/[0.03] text-[#a8acb8]"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {tab === "orders" && (
        <div className="space-y-5">
          <div className="flex flex-wrap gap-2 border-b border-white/10 pb-4">
            {ORDER_FILTERS.map((f) => {
              const active = orderFilter === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setOrderFilter(f.id)}
                  className={`font-hud rounded-lg border px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.1em] ${
                    active
                      ? "border-[#ffc300] bg-[#ffc300] text-[#141006]"
                      : "border-white/10 bg-white/[0.03] text-[#a8acb8] hover:border-white/25"
                  }`}
                >
                  {f.label} ({orderCounts[f.id] ?? 0})
                </button>
              );
            })}
          </div>

          {filteredOrders.length === 0 ? (
            <p className="text-sm text-[#9fa3b0]">No orders matching this filter.</p>
          ) : (
            filteredOrders.map((o) => {
              const lineItems = parseOrderItems(o.items_json);
              return (
                <div key={o.id} className="tactical-panel space-y-4 rounded-2xl p-5">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <span className="font-hud text-sm font-bold text-[#ffc300]">
                        {o.order_code} · {formatNgn(o.total_ngn)}
                      </span>
                      <div className="mt-1 text-sm font-semibold text-white">
                        {o.customer_name} ({o.customer_phone})
                      </div>
                      <div className="text-xs text-[#9fa3b0]">
                        {o.customer_email} · {o.delivery_address}, {o.delivery_state}
                      </div>
                      {o.transfer_reference && (
                        <div className="mt-1 text-xs text-[#cfd3df]">
                          Transfer Ref: {o.transfer_reference}
                        </div>
                      )}
                      {o.admin_note && (
                        <div className="mt-1 text-xs text-[#ffe38a]">Note: {o.admin_note}</div>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-hud text-[11px] font-bold uppercase tracking-[0.12em] text-[#ffc300]">
                        {o.status.replace("_", " ")}
                      </span>
                      {o.receipt_key && (
                        <a
                          href={`/api/media/${o.receipt_key}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-hud rounded-lg border border-[#ffc300]/50 px-3 py-1.5 text-[11px] font-bold uppercase text-[#ffc300]"
                        >
                          View Receipt
                        </a>
                      )}
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(o.id, "paid")}
                        className="font-hud rounded-lg bg-emerald-500 px-3 py-1.5 text-[11px] font-bold uppercase text-black"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(o.id, "shipped")}
                        className="font-hud rounded-lg bg-[#ffc300] px-3 py-1.5 text-[11px] font-bold uppercase text-black"
                      >
                        Shipped
                      </button>
                      <button
                        type="button"
                        onClick={() => updateOrderStatus(o.id, "declined")}
                        className="font-hud rounded-lg bg-rose-500/80 px-3 py-1.5 text-[11px] font-bold uppercase text-white"
                      >
                        Decline
                      </button>
                    </div>
                  </div>

                  {lineItems.length > 0 && (
                    <div className="space-y-1 border-t border-white/10 pt-3 text-xs text-[#cfd3df]">
                      {lineItems.map((item, idx) => (
                        <div key={idx} className="flex justify-between gap-2">
                          <span>
                            {item.name} × {item.quantity}
                            {item.size ? ` (Size ${item.size})` : ""}
                            {item.sleevesTotal ? ` (${item.sleevesTotal} sleeves)` : ""}
                          </span>
                          <span className="font-hud text-[#ffc300]">
                            {formatNgn(item.lineTotalNgn)}
                          </span>
                        </div>
                      ))}
                      <div className="flex justify-between text-[#9fa3b0]">
                        <span>Shipping</span>
                        <span>{formatNgn(o.shipping_ngn)}</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === "news" && (
        <div className="grid gap-8 lg:grid-cols-2">
          <form onSubmit={saveNews} className="tactical-panel space-y-4 rounded-2xl p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-2xl text-white">
                {editingNewsId ? "EDIT ARTICLE" : "PUBLISH ARTICLE"}
              </h2>
              {editingNewsId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingNewsId(null);
                    setNewsForm(DEFAULT_NEWS_FORM);
                  }}
                  className="font-hud text-xs font-bold uppercase text-[#9fa3b0] hover:text-white"
                >
                  Cancel
                </button>
              )}
            </div>

            <input
              type="text"
              required
              placeholder="Headline"
              value={newsForm.title}
              onChange={(e) => setNewsForm({ ...newsForm, title: e.target.value })}
              className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white"
            />
            <div className="grid grid-cols-3 gap-3">
              <input
                type="text"
                required
                placeholder="Category"
                value={newsForm.category}
                onChange={(e) => setNewsForm({ ...newsForm, category: e.target.value })}
                className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white"
              />
              <input
                type="text"
                required
                placeholder="Author"
                value={newsForm.author}
                onChange={(e) => setNewsForm({ ...newsForm, author: e.target.value })}
                className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white"
              />
              <select
                value={newsForm.status}
                onChange={(e) =>
                  setNewsForm({
                    ...newsForm,
                    status: e.target.value as "published" | "draft",
                  })
                }
                className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white"
              >
                <option value="published">Published</option>
                <option value="draft">Draft</option>
              </select>
            </div>

            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  placeholder="Cover image path (/images/... or /api/media/...)"
                  value={newsForm.coverImage}
                  onChange={(e) => setNewsForm({ ...newsForm, coverImage: e.target.value })}
                  className="flex-1 rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white"
                />
                <label className="font-hud inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-[11px] font-bold uppercase text-[#ffc300] hover:border-[#ffc300]">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{uploadingCover ? "Uploading..." : "Upload Image"}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    className="hidden"
                    disabled={uploadingCover}
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setUploadingCover(true);
                      const uploadedUrl = await uploadAdminImage(file);
                      if (uploadedUrl) {
                        setNewsForm((prev) => ({ ...prev, coverImage: uploadedUrl }));
                      }
                      setUploadingCover(false);
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
              {newsForm.coverImage && (
                <img
                  src={newsForm.coverImage}
                  alt="Article cover preview"
                  className="h-28 w-44 rounded-lg border border-white/10 object-cover"
                />
              )}
            </div>

            <textarea
              rows={2}
              required
              placeholder="Short excerpt"
              value={newsForm.excerpt}
              onChange={(e) => setNewsForm({ ...newsForm, excerpt: e.target.value })}
              className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white"
            />
            <textarea
              rows={5}
              required
              placeholder="Article body"
              value={newsForm.content}
              onChange={(e) => setNewsForm({ ...newsForm, content: e.target.value })}
              className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white"
            />
            <label className="flex items-center gap-2 text-xs text-[#9fa3b0]">
              <input
                type="checkbox"
                checked={newsForm.featured}
                onChange={(e) => setNewsForm({ ...newsForm, featured: e.target.checked })}
              />
              Feature as lead story
            </label>
            <button
              type="submit"
              className="btn-esports font-hud bg-[#ffc300] px-6 py-3 text-xs font-bold uppercase text-[#141006]"
            >
              {editingNewsId ? "Save Changes" : "Publish Post"}
            </button>
          </form>

          <div className="space-y-3">
            {posts.map((p) => (
              <div
                key={p.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0e0f13] p-4"
              >
                <div>
                  <span className="font-hud text-[10px] font-bold uppercase text-[#ff5a2c]">
                    {p.category} · {p.status}
                  </span>
                  <div className="text-sm font-bold text-white">{p.title}</div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => startEditNews(p)}
                    aria-label="Edit article"
                    className="text-[#9fa3b0] hover:text-[#ffc300]"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteNews(p.id)}
                    aria-label="Delete article"
                    className="text-[#666a76] hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "tournaments" && (
        <div className="grid gap-8 lg:grid-cols-2">
          <form onSubmit={saveTournament} className="tactical-panel space-y-4 rounded-2xl p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="font-display text-2xl text-white">
                {editingTournamentId ? "EDIT TOURNAMENT RECORD" : "ADD TOURNAMENT RECORD"}
              </h2>
              {editingTournamentId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingTournamentId(null);
                    setTForm(DEFAULT_TOURNAMENT_FORM);
                  }}
                  className="font-hud text-xs font-bold uppercase text-[#9fa3b0] hover:text-white"
                >
                  Cancel
                </button>
              )}
            </div>

            <input
              type="text"
              required
              placeholder="Tournament name"
              value={tForm.name}
              onChange={(e) => setTForm({ ...tForm, name: e.target.value })}
              className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white"
            />
            <div className="grid grid-cols-3 gap-3">
              <input
                type="text"
                required
                placeholder="Game"
                value={tForm.game}
                onChange={(e) => setTForm({ ...tForm, game: e.target.value })}
                className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white"
              />
              <input
                type="text"
                required
                placeholder="Placement"
                value={tForm.placement}
                onChange={(e) => setTForm({ ...tForm, placement: e.target.value })}
                className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white"
              />
              <input
                type="text"
                required
                placeholder="Year"
                value={tForm.year}
                onChange={(e) => setTForm({ ...tForm, year: e.target.value })}
                className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <select
                value={tForm.tier}
                onChange={(e) =>
                  setTForm({
                    ...tForm,
                    tier: e.target.value as "gold" | "silver" | "bronze" | "finalist",
                  })
                }
                className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white"
              >
                <option value="gold">Gold (1st / Champion)</option>
                <option value="silver">Silver (2nd)</option>
                <option value="bronze">Bronze (3rd)</option>
                <option value="finalist">Finalist</option>
              </select>
              <input
                type="text"
                placeholder="Prize / Points (optional)"
                value={tForm.prize}
                onChange={(e) => setTForm({ ...tForm, prize: e.target.value })}
                className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <input
              type="url"
              placeholder="Broadcast / proof URL (https://...)"
              value={tForm.proofUrl}
              onChange={(e) => setTForm({ ...tForm, proofUrl: e.target.value })}
              className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white"
            />
            <textarea
              rows={2}
              placeholder="Short notes (optional)"
              value={tForm.notes}
              onChange={(e) => setTForm({ ...tForm, notes: e.target.value })}
              className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white"
            />
            <label className="flex items-center gap-2 text-xs text-[#9fa3b0]">
              <input
                type="checkbox"
                checked={tForm.isFeatured}
                onChange={(e) => setTForm({ ...tForm, isFeatured: e.target.checked })}
              />
              Feature in headline spotlight
            </label>
            <button
              type="submit"
              className="btn-esports font-hud bg-[#ffc300] px-6 py-3 text-xs font-bold uppercase text-[#141006]"
            >
              {editingTournamentId ? "Save Changes" : "Add Tournament"}
            </button>
          </form>

          <div className="space-y-2.5">
            {tournaments.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0e0f13] p-4"
              >
                <div>
                  <span className="font-hud text-[10px] font-bold uppercase text-[#ffc300]">
                    {t.year} · {t.placement}
                  </span>
                  <div className="text-sm font-bold text-white">{t.name}</div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => startEditTournament(t)}
                    aria-label="Edit tournament"
                    className="text-[#9fa3b0] hover:text-[#ffc300]"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteTournament(t.id)}
                    aria-label="Delete tournament"
                    className="text-[#666a76] hover:text-rose-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "roster" && (
        <div className="grid gap-8 lg:grid-cols-2">
          <form onSubmit={createRosterMember} className="tactical-panel space-y-4 rounded-2xl p-6">
            <h2 className="font-display text-2xl text-white">ADD ROSTER PROFILE</h2>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                required
                placeholder="Real Name"
                value={rForm.name}
                onChange={(e) => setRForm({ ...rForm, name: e.target.value })}
                className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white"
              />
              <input
                type="text"
                required
                placeholder="IGN / Handle"
                value={rForm.ign}
                onChange={(e) => setRForm({ ...rForm, ign: e.target.value })}
                className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div className="grid grid-cols-3 gap-3">
              <select
                value={rForm.category}
                onChange={(e) =>
                  setRForm({
                    ...rForm,
                    category: e.target.value as "player" | "coach" | "creator" | "player_coach",
                  })
                }
                className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white"
              >
                <option value="player">Player</option>
                <option value="coach">Coach</option>
                <option value="player_coach">Player &amp; Coach</option>
                <option value="creator">Creator / Influencer</option>
              </select>
              <input
                type="text"
                required
                placeholder="Game / Platform"
                value={rForm.game}
                onChange={(e) => setRForm({ ...rForm, game: e.target.value })}
                className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white"
              />
              <input
                type="text"
                required
                placeholder="Role"
                value={rForm.role}
                onChange={(e) => setRForm({ ...rForm, role: e.target.value })}
                className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  placeholder="Photo path (/images/... or /api/media/...)"
                  value={rForm.imageUrl}
                  onChange={(e) => setRForm({ ...rForm, imageUrl: e.target.value })}
                  className="flex-1 rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white"
                />
                <label className="font-hud inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/15 bg-white/[0.04] px-3.5 py-2.5 text-[11px] font-bold uppercase text-[#ffc300] hover:border-[#ffc300]">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{uploadingRosterImg ? "Uploading..." : "Upload Photo"}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    className="hidden"
                    disabled={uploadingRosterImg}
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      setUploadingRosterImg(true);
                      const uploadedUrl = await uploadAdminImage(file);
                      if (uploadedUrl) {
                        setRForm((prev) => ({ ...prev, imageUrl: uploadedUrl }));
                      }
                      setUploadingRosterImg(false);
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>
              {rForm.imageUrl && (
                <img
                  src={rForm.imageUrl}
                  alt="Roster photo preview"
                  className="h-20 w-20 rounded-lg border border-white/10 object-cover"
                />
              )}
            </div>
            <input
              type="text"
              placeholder="Quote (optional)"
              value={rForm.quote}
              onChange={(e) => setRForm({ ...rForm, quote: e.target.value })}
              className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white"
            />
            <button
              type="submit"
              className="btn-esports font-hud bg-[#ffc300] px-6 py-3 text-xs font-bold uppercase text-[#141006]"
            >
              Add Profile
            </button>
          </form>

          <div className="space-y-2.5">
            {members.map((m) => (
              <div
                key={m.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-white/10 bg-[#0e0f13] p-4"
              >
                <div>
                  <span className="font-hud text-[10px] font-bold uppercase text-[#ff5a2c]">
                    {m.category} · {m.game}
                  </span>
                  <div className="text-sm font-bold text-white">
                    {m.ign} ({m.role})
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => deleteRosterMember(m.id)}
                  aria-label="Delete profile"
                  className="text-[#666a76] hover:text-rose-400"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "account" && (
        <form onSubmit={changePassword} className="tactical-panel max-w-md space-y-4 rounded-2xl p-6">
          <h2 className="font-display text-2xl text-white">CHANGE ADMIN PASSWORD</h2>
          <input
            type="password"
            required
            placeholder="Current Password"
            value={pwForm.currentPassword}
            onChange={(e) => setPwForm({ ...pwForm, currentPassword: e.target.value })}
            className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white"
          />
          <input
            type="password"
            required
            minLength={10}
            placeholder="New Password (min 10 chars)"
            value={pwForm.newPassword}
            onChange={(e) => setPwForm({ ...pwForm, newPassword: e.target.value })}
            className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white"
          />
          <button
            type="submit"
            className="btn-esports font-hud bg-[#ffc300] px-6 py-3 text-xs font-bold uppercase text-[#141006]"
          >
            Update Password
          </button>
        </form>
      )}
    </div>
  );
}
