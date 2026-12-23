import type { Metadata } from "next";
import "./globals.css";
import { CartProvider } from "@/components/CartContext";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { SOCIAL_LINKS } from "@/lib/seed-data";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.berserkgeneration.com"),
  title: {
    default: "Berserk Generation - African Esports & Gaming Lifestyle Organization",
    template: "%s | Berserk Generation",
  },
  description:
    "Berserk Generation is a Nigerian esports and gaming lifestyle organization empowering African youth through competitive gaming, streetwear, technology, and culture.",
  alternates: {
    canonical: "/",
  },
  keywords: [
    "Berserk Generation",
    "Nigerian esports",
    "African esports",
    "Free Fire Nigeria",
    "FFWS Africa",
    "Detty Royale",
    "esports merch Nigeria",
    "gaming thumb sleeves Nigeria",
  ],
  authors: [{ name: "Berserk Generation" }],
  creator: "Berserk Generation",
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: "/images/logo.png",
    shortcut: "/images/logo.png",
    apple: "/images/logo.png",
  },
  openGraph: {
    type: "website",
    siteName: "Berserk Generation",
    locale: "en_NG",
    url: "https://www.berserkgeneration.com/",
    title: "Berserk Generation - African Esports & Gaming Lifestyle Organization",
    description:
      "Detty Royale Champions, FF Clash Cup Champions, and Nigeria's first FFWS Africa Top 3 roster.",
    images: [{ url: "/images/hero-detty-royale.jpg", width: 1200, height: 1500 }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Berserk Generation - African Esports & Gaming Lifestyle Organization",
    description:
      "Detty Royale Champions, FF Clash Cup Champions, and Nigeria's first FFWS Africa Top 3 roster.",
    images: ["/images/hero-detty-royale.jpg"],
  },
};

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "SportsOrganization",
  name: "Berserk Generation",
  url: "https://www.berserkgeneration.com",
  logo: "https://www.berserkgeneration.com/images/logo.png",
  email: "generationberserk@gmail.com",
  telephone: "+2347068307149",
  sameAs: [
    SOCIAL_LINKS.instagram,
    SOCIAL_LINKS.tiktok,
    SOCIAL_LINKS.x,
    SOCIAL_LINKS.discord,
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Bebas+Neue&family=Inter:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;600;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-[#060608] text-[#f7f6f2] antialiased">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(organizationJsonLd) }}
        />
        <CartProvider>
          <Navbar />
          <main>{children}</main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
