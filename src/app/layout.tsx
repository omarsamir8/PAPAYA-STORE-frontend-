import type { Metadata } from "next";
import "./globals.css";
import SiteChrome from "./components/Home/SiteChrome";

const siteUrl =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "http://localhost:3000";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "PAPAYA STORE | Natural Dates, Oats & Healthy Snacks",
    template: "%s | PAPAYA STORE",
  },
  description:
    "Shop premium natural dates, healthy oats, nuts, chocolate, superfoods and nutritious snacks at PAPAYA STORE.",
  keywords: [
    "PAPAYA STORE",
    "Premium Dates",
    "Natural Dates",
    "Healthy Oats",
    "Healthy Snacks",
    "Natural Food",
    "Superfoods",
    "Dates Online",
    "Oats Online",
  ],
  applicationName: "PAPAYA STORE",
  authors: [{ name: "PAPAYA STORE" }],
  creator: "PAPAYA STORE",
  publisher: "PAPAYA STORE",
  category: "Natural Food and Healthy Snacks",
  alternates: {
    canonical: "/",
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: "/favicon.ico",
    shortcut: "/favicon.ico",
  },
  openGraph: {
    title: "PAPAYA STORE | Premium Natural Food & Healthy Snacks",
    description:
      "Explore PAPAYA STORE's delicious collection of premium dates, chocolate-covered dates, caramel dates, stuffed dates, and healthy oats. Natural ingredients, exceptional taste, and quality in every bite.",
    url: "/",
    siteName: "PAPAYA STORE",
    type: "website",
    locale: "en_US",
    images: [
      {
        url: "/Assets/hero-image.jfif",
        width: 1376,
        height: 768,
        alt: "PAPAYA natural oats and healthy food",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "PAPAYA STORE | Natural Food & Healthy Snacks",
    description:
      "Discover premium dates, chocolate dates, caramel dates, healthy oats, and delicious natural snacks at PAPAYA STORE.",
    images: ["/Assets/hero-image.jfif"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: "PAPAYA STORE",
    url: siteUrl,
    logo: `${siteUrl}/Assets/Oats.jfif`,
  };

  return (
    <html
      lang="en"
      className="h-full antialiased"
    >
      <body className="min-h-full flex flex-col font-sans bg-background text-foreground selection:bg-brand selection:text-white">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(organizationSchema).replace(/</g, "\\u003c"),
          }}
        />
        <SiteChrome>{children}</SiteChrome>
      </body>
    </html>
  );
}
