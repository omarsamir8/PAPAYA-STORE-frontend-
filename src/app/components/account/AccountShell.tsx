"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Heart,
  LockKeyhole,
  LogOut,
  MapPin,
  Package,
  UserRound,
} from "lucide-react";
import { getSessionUser, type ApiUser } from "@/lib/api";

const accountLinks = [
  { label: "My Profile", href: "/account", icon: UserRound },
  { label: "My Wishlist", href: "/account/wishlist", icon: Heart },
  { label: "My Orders", href: "/account/orders", icon: Package },
  { label: "Addresses", href: "/account/addresses", icon: MapPin },
  { label: "Security", href: "/account/security", icon: LockKeyhole },
  { label: "Logout", href: "/account/logout", icon: LogOut },
];

export default function AccountShell({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const pathname = usePathname();
  const [user, setUser] = useState<ApiUser | null>(null);
  useEffect(() => {
    const sync = () => setUser(getSessionUser());
    sync(); window.addEventListener("papaya-session", sync); window.addEventListener("storage", sync);
    return () => { window.removeEventListener("papaya-session", sync); window.removeEventListener("storage", sync); };
  }, []);

  return (
    <section className="min-h-[calc(100vh-76px)] w-full bg-background px-6 py-5 sm:px-8 sm:py-8 lg:px-14">
      <div className="mx-auto grid w-full max-w-[1440px] gap-4 md:grid-cols-[240px_minmax(0,1fr)] lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-6">
        <aside className="motion-reveal overflow-x-auto rounded-[20px] border border-border bg-surface p-2 shadow-[0_8px_30px_rgba(71,58,42,0.05)] md:sticky md:top-24 md:h-fit md:self-start md:overflow-visible md:p-4">
          <div className="mb-3 hidden items-center gap-3 border-b border-border px-2 pb-4 md:flex">
            <div className="h-12 w-12 overflow-hidden rounded-full border border-border bg-surface-soft">
              <span className="grid h-full w-full place-items-center bg-[#e8eddf] text-base font-bold text-brand">{user?.name?.[0]?.toUpperCase() || "?"}</span>
            </div>
            <div className="min-w-0">
              <p className="truncate text-[15px] font-bold text-foreground">
                {user?.name || "My account"}
              </p>
              <p className="truncate text-[12px] text-muted">
                {user?.email || "Sign in to your account"}
              </p>
            </div>
          </div>

          <nav
            className="flex min-w-max gap-1 md:min-w-0 md:flex-col"
            aria-label="Account navigation"
          >
            {accountLinks.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/account"
                  ? pathname === "/account"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex h-11 items-center gap-2.5 rounded-xl px-3 text-[14px] font-semibold transition-colors md:w-full ${
                    active
                      ? "bg-brand text-white"
                      : item.label === "Logout"
                        ? "text-[#A24A3A] hover:bg-[#F8ECE8]"
                        : "text-ink-soft hover:bg-surface-soft"
                  }`}
                >
                  <Icon className="h-[17px] w-[17px] stroke-[1.8]" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </aside>

        <main className="min-w-0">{children}</main>
      </div>
    </section>
  );
}
