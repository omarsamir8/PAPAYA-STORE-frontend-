import type { Metadata } from "next";
import AccountShell from "../components/account/AccountShell";

export const metadata: Metadata = {
  title: "My Account",
  description:
    "Manage your PAPAYA STORE profile, wishlist, orders and addresses.",
  alternates: {
    canonical: "/account",
  },
  robots: {
    index: false,
    follow: false,
  },
};

export default function AccountLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return <AccountShell>{children}</AccountShell>;
}
