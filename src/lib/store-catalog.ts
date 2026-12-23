export interface StoreProduct {
  id: string;
  name: string;
  shortName: string;
  description: string;
  priceNgn: number;
  sizes: string[];
  image: string;
  unitLabel: string;
  sleevesPerPack?: number;
  minQty: number;
}

export const SHIPPING_FLAT_NGN = 5000;

export const PRODUCTS: StoreProduct[] = [
  {
    id: "berserk-jersey",
    name: "Berserk Jersey (BG Ketto Legacy)",
    shortName: "Berserk Jersey",
    description:
      "Official BG Ketto Legacy esports jersey crafted for matchday comfort and African streetwear culture.",
    priceNgn: 24000,
    sizes: ["S", "M", "L", "XL", "XXL"],
    image: "/images/merch/jersey.jpg",
    unitLabel: "Jersey",
    minQty: 1,
  },
  {
    id: "thumb-sleeves-pack",
    name: "Gaming Thumb Sleeves (10-Sleeve Pack)",
    shortName: "Thumb Sleeves (10 Pack)",
    description:
      "Pro-grade anti-sweat conductive gaming sleeves. Minimum order is 10 sleeves (1 pack) for ₦15,000.",
    priceNgn: 15000,
    sizes: [],
    image: "/images/merch/thumb-sleeves.png",
    unitLabel: "Pack (10 Sleeves)",
    sleevesPerPack: 10,
    minQty: 1,
  },
];

export const PRODUCT_BY_ID = new Map(PRODUCTS.map((p) => [p.id, p]));

export interface UpcomingProduct {
  id: string;
  name: string;
  category: string;
  image: string;
}

export const COMING_SOON: UpcomingProduct[] = [
  {
    id: "berserk-backpack",
    name: "Berserk Tactical Backpack",
    category: "Gear · Coming Soon",
    image: "/images/merch/backpack.jpg",
  },
  {
    id: "berserk-hoodie",
    name: "Berserk Heavyweight Hoodie",
    category: "Apparel · Coming Soon",
    image: "/images/merch/hoodie.jpg",
  },
  {
    id: "berserk-mousepad",
    name: "Berserk Pro Desk Mat",
    category: "Accessories · Coming Soon",
    image: "/images/merch/mousepad.jpg",
  },
];

export function formatNgn(amount: number): string {
  return `₦${amount.toLocaleString("en-NG")}`;
}
