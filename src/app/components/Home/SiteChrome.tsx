"use client";

import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import Navbar from "./Navbar";
import PageAnimations from "../motion/PageAnimations";

export default function SiteChrome({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const isAdmin = pathname.startsWith("/admin");
  const isAuthPage = ["/login", "/signup", "/forgot-password"].includes(pathname) || pathname.startsWith("/reset-password/");
  if (isAdmin) {
    return <main className="flex-1 flex flex-col">{children}</main>;
  }
  return (
    <>
      {!isAuthPage && <Navbar />}
      <main className="flex-1 flex flex-col">
        <PageAnimations>{children}</PageAnimations>
      </main>
    </>
  );
}
