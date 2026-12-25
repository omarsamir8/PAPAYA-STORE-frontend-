import type { Metadata } from "next";
import FaqPage from "../components/support/FaqPage";

export const metadata: Metadata = {
  title: "Frequently Asked Questions",
  description: "Answers to common questions about PAPAYA orders, delivery, payments, and returns.",
  alternates: { canonical: "/faq" },
};

export default function Page() {
  return <FaqPage />;
}
