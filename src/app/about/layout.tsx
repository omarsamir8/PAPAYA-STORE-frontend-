import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About PAPAYA STORE",
  description:
    "Learn about PAPAYA STORE, our commitment to natural ingredients, premium quality and healthier everyday choices.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "About PAPAYA STORE",
    description:
      "Discover PAPAYA STORE's mission to bring premium natural food and healthy snacks to every table.",
    url: "/about",
    type: "website",
    images: [
      {
        url: "/Assets/hero-image.jfif",
        width: 1376,
        height: 768,
        alt: "About PAPAYA STORE",
      },
    ],
  },
};

export default function AboutLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <section className="flex-1 bg-background">{children}</section>;
}