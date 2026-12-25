import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Natural Food Blog",
  description:
    "Read healthy recipes, nutrition tips and stories from PAPAYA STORE.",
  alternates: {
    canonical: "/blog",
  },
  openGraph: {
    title: "PAPAYA STORE Blog",
    description:
      "Explore natural food ideas, healthy recipes and nutrition tips from PAPAYA STORE.",
    url: "/blog",
    type: "website",
    images: [
      {
        url: "/Assets/hero-image.jfif",
        width: 1376,
        height: 768,
        alt: "PAPAYA STORE natural food blog",
      },
    ],
  },
};

export default function BlogLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <section className="flex-1 bg-background">{children}</section>;
}