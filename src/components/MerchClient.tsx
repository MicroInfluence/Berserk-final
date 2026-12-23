"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Check,
  Copy,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  Upload,
} from "lucide-react";
import { useCart } from "./CartContext";
import {
  COMING_SOON,
  formatNgn,
  PRODUCT_BY_ID,
  PRODUCTS,
  SHIPPING_FLAT_NGN,
} from "@/lib/store-catalog";

interface CreatedOrderState {
  orderCode: string;
  subtotalNgn: number;
  shippingNgn: number;
  totalNgn: number;
  bankDetails: {
    bankName: string;
    accountNumber: string;
    accountName: string;
  };
}

export function MerchClient() {
  const {
    items,
    subtotalNgn,
    shippingNgn,
    totalNgn,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const [selectedSize, setSelectedSize] = useState("L");
  const [jerseyQty, setJerseyQty] = useState(1);
  const [sleevesPackQty, setSleevesPackQty] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState<string | null>(null);

  // Checkout state
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryState, setDeliveryState] = useState("Lagos");
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [createdOrder, setCreatedOrder] = useState<CreatedOrderState | null>(null);

  // Receipt upload state
  const [receiptFile, setReceiptFile] = useState<File | null>(null);
  const [transferReference, setTransferReference] = useState("");
  const [uploadingReceipt, setUploadingReceipt] = useState(false);
  const [receiptError, setReceiptError] = useState<string | null>(null);
  const [receiptUploaded, setReceiptUploaded] = useState(false);
  const [copiedAcct, setCopiedAcct] = useState(false);

  const handleAdd = (productId: string, qty: number, size: string | null) => {
    addItem(productId, qty, size);
    setAddedFeedback(productId);
    setTimeout(() => setAddedFeedback(null), 1600);
  };

  const handleCreateOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0) return;
    setSubmittingOrder(true);
    setCheckoutError(null);

    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerEmail,
          customerPhone,
          deliveryAddress,
          deliveryState,
          items,
        }),
      });
      const data = (await res.json()) as CreatedOrderState & { error?: string };
      if (!res.ok) {
        setCheckoutError(data.error ?? "Unable to create order. Check your details.");
        return;
      }
      setCreatedOrder(data);
      clearCart();
    } catch {
      setCheckoutError("Network error while creating order. Please retry.");
    } finally {
      setSubmittingOrder(false);
    }
  };

  const handleUploadReceipt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!createdOrder || !receiptFile) return;
    setUploadingReceipt(true);
    setReceiptError(null);

    try {
      const fd = new FormData();
      fd.append("receipt", receiptFile);
      if (transferReference.trim()) {
        fd.append("transferReference", transferReference.trim());
      }
      const res = await fetch(`/api/orders/${createdOrder.orderCode}/receipt`, {
        method: "POST",
        body: fd,
      });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok) {
        setReceiptError(data.error ?? "Receipt upload failed.");
        return;
      }
      setReceiptUploaded(true);
    } catch {
      setReceiptError("Network error uploading receipt. Please retry.");
    } finally {
      setUploadingReceipt(false);
    }
  };

  const copyAccountNumber = async () => {
    if (!createdOrder) return;
    try {
      await navigator.clipboard.writeText(createdOrder.bankDetails.accountNumber);
      setCopiedAcct(true);
      setTimeout(() => setCopiedAcct(false), 1800);
    } catch {
      // clipboard unsupported
    }
  };

  return (
    <div className="space-y-20">
      {/* Product Cards */}
      <section className="grid gap-8 lg:grid-cols-2">
        {PRODUCTS.map((product) => {
          const isJersey = product.id === "berserk-jersey";
          const qty = isJersey ? jerseyQty : sleevesPackQty;
          const setQty = isJersey ? setJerseyQty : setSleevesPackQty;

          return (
            <div key={product.id} className="tactical-panel flex flex-col rounded-2xl p-6">
              <div className="aspect-square overflow-hidden rounded-xl bg-[#15171e]">
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-full w-full object-cover"
                />
              </div>

              <div className="mt-6 flex flex-1 flex-col justify-between space-y-5">
                <div>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h2 className="text-2xl font-bold text-white">{product.name}</h2>
                    <span className="font-hud text-2xl font-bold text-[#ffc300]">
                      {formatNgn(product.priceNgn)}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-relaxed text-[#9fa3b0]">
                    {product.description}
                  </p>
                  {product.sleevesPerPack && (
                    <div className="mt-3 rounded-lg border border-[#ffc300]/25 bg-[#ffc300]/10 px-3.5 py-2 text-xs text-[#ffe38a]">
                      Minimum order: <strong>1 pack (10 sleeves) = ₦15,000</strong>.{" "}
                      {qty} {qty === 1 ? "pack" : "packs"} ={" "}
                      <strong>{qty * product.sleevesPerPack} sleeves</strong> (
                      {formatNgn(qty * product.priceNgn)}).
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  {product.sizes.length > 0 && (
                    <div>
                      <span className="font-hud mb-2 block text-[11px] font-bold uppercase tracking-[0.14em] text-[#9fa3b0]">
                        Select Size
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {product.sizes.map((size) => (
                          <button
                            key={size}
                            type="button"
                            onClick={() => setSelectedSize(size)}
                            className={`font-hud h-10 min-w-11 rounded-lg border px-3 text-xs font-bold transition-colors ${
                              selectedSize === size
                                ? "border-[#ffc300] bg-[#ffc300] text-[#141006]"
                                : "border-white/15 bg-white/[0.03] text-white hover:border-white/35"
                            }`}
                          >
                            {size}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="inline-flex items-center rounded-lg border border-white/15 bg-white/[0.03]">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => setQty((q) => Math.max(1, q - 1))}
                        className="p-3 text-[#9fa3b0] hover:text-white"
                      >
                        <Minus className="h-4 w-4" />
                      </button>
                      <span className="font-hud min-w-10 text-center text-sm font-bold text-white">
                        {qty}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => setQty((q) => Math.min(20, q + 1))}
                        className="p-3 text-[#9fa3b0] hover:text-white"
                      >
                        <Plus className="h-4 w-4" />
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        handleAdd(product.id, qty, product.sizes.length > 0 ? selectedSize : null)
                      }
                      className="btn-esports font-hud flex flex-1 items-center justify-center gap-2 bg-[#ffc300] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-[#141006] hover:bg-[#ff5a2c] hover:text-white transition-colors"
                    >
                      {addedFeedback === product.id ? (
                        <>
                          <Check className="h-4 w-4" />
                          <span>Added To Cart</span>
                        </>
                      ) : (
                        <>
                          <ShoppingBag className="h-4 w-4" />
                          <span>Add To Cart · {formatNgn(qty * product.priceNgn)}</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {/* Cart & Bank Transfer Checkout */}
      <section id="cart" className="rounded-2xl border border-white/10 bg-[#0b0c10] p-6 sm:p-10">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <span className="font-hud text-xs font-bold uppercase tracking-[0.2em] text-[#ffc300]">
              Direct Bank Transfer Checkout
            </span>
            <h2 className="font-display mt-1 text-4xl text-white">
              YOUR ORDER &amp; <span className="text-[#ffc300]">PAYMENT</span>
            </h2>
          </div>
          <div className="inline-flex items-center gap-2 text-xs text-[#cfd3df]">
            <Truck className="h-4 w-4 text-[#ffc300]" />
            <span>Flat {formatNgn(SHIPPING_FLAT_NGN)} Shipping Per Order</span>
          </div>
        </div>

        {createdOrder ? (
          <div className="space-y-8">
            <div className="rounded-xl border border-[#ffc300]/40 bg-[#ffc300]/10 p-6">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <span className="font-hud text-xs font-bold uppercase tracking-[0.16em] text-[#ffc300]">
                    Order Created: Awaiting Bank Transfer
                  </span>
                  <h3 className="font-display mt-1 text-3xl text-white">
                    Order Code: {createdOrder.orderCode}
                  </h3>
                </div>
                <Link
                  href={`/merch/order/${createdOrder.orderCode}`}
                  className="font-hud rounded-lg border border-[#ffc300]/50 px-4 py-2 text-xs font-bold uppercase text-[#ffc300] hover:bg-[#ffc300] hover:text-[#141006] transition-colors"
                >
                  Open Tracking Page
                </Link>
              </div>

              <div className="mt-6 grid gap-4 rounded-xl border border-white/10 bg-[#0e0f13] p-5 sm:grid-cols-3">
                <div>
                  <span className="font-hud block text-[10px] uppercase tracking-[0.14em] text-[#666a76]">
                    Bank Name
                  </span>
                  <strong className="mt-1 block text-base text-white">
                    {createdOrder.bankDetails.bankName}
                  </strong>
                </div>
                <div>
                  <span className="font-hud block text-[10px] uppercase tracking-[0.14em] text-[#666a76]">
                    Account Number
                  </span>
                  <div className="mt-1 flex items-center gap-2">
                    <strong className="font-hud text-lg text-[#ffc300]">
                      {createdOrder.bankDetails.accountNumber}
                    </strong>
                    <button
                      type="button"
                      onClick={copyAccountNumber}
                      className="rounded border border-white/15 p-1 text-[#9fa3b0] hover:text-white"
                      aria-label="Copy account number"
                    >
                      {copiedAcct ? <Check className="h-3.5 w-3.5 text-[#ffc300]" /> : <Copy className="h-3.5 w-3.5" />}
                    </button>
                  </div>
                </div>
                <div>
                  <span className="font-hud block text-[10px] uppercase tracking-[0.14em] text-[#666a76]">
                    Account Name &amp; Exact Amount
                  </span>
                  <strong className="mt-1 block text-sm text-white">
                    {createdOrder.bankDetails.accountName}
                  </strong>
                  <span className="font-hud text-lg font-bold text-[#ff5a2c]">
                    {formatNgn(createdOrder.totalNgn)}
                  </span>
                </div>
              </div>
            </div>

            {receiptUploaded ? (
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-6 text-emerald-200">
                <h4 className="font-hud text-sm font-bold uppercase tracking-[0.14em]">
                  Receipt Uploaded Successfully
                </h4>
                <p className="mt-2 text-sm">
                  Our team has received your transfer proof for{" "}
                  <strong>{createdOrder.orderCode}</strong> and will confirm dispatch shortly.
                </p>
                <Link
                  href={`/merch/order/${createdOrder.orderCode}`}
                  className="font-hud mt-4 inline-block rounded-lg bg-[#ffc300] px-5 py-2.5 text-xs font-bold uppercase text-[#141006]"
                >
                  Track Order Status
                </Link>
              </div>
            ) : (
              <form
                onSubmit={handleUploadReceipt}
                className="space-y-4 rounded-xl border border-white/10 bg-[#0e0f13] p-6"
              >
                <h4 className="font-display text-2xl text-white">
                  UPLOAD BANK TRANSFER RECEIPT
                </h4>
                <p className="text-sm text-[#9fa3b0]">
                  Include order code <strong>{createdOrder.orderCode}</strong> in your transfer
                  narration, then upload your payment screenshot or PDF receipt (max 3 MB).
                </p>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="font-hud mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-[#9fa3b0]">
                      Transfer Receipt (JPG, PNG, WebP, PDF)
                    </label>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,application/pdf"
                      required
                      onChange={(e) => setReceiptFile(e.target.files?.[0] ?? null)}
                      className="block w-full rounded-lg border border-white/15 bg-black/40 p-2.5 text-xs text-white file:mr-3 file:rounded file:border-0 file:bg-[#ffc300] file:px-3 file:py-1.5 file:font-bold file:text-[#141006]"
                    />
                  </div>
                  <div>
                    <label className="font-hud mb-1.5 block text-[11px] font-bold uppercase tracking-[0.12em] text-[#9fa3b0]">
                      Sender Name / Bank Reference (Optional)
                    </label>
                    <input
                      type="text"
                      maxLength={100}
                      value={transferReference}
                      onChange={(e) => setTransferReference(e.target.value)}
                      placeholder="e.g. GTBank / John Doe"
                      className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#ffc300]"
                    />
                  </div>
                </div>

                {receiptError && <p className="text-sm text-rose-400">{receiptError}</p>}

                <button
                  type="submit"
                  disabled={uploadingReceipt || !receiptFile}
                  className="btn-esports font-hud inline-flex items-center gap-2 bg-[#ffc300] px-6 py-3.5 text-xs font-bold uppercase tracking-[0.14em] text-[#141006] disabled:opacity-50"
                >
                  <Upload className="h-4 w-4" />
                  <span>{uploadingReceipt ? "Uploading..." : "Submit Payment Receipt"}</span>
                </button>
              </form>
            )}
          </div>
        ) : items.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-sm text-[#9fa3b0]">
              Your cart is empty. Select a Berserk Jersey or a 10-Sleeve Thumb Sleeve Pack above to
              begin checkout.
            </p>
          </div>
        ) : (
          <div className="grid gap-10 lg:grid-cols-[1fr_1.1fr]">
            {/* Cart Items & Totals */}
            <div className="space-y-4">
              {items.map((item) => {
                const product = PRODUCT_BY_ID.get(item.productId);
                if (!product) return null;
                return (
                  <div
                    key={`${item.productId}-${item.size ?? "one"}`}
                    className="flex items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#12141b] p-4"
                  >
                    <div className="flex items-center gap-3.5">
                      <img
                        src={product.image}
                        alt={product.shortName}
                        className="h-16 w-16 rounded-lg object-cover"
                      />
                      <div>
                        <h4 className="text-sm font-bold text-white">{product.shortName}</h4>
                        <p className="text-xs text-[#9fa3b0]">
                          {item.size ? `Size: ${item.size} · ` : ""}
                          {product.sleevesPerPack
                            ? `${item.quantity * product.sleevesPerPack} sleeves`
                            : `${formatNgn(product.priceNgn)} each`}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="inline-flex items-center rounded border border-white/15 bg-black/30">
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.productId, item.size, item.quantity - 1)}
                          className="p-1.5 text-[#9fa3b0] hover:text-white"
                          aria-label="Decrease item"
                        >
                          <Minus className="h-3.5 w-3.5" />
                        </button>
                        <span className="font-hud px-2.5 text-xs font-bold text-white">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(item.productId, item.size, item.quantity + 1)}
                          className="p-1.5 text-[#9fa3b0] hover:text-white"
                          aria-label="Increase item"
                        >
                          <Plus className="h-3.5 w-3.5" />
                        </button>
                      </div>
                      <span className="font-hud min-w-20 text-right text-sm font-bold text-[#ffc300]">
                        {formatNgn(product.priceNgn * item.quantity)}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeItem(item.productId, item.size)}
                        aria-label="Remove item"
                        className="text-[#666a76] hover:text-rose-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}

              <div className="space-y-2 rounded-xl border border-white/10 bg-[#12141b] p-5 text-sm">
                <div className="flex justify-between text-[#9fa3b0]">
                  <span>Subtotal</span>
                  <span>{formatNgn(subtotalNgn)}</span>
                </div>
                <div className="flex justify-between text-[#9fa3b0]">
                  <span>Flat Nationwide Shipping</span>
                  <span>{formatNgn(shippingNgn)}</span>
                </div>
                <div className="flex justify-between border-t border-white/10 pt-3 font-hud text-lg font-bold text-[#ffc300]">
                  <span>Total Due</span>
                  <span>{formatNgn(totalNgn)}</span>
                </div>
              </div>
            </div>

            {/* Delivery Form */}
            <form onSubmit={handleCreateOrder} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="font-hud mb-1 block text-[11px] font-bold uppercase tracking-[0.12em] text-[#9fa3b0]">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={120}
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Full name"
                    className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#ffc300]"
                  />
                </div>
                <div>
                  <label className="font-hud mb-1 block text-[11px] font-bold uppercase tracking-[0.12em] text-[#9fa3b0]">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    maxLength={254}
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#ffc300]"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="font-hud mb-1 block text-[11px] font-bold uppercase tracking-[0.12em] text-[#9fa3b0]">
                    Phone / WhatsApp
                  </label>
                  <input
                    type="tel"
                    required
                    maxLength={30}
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="+234 800 000 0000"
                    className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#ffc300]"
                  />
                </div>
                <div>
                  <label className="font-hud mb-1 block text-[11px] font-bold uppercase tracking-[0.12em] text-[#9fa3b0]">
                    State / City
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={60}
                    value={deliveryState}
                    onChange={(e) => setDeliveryState(e.target.value)}
                    placeholder="Lagos"
                    className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#ffc300]"
                  />
                </div>
              </div>

              <div>
                <label className="font-hud mb-1 block text-[11px] font-bold uppercase tracking-[0.12em] text-[#9fa3b0]">
                  Delivery Address
                </label>
                <textarea
                  rows={2}
                  required
                  maxLength={300}
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  placeholder="Street address, landmark, LGA"
                  className="w-full rounded-lg border border-white/15 bg-black/40 px-3.5 py-2.5 text-sm text-white outline-none focus:border-[#ffc300]"
                />
              </div>

              {checkoutError && <p className="text-sm text-rose-400">{checkoutError}</p>}

              <button
                type="submit"
                disabled={submittingOrder}
                className="btn-esports font-hud w-full bg-[#ffc300] py-4 text-xs font-bold uppercase tracking-[0.16em] text-[#141006] hover:bg-[#ff5a2c] hover:text-white transition-colors disabled:opacity-50"
              >
                {submittingOrder
                  ? "Creating Order..."
                  : `Place Order (${formatNgn(totalNgn)}) & Get Bank Details`}
              </button>
            </form>
          </div>
        )}
      </section>

      {/* Upcoming Drops */}
      <section>
        <div className="mb-8 text-center">
          <span className="font-hud text-xs font-bold uppercase tracking-[0.2em] text-[#ff5a2c]">
            What&apos;s Next
          </span>
          <h2 className="font-display mt-2 text-4xl text-white sm:text-5xl">
            UPCOMING <span className="text-[#ffc300]">DROPS</span>
          </h2>
        </div>

        <div className="grid gap-6 sm:grid-cols-3">
          {COMING_SOON.map((item) => (
            <div key={item.id} className="tactical-panel rounded-2xl p-4 text-center">
              <div className="aspect-square overflow-hidden rounded-xl bg-[#15171e]">
                <img
                  src={item.image}
                  alt={item.name}
                  loading="lazy"
                  className="h-full w-full object-cover opacity-75"
                />
              </div>
              <h3 className="mt-4 text-base font-bold text-white">{item.name}</h3>
              <p className="font-hud mt-1 text-[11px] uppercase tracking-[0.14em] text-[#666a76]">
                {item.category}
              </p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
