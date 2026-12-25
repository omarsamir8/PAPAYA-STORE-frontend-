import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Customer Reviews",
  description:
    "Read customer reviews and feedback about PAPAYA STORE natural food and healthy snacks.",
  alternates: {
    canonical: "/reviews",
  },
  openGraph: {
    title: "PAPAYA STORE Customer Reviews",
    description:
      "Discover what customers say about PAPAYA STORE products, quality and delivery.",
    url: "/reviews",
    type: "website",
    images: [
      {
        url: "/Assets/hero-image.jfif",
        width: 1376,
        height: 768,
        alt: "PAPAYA STORE customer reviews",
      },
    ],
  },
};

export default function ReviewsLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <section className="flex-1 bg-background">{children}</section>;
}
