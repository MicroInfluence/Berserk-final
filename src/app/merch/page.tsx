import type { Metadata } from "next";
import { MerchClient } from "@/components/MerchClient";
import { formatNgn, SHIPPING_FLAT_NGN } from "@/lib/store-catalog";

export const metadata: Metadata = {
  title: "Official Merch Store",
  description:
    "Shop Berserk Generation jerseys (₦24,000) and 10-sleeve competitive thumb sleeve packs (₦15,000) with flat ₦5,000 nationwide shipping and bank transfer checkout.",
};

export default function MerchPage() {
  return (
    <div>
      <section className="border-b border-white/10 hero-atmosphere py-14 lg:py-16">
        <div className="mx-auto max-w-[1220px] px-5 text-center">
          <span className="font-hud block text-xs font-bold uppercase tracking-[0.22em] text-[#ffc300]">
            Official Online Store · Bank Transfer
          </span>
          <h1 className="font-display mt-4 text-5xl text-white sm:text-7xl">
            BERSERK <span className="text-[#ffc300]">MERCH</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base text-[#9fa3b0]">
            Order official Berserk Generation jerseys (₦24,000) and 10-sleeve gaming thumb sleeve
            packs (₦15,000 MOQ). Flat {formatNgn(SHIPPING_FLAT_NGN)} shipping per order.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-[1220px] px-5 py-16">
        <MerchClient />
      </section>
    </div>
  );
}
