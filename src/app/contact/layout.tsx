import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Contact PAPAYA STORE for product inquiries, order support and general questions.",
  alternates: {
    canonical: "/contact",
  },
  openGraph: {
    title: "Contact PAPAYA STORE",
    description:
      "Get in touch with PAPAYA STORE for product and order support.",
    url: "/contact",
    type: "website",
    images: [
      {
        url: "/Assets/hero-image.jfif",
        width: 1376,
        height: 768,
        alt: "Contact PAPAYA STORE",
      },
    ],
  },
};

export default function ContactLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <section className="flex-1 bg-background">{children}</section>;
}