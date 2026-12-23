"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, CheckCircle2, Clock, Upload } from "lucide-react";
import { formatNgn } from "@/lib/store-catalog";

interface OrderDetail {
  orderCode: string;
  status: string;
  items: Array<{
    name: string;
    quantity: number;
    size: string | null;
    lineTotalNgn: number;
    sleevesTotal?: number;
  }>;
  subtotalNgn: number;
  shippingNgn: number;
  totalNgn: number;
  hasReceipt: boolean;
  transferReference: string | null;
  adminNote: string | null;
  createdAt: string;
  bankDetails?: {
    bankName: string;
    accountNumber: string;
    accountName: string;
  };
}

export default function OrderTrackingPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const [orderCode, setOrderCode] = useState("");
  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [file, setFile] = useState<File | null>(null);
  const [refText, setRefText] = useState("");
  const [uploading, setUploading] = useState(false);

  const loadOrder = async (code: string) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/orders/${code}`);
      const data = (await res.json()) as OrderDetail & { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Order not found.");
        setOrder(null);
      } else {
        setOrder(data);
        setError(null);
      }
    } catch {
      setError("Failed to load order status.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    params.then((p) => {
      const code = p.code.toUpperCase();
      setOrderCode(code);
      loadOrder(code);
    });
  }, [params]);

  const submitReceipt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!orderCode || !file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("receipt", file);
      if (refText.trim()) fd.append("transferReference", refText.trim());
      const res = await fetch(`/api/orders/${orderCode}/receipt`, {
        method: "POST",
        body: fd,
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setError(data.error ?? "Failed to upload receipt.");
      } else {
        await loadOrder(orderCode);
      }
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl px-5 py-16">
      <Link
        href="/merch"
        className="font-hud inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-[#ffc300] hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" />
        <span>Back to Merch Store</span>
      </Link>

      {loading ? (
        <div className="mt-8 rounded-2xl border border-white/10 bg-[#0e0f13] p-8 text-sm text-[#9fa3b0]">
          Loading order {orderCode}...
        </div>
      ) : error ? (
        <div className="mt-8 rounded-2xl border border-rose-500/30 bg-rose-500/10 p-8 text-sm text-rose-300">
          {error}
        </div>
      ) : (
        order && (
          <div className="mt-8 space-y-6 rounded-2xl border border-white/10 bg-[#0e0f13] p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-5">
              <div>
                <span className="font-hud text-[11px] uppercase tracking-[0.16em] text-[#9fa3b0]">
                  Order Reference
                </span>
                <h1 className="font-display text-4xl text-white">{order.orderCode}</h1>
              </div>
              <span className="font-hud inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#ffc300]">
                {order.status === "paid" || order.status === "shipped" ? (
                  <CheckCircle2 className="h-4 w-4" />
                ) : (
                  <Clock className="h-4 w-4" />
                )}
                {order.status.replace("_", " ")}
              </span>
            </div>

            {order.adminNote && (
              <div className="rounded-lg border border-white/10 bg-black/30 p-4 text-sm text-[#cfd3df]">
                <strong>Operations Note:</strong> {order.adminNote}
              </div>
            )}

            <div className="space-y-2.5">
              {order.items.map((item, idx) => (
                <div key={idx} className="flex justify-between text-sm text-[#cfd3df]">
                  <span>
                    {item.name} × {item.quantity}
                    {item.size ? ` (Size ${item.size})` : ""}
                    {item.sleevesTotal ? ` (${item.sleevesTotal} sleeves)` : ""}
                  </span>
                  <span className="font-hud text-[#ffc300]">{formatNgn(item.lineTotalNgn)}</span>
                </div>
              ))}
              <div className="flex justify-between border-t border-white/10 pt-2.5 text-sm text-[#9fa3b0]">
                <span>Shipping</span>
                <span>{formatNgn(order.shippingNgn)}</span>
              </div>
              <div className="flex justify-between font-hud text-lg font-bold text-[#ffc300]">
                <span>Total</span>
                <span>{formatNgn(order.totalNgn)}</span>
              </div>
            </div>

            {order.bankDetails && order.status === "pending_transfer" && (
              <div className="rounded-xl border border-[#ffc300]/30 bg-[#ffc300]/10 p-5 text-sm">
                <p className="font-hud text-xs font-bold uppercase tracking-[0.14em] text-[#ffc300]">
                  Transfer Instructions
                </p>
                <p className="mt-2 text-white">
                  <strong>{order.bankDetails.bankName}</strong> ·{" "}
                  <span className="font-hud text-[#ffc300]">{order.bankDetails.accountNumber}</span>{" "}
                  · {order.bankDetails.accountName}
                </p>
              </div>
            )}

            {order.status !== "paid" && order.status !== "shipped" && (
              <form
                onSubmit={submitReceipt}
                className="space-y-4 border-t border-white/10 pt-6"
              >
                <h2 className="font-display text-2xl text-white">
                  {order.hasReceipt ? "REPLACE PAYMENT RECEIPT" : "UPLOAD PAYMENT RECEIPT"}
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,application/pdf"
                    required
                    onChange={(e) => setFile(e.target.files?.[0] ?? null)}
                    className="block w-full rounded-lg border border-white/15 bg-black/40 p-2.5 text-xs text-white"
                  />
                  <input
                    type="text"
                    maxLength={100}
                    value={refText}
                    onChange={(e) => setRefText(e.target.value)}
                    placeholder="Transfer reference (optional)"
                    className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white"
                  />
                </div>
                <button
                  type="submit"
                  disabled={uploading || !file}
                  className="btn-esports font-hud inline-flex items-center gap-2 bg-[#ffc300] px-6 py-3 text-xs font-bold uppercase tracking-[0.14em] text-[#141006]"
                >
                  <Upload className="h-4 w-4" />
                  <span>{uploading ? "Uploading..." : "Upload Receipt"}</span>
                </button>
              </form>
            )}
          </div>
        )
      )}
    </div>
  );
}
