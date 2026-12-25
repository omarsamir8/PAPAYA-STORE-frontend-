"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { api, clearSession, getSessionUser, type ApiUser } from "@/lib/api";
import {
  BarChart3, Boxes, CalendarDays,
  ChevronLeft, ChevronRight, CircleDollarSign, ClipboardList, CreditCard,
  FolderKanban, Gauge, LayoutDashboard, LogOut, Menu, Package,
  Search, Settings, ShoppingCart, Star, Tag, Users, Warehouse, X, RefreshCw,
  BookOpen, Inbox, Send,
} from "lucide-react";

const navigation = [
  { label: "Dashboard", href: "/admin", icon: LayoutDashboard },
  { label: "Products", href: "/admin/products", icon: Package },
  { label: "Categories", href: "/admin/categories", icon: FolderKanban },
  { label: "Orders", href: "/admin/orders", icon: ShoppingCart },
  { label: "Customers", href: "/admin/customers", icon: Users },
  { label: "Reviews", href: "/admin/reviews", icon: Star },
  { label: "Blog", href: "/admin/blog", icon: BookOpen },
  { label: "Messages", href: "/admin/messages", icon: Inbox },
  { label: "Newsletter", href: "/admin/newsletter", icon: Send },
  { label: "Inventory", href: "/admin/inventory", icon: Warehouse },
  { label: "Coupons", href: "/admin/coupons", icon: Tag },
  { label: "Payments", href: "/admin/payments", icon: CreditCard },
  { label: "Analytics", href: "/admin/analytics", icon: BarChart3 },
  { label: "Settings", href: "/admin/settings", icon: Settings },
];

export function AdminHeader() {
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<{ type: string; title: string; detail: string; href: string }[]>([]);
  const [searching, setSearching] = useState(false);
  const [focused, setFocused] = useState(false);
  const requestId = useRef(0);
  const router = useRouter();
  const [user, setUser] = useState<ApiUser | null>(null);

  useEffect(() => {
    const sync = () => setUser(getSessionUser());
    sync(); window.addEventListener("papaya-session", sync); window.addEventListener("storage", sync);
    return () => { window.removeEventListener("papaya-session", sync); window.removeEventListener("storage", sync); };
  }, []);

  useEffect(() => {
    const query = search.trim();
    if (query.length < 2) return;
    const id = ++requestId.current;
    const timer = window.setTimeout(async () => {
      setSearching(true);
      const term = encodeURIComponent(query);
      const searches = [
        ["Product", `/product/admin/all?limit=100&search=${term}`, "/admin/products", "products"],
        ["Order", "/orders?limit=100", "/admin/orders", "orders"],
        ["Category", `/category/getAll?limit=100&search=${term}`, "/admin/categories", "categories"],
        ["Review", `/reviews?limit=100&search=${term}`, "/admin/reviews", "reviews"],
        ["Blog", `/blog/admin/all?limit=100&search=${term}`, "/admin/blog", "posts"],
        ["Message", `/contact/messages?limit=100&search=${term}`, "/admin/messages", "messages"],
        ["Subscriber", `/newsletter/admin/all?limit=100&search=${term}`, "/admin/newsletter", "subscribers"],
        ["Customer", `/users?limit=100&search=${term}`, "/admin/customers", "users"],
        ["Coupon", `/coupons?limit=100&search=${term}`, "/admin/coupons", "coupons"],
      ] as const;
      const groups = await Promise.all(searches.map(async ([type, path, href, key]) => {
        try {
          const response = await api<{ data: unknown }>(path);
          const payload = response.data as Record<string, unknown> | unknown[];
          const list = Array.isArray(payload) ? payload : payload && Array.isArray((payload as Record<string, unknown>)[key]) ? (payload as Record<string, unknown>)[key] as unknown[] : [];
          const matches = type === "Order" ? list.filter((raw) => {
            const order = raw as Record<string, unknown>;
            return `${order._id || ""} ${(order.user as Record<string, unknown> | undefined)?.name || ""}`.toLowerCase().includes(query.toLowerCase());
          }) : list;
          return matches.slice(0, 5).map((raw) => {
            const item = raw as Record<string, unknown>;
            const idValue = String(item._id || "");
            const title = String(item.title || item.name || item.email || item.code || (type === "Order" ? `Order #${idValue.slice(-8).toUpperCase()}` : type === "Review" ? `Review · ${String(item.rate || "")} stars` : type));
            const detail = type === "Product" ? `EGP ${item.price ?? ""}` : type === "Order" ? String((item.user as Record<string, unknown> | undefined)?.name || item.status || "Order") : type === "Review" ? String(item.description || "").slice(0, 70) : String(item.email || item.slug || item.status || "");
            return { type, title, detail, href };
          });
        } catch { return []; }
      }));
      if (requestId.current === id) { setResults(groups.flat().slice(0, 12)); setSearching(false); }
    }, 250);
    return () => window.clearTimeout(timer);
  }, [search]);

  function openResult(href: string) { setSearch(""); setFocused(false); router.push(href); }
  return (
    <header className="admin-topbar">
      <div className="admin-search-wrap">
        <label className="admin-search"><Search size={17} /><input aria-label="Search dashboard" placeholder="Search anything..." value={search} onFocus={() => setFocused(true)} onBlur={() => window.setTimeout(() => setFocused(false), 150)} onChange={(event) => setSearch(event.target.value)} onKeyDown={(event) => { if (event.key === "Escape") { setSearch(""); setFocused(false); } if (event.key === "Enter" && results[0]) openResult(results[0].href); }} /><kbd>⌘ K</kbd></label>
        {focused && search.trim().length >= 2 && <div className="admin-search-results" role="listbox" aria-label="Search results">{searching ? <div className="admin-search-empty">Searching…</div> : results.length ? results.map((result, index) => <button type="button" role="option" aria-selected="false" key={`${result.type}-${result.title}-${index}`} onMouseDown={(event) => event.preventDefault()} onClick={() => openResult(result.href)}><span className="admin-search-type">{result.type}</span><span className="admin-search-result-copy"><strong>{result.title}</strong>{result.detail && <small>{result.detail}</small>}</span></button>) : <div className="admin-search-empty">No results found</div>}</div>}
      </div>
      <div className="admin-top-actions"><span className="admin-top-divider" /><div className="admin-profile"><span className="admin-avatar">{user?.name?.[0] || "A"}</span><span><strong>{user?.name || "Admin"}</strong><small>{user?.email || "Store manager"}</small></span></div></div>
    </header>
  );
}
export default function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [authorized, setAuthorized] = useState(false);
  useEffect(() => {
    const token = localStorage.getItem("papaya_token");
    const user = getSessionUser();
    if (!token) { router.replace(`/login?redirect=${encodeURIComponent(pathname)}`); return; }
    if (user?.role !== "admin" && user?.role !== "owner") { router.replace("/"); return; }
    // The browser token is the authorization source; this effect gates protected admin UI.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setAuthorized(true);
  }, [pathname, router]);
  async function logout() {
    try { await api("/auth/logout", { method: "POST" }); } catch { /* Local session still ends if the API is offline. */ }
    clearSession(); router.replace("/login");
  }
  const active = navigation.find((item) => item.href === "/admin" ? pathname === item.href : pathname.startsWith(item.href))?.label ?? "Dashboard";
  return (
    !authorized ? <div className="admin-root"><main className="api-auth-loading"><span className="api-spin"><RefreshCw size={20}/></span><p>Checking administrator accessâ€¦</p></main></div> : <div className="admin-root">
      <button className="admin-mobile-menu" onClick={() => setOpen(!open)} aria-label={open ? "Close menu" : "Open menu"}>{open ? <X size={21} /> : <Menu size={21} />}</button>
      {open && <button className="admin-scrim" onClick={() => setOpen(false)} aria-label="Close navigation" />}
      <aside className={`admin-sidebar ${open ? "is-open" : ""}`}>
        <Link href="/admin" className="admin-brand"><svg className="admin-brand-mark" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 25C14 22 13 12 17 6c8 4 11 11 7 19Zm2-1C25 14 32 8 39 9c0 9-5 16-13 15Zm-4 2C12 30 6 25 6 19c8-3 14-.3 16 7Zm5 1c8-8 16-5 19 0-5 7-12 9-19 4Zm-4 3c-3 9-11 12-17 8 1-8 8-13 17-8Z" fill="currentColor"/><path d="M24 28v13" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg><span className="admin-brand-word">PAPAYA<small>Admin</small></span></Link>
        <nav className="admin-nav" aria-label="Admin navigation">{navigation.map(({ label, href, icon: Icon }) => {
          const selected = label === active;
          return <Link key={href} href={href} onClick={() => setOpen(false)} className={`admin-nav-link ${selected ? "active" : ""}`}><Icon size={18} strokeWidth={selected ? 2.1 : 1.8} /><span>{label}</span></Link>;
        })}</nav>
        <div className="admin-sidebar-bottom"><button type="button" className="admin-logout" onClick={logout}><LogOut size={17} /> Logout</button></div>
      </aside>
      <section className="admin-main"><AdminHeader /><main className="admin-content">{children}</main></section>
    </div>
  );
}

export const icons = { Gauge, Boxes, ClipboardList, CircleDollarSign, CalendarDays, ChevronLeft, ChevronRight };
