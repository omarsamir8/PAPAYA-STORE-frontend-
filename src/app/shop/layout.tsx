import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shop Natural Dates, Oats and Healthy Snacks",
  description:
    "Browse PAPAYA STORE products including premium dates, oats, nuts, chocolate, superfoods and healthy snacks.",
  alternates: {
    canonical: "/shop",
  },
  openGraph: {
    title: "Shop Natural Products | PAPAYA STORE",
    description:
      "Discover premium natural dates, oats, nuts and healthy snacks at PAPAYA STORE.",
    url: "/shop",
    type: "website",
    images: [
      {
        url: "/Assets/hero-image.jfif",
        width: 1376,
        height: 768,
        alt: "PAPAYA natural food products",
      },
    ],
  },
};

export default function ShopLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return children;
}