"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
  ChevronRight,
  Heart,
  LayoutGrid,
  LogIn,
  Menu,
  Search,
  Settings2,
  ShoppingCart,
  UserRound,
  X,
} from "lucide-react";
import { api, getSessionUser, type ApiUser, type Product } from "@/lib/api";

interface Category {
  _id: string;
  name: string;
  slug: string;
  productCount?: number;
  active?: boolean;
}

interface CategoryResponse {
  data: { categories: Category[] };
}

interface NavItem {
  label: string;
  href: string;
  hasDropdown?: boolean;
}

const navItems: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Shop", href: "/shop", hasDropdown: true },
  { label: "About", href: "/about" },
  { label: "Reviews", href: "/reviews" },
  { label: "Blog", href: "/blog" },
  { label: "Contact", href: "/contact" },
];

export default function Navbar() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [cartCount, setCartCount] = useState(0);
  const [user, setUser] = useState<ApiUser | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [shopOpen, setShopOpen] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState("");
  const [categoriesRetry, setCategoriesRetry] = useState(0);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMobileMenuOpen(false);
    };

    window.addEventListener("keydown", closeOnEscape);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    let active = true;
    api<CategoryResponse>("/category/getAll?limit=100", { auth: false })
      .then((response) => {
        if (active) setCategories((response.data.categories || []).filter((category) => category.active !== false));
      })
      .catch((error: unknown) => {
        if (active) setCategoriesError(error instanceof Error ? error.message : "Could not load categories.");
      })
      .finally(() => {
        if (active) setCategoriesLoading(false);
      });
    return () => {
      active = false;
    };
  }, [categoriesRetry]);

  const retryCategoryLoad = () => {
    setCategoriesLoading(true);
    setCategoriesError("");
    setCategoriesRetry((retry) => retry + 1);
  };

  useEffect(() => {
    let active = true;
    const sync = () => {
      const sessionUser = getSessionUser();
      setUser(sessionUser);
      if (!localStorage.getItem("papaya_token")) { setCartCount(0); return; }
      api<{data:{cart:{items:{quantity:number}[]}}}>("/cart").then((response) => {
        if (active) setCartCount(response.data.cart.items.reduce((count, item) => count + item.quantity, 0));
      }).catch(() => { if (active) setCartCount(0); });
    };
    sync();
    window.addEventListener("papaya-session", sync);
    window.addEventListener("papaya-cart", sync);
    return () => { active = false; window.removeEventListener("papaya-session", sync); window.removeEventListener("papaya-cart", sync); };
  }, []);

  useEffect(() => {
    const query = searchQuery.trim();
    if (query.length < 2) return;
    let active = true;
    const timer = window.setTimeout(() => {
      setSearchLoading(true);
      api<{ data: { products: Product[] } }>(`/product?limit=12&search=${encodeURIComponent(query)}`, { auth: false })
        .then((response) => {
          if (!active) return;
          const normalized = query.toLocaleLowerCase();
          setSearchResults((response.data.products || []).filter((product) => product.name.toLocaleLowerCase().includes(normalized)).slice(0, 6));
        })
        .catch(() => { if (active) setSearchResults([]); })
        .finally(() => { if (active) setSearchLoading(false); });
    }, 220);
    return () => { active = false; window.clearTimeout(timer); };
  }, [searchQuery]);

  const openProduct = (product: Product) => {
    setSearchQuery(""); setSearchFocused(false); setMobileMenuOpen(false);
    router.push(`/shop/${product._id}`);
  };

  const productSuggestions = (mobile = false) => searchFocused && searchQuery.trim().length >= 2 ? (
      <div className={`store-search-results absolute right-0 top-[calc(100%+10px)] z-[70] w-[min(420px,calc(100vw-24px))] overflow-hidden rounded-2xl border border-[#e8e4d9] bg-[#fffdf9] p-2 shadow-[0_18px_48px_rgba(49,42,29,.16)] ${mobile ? "mobile" : ""}`} role="listbox" aria-label="Matching products">
      {searchLoading ? <div className="store-search-state">Looking for products…</div> : searchResults.length ? <>
        <div className="store-search-heading"><span>Products</span><span>{searchResults.length} found</span></div>
        {searchResults.map((product) => <button type="button" role="option" aria-selected="false" className="store-search-result flex w-full items-center gap-2.5 rounded-xl px-2 py-2 text-left transition-colors hover:bg-[#f5f6ef]" key={product._id} onMouseDown={(event) => event.preventDefault()} onClick={() => openProduct(product)}>
          <span className="store-search-image relative block h-11 w-11 shrink-0 overflow-hidden rounded-lg border border-border bg-surface-soft">{product.image && <Image src={product.image} alt="" fill sizes="48px" className="object-cover"/>}</span>
          <span className="store-search-copy"><strong>{product.name}</strong><small>{product.description}</small></span>
          <b>{`EGP ${Number(product.price).toLocaleString("en-EG", { maximumFractionDigits: 2 })}`}</b>
        </button>)}
        <button type="button" className="store-search-all" onMouseDown={(event) => event.preventDefault()} onClick={openSearchPage}>See all matching products</button>
      </> : <div className="store-search-state">No products found for “{searchQuery.trim()}”</div>}
    </div>
  ) : null;

  const openSearchPage = () => {
    const value = searchQuery.trim();
    setSearchFocused(false);
    setMobileMenuOpen(false);
    router.push(value ? `/shop?search=${encodeURIComponent(value)}` : "/shop");
  };

  const openShopPage = (category = "") => {
    sessionStorage.setItem(
      "papaya-shop-refresh",
      JSON.stringify({ category, openedAt: Date.now() }),
    );
    window.dispatchEvent(
      new CustomEvent("papaya-shop-open", { detail: { category } }),
    );
  };
  const submitSearch = (event: React.FormEvent) => { event.preventDefault(); openSearchPage(); };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-border/80 bg-background/95 shadow-[0_8px_26px_rgba(42,38,29,.035)] backdrop-blur-xl">
      <div className="site-container flex h-[72px] items-center justify-between gap-3 lg:h-[76px]">
        {/* Left Section: Brand Logo + Navigation Links */}
        <div className="flex items-center gap-4 lg:gap-10 xl:gap-14">
          <button
            type="button"
            aria-label="Open menu"
            aria-expanded={mobileMenuOpen}
            onClick={() => setMobileMenuOpen(true)}
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-foreground transition-colors hover:bg-surface-soft lg:hidden"
          >
            <Menu className="h-[23px] w-[23px] stroke-[2]" />
          </button>

          {/* Logo */}
          <Link href="/" className="group flex shrink-0 items-center gap-2">
            {/* Custom 3-Leaf Botanical SVG */}
            <svg
              width="42"
              height="38"
              viewBox="0 0 46 42"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="h-[34px] w-[38px] transition-transform duration-200 group-hover:scale-105 sm:h-[38px] sm:w-[42px]"
            >
              {/* Left Leaf */}
              <path
                d="M19.5 29.5C11.5 28.5 5.5 21.5 5 11.5C13.5 11.5 20.5 17 20.5 26.5"
                fill="#5A6E31"
              />
              <path
                d="M7.5 14C12.5 17.5 16.5 22.5 19.5 28.5"
                stroke="#FAF2E8"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              {/* Top Center Small Leaf */}
              <path
                d="M22.5 19C19 14.5 19.5 8.5 24 4C28 8.5 28 14.5 23.5 19"
                fill="#687D3B"
              />
              <path
                d="M24 6.5C24 11 23.8 14.5 23.2 18.5"
                stroke="#FAF2E8"
                strokeWidth="1.1"
                strokeLinecap="round"
              />
              {/* Right Leaf */}
              <path
                d="M22 33.5C23 23.5 30 16.5 40 16C40 26.5 33.5 33.5 23.5 34.5"
                fill="#53662C"
              />
              <path
                d="M37.5 18.5C32 22.5 27 27.5 23 33.5"
                stroke="#FAF2E8"
                strokeWidth="1.2"
                strokeLinecap="round"
              />
              {/* Stem */}
              <path
                d="M20.5 28.5C21.5 32.5 21.5 36.5 20.5 39.5"
                stroke="#53662C"
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>

            {/* Brand Text */}
            <div className="hidden min-[380px]:flex flex-col items-center leading-none">
              <span className="text-[20px] font-semibold tracking-[0.06em] text-foreground sm:text-[23px]">
                PAPAYA
              </span>
              <span className="mt-0.5 text-[9.5px] font-medium tracking-[0.02em] text-ink-soft sm:text-[10.5px]">
                Naturally Good
              </span>
            </div>
          </Link>

          {/* Navigation Menu */}
          <nav
            className="hidden items-center gap-6 lg:flex xl:gap-8"
            aria-label="Main navigation"
          >
            {navItems.map((item) =>
              item.hasDropdown ? (
                <div key={item.label} className="group relative">
                  <Link
                    href={item.href}
                    onClick={() => openShopPage()}
                    className="flex items-center gap-1 text-[15px] font-semibold text-foreground transition-colors hover:text-brand"
                  >
                    <span>{item.label}</span>
                    <ChevronDown className="w-3.5 h-3.5 text-ink-soft stroke-[2.2] transition-transform group-hover:rotate-180 group-focus-within:rotate-180" />
                  </Link>
                  <div className="invisible absolute left-1/2 top-full z-[80] w-[min(620px,calc(100vw-32px))] -translate-x-1/2 translate-y-2 pt-3 opacity-0 transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
                    <div className="overflow-hidden rounded-[22px] border border-[#e9e5da] bg-[#fffdf9] p-3 shadow-[0_22px_60px_rgba(49,42,29,.18)]">
                      <Link href="/shop" onClick={() => openShopPage()} className="group/all flex items-center gap-3 rounded-[16px] bg-[linear-gradient(115deg,#f1f4e9,#fffdf9)] p-4 transition hover:bg-[#edf2e4]">
                        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-white text-brand shadow-sm"><LayoutGrid size={19} /></span>
                        <span className="min-w-0 flex-1">
                          <strong className="block text-[13px] font-bold text-[#37392f]">Shop all products</strong>
                          <small className="mt-1 block text-[11px] text-[#858678]">Explore the full PAPAYA collection</small>
                        </span>
                        <ArrowRight size={16} className="text-[#738657] transition-transform group-hover/all:translate-x-1" />
                      </Link>
                      <div className="flex items-center justify-between px-2 pb-2 pt-4">
                        <span className="text-[9px] font-extrabold tracking-[.16em] text-[#929385]">SHOP BY CATEGORY</span>
                        {categories.length > 0 && <span className="text-[10px] text-[#929385]">{categories.length} collections</span>}
                      </div>
                      {categoriesLoading ? (
                        <p className="px-2 py-4 text-xs text-[#858678]" role="status">Loading categories…</p>
                      ) : categoriesError ? (
                        <div className="flex items-center justify-between gap-3 px-2 py-3 text-xs text-[#9f4336]" role="alert">
                          <span>{categoriesError}</span>
                          <button type="button" onClick={retryCategoryLoad} className="shrink-0 font-bold underline">Try again</button>
                        </div>
                      ) : categories.length ? (
                        <div className="grid grid-cols-2 gap-1">
                          {categories.map((category) => (
                            <Link
                              key={category._id}
                              href={`/shop?category=${encodeURIComponent(category.slug)}`}
                              onClick={() => openShopPage(category.slug)}
                              className="group/category flex min-w-0 items-center gap-2.5 rounded-xl px-3 py-3 transition hover:bg-[#f3f5ed] focus-visible:bg-[#f3f5ed] focus-visible:outline-none"
                            >
                              <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-[#edf2e5] text-[#657c49]"><LayoutGrid size={15} /></span>
                              <span className="min-w-0 flex-1">
                                <strong className="block truncate text-[12px] font-semibold text-[#55584d] group-hover/category:text-[#52683a]">{category.name}</strong>
                                {typeof category.productCount === "number" && <small className="mt-0.5 block text-[10px] text-[#929385]">{category.productCount} {category.productCount === 1 ? "product" : "products"}</small>}
                              </span>
                              <ChevronRight size={14} className="shrink-0 text-[#a0a18f] transition-transform group-hover/category:translate-x-0.5" />
                            </Link>
                          ))}
                        </div>
                      ) : (
                        <p className="px-2 py-4 text-xs text-[#858678]">No categories available yet.</p>
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <Link
                  key={item.label}
                  href={item.href}
                  className="flex items-center gap-1 text-[15px] font-semibold text-foreground transition-colors hover:text-brand"
                >
                  <span>{item.label}</span>
                </Link>
              ),
            )}
          </nav>
        </div>

        {/* Right Section: Search Bar + User Actions */}
        <div className="flex items-center gap-2 sm:gap-4 lg:gap-6">
          {/* Pill Search Input */}
          <div className="relative hidden w-[210px] md:block lg:w-[290px]">
          <form onSubmit={submitSearch} className="relative flex h-[42px] w-full items-center rounded-full border border-border/90 bg-surface px-4 shadow-[0_2px_8px_rgba(50,40,26,.035)] transition-colors focus-within:border-brand/50">
            <Search className="mr-2.5 h-4 w-4 shrink-0 text-muted stroke-[2]" />
            <input
              type="text"
              value={searchQuery}
              aria-label="Search products"
              onFocus={() => setSearchFocused(true)}
              onBlur={() => window.setTimeout(() => setSearchFocused(false), 130)}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search products..."
              className="store-search-input w-full appearance-none border-0 bg-transparent pr-6 text-[13.5px] text-foreground placeholder:text-muted outline-none focus:border-0 focus:outline-none focus:ring-0 focus-visible:border-0 focus-visible:outline-none focus-visible:ring-0"
            />
            <button
              type="submit"
              aria-label="Submit search"
              className="absolute right-3.5 text-muted transition-colors hover:text-brand"
            >
              <Search className="h-3.5 w-3.5 stroke-[2]" />
            </button>
          </form>
          {productSuggestions()}
          </div>

          {/* Action Icons */}
          <div className="flex items-center gap-3 sm:gap-4 lg:gap-5">
            {/* Wishlist Heart */}
            <Link
              href="/account/wishlist"
              aria-label="Wishlist"
              className="hidden text-foreground transition-colors hover:text-brand sm:block"
            >
              <Heart className="h-[22px] w-[22px] stroke-[1.8]" />
            </Link>

            {/* Shopping Cart with Red Badge */}
            <Link href={"/cart"}>
              {" "}
              <button
                type="button"
                aria-label="Shopping Cart"
                className="relative flex h-10 w-10 items-center justify-center text-foreground transition-colors hover:text-brand"
              >
                <ShoppingCart className="h-[22px] w-[22px] stroke-[1.8]" />
                {cartCount > 0 && (
                  <span className="absolute right-0 top-0 flex h-[19px] min-w-[19px] items-center justify-center rounded-full bg-[#B91C1C] px-1 text-[11px] font-bold leading-none text-white shadow-sm">
                    {cartCount}
                  </span>
                )}
              </button>
            </Link>

            {/* Profile avatar and hover card */}
            <div className="group relative hidden sm:block">
              <Link
                href={user ? "/account" : "/login"}
                aria-label={user ? `Open ${user.name}'s profile` : "Sign in to your account"}
                aria-haspopup="true"
                className="relative grid h-[40px] w-[40px] shrink-0 place-items-center overflow-hidden rounded-full border border-[#e5e4d9] bg-[#edf2e5] text-sm font-bold text-[#607747] shadow-sm transition-all hover:border-[#cbd7b9] hover:ring-4 hover:ring-[#eaf0df] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-[#eaf0df]"
              >
                {user?.photo && (user.photo.startsWith("http") || user.photo.startsWith("/")) ? (
                  <Image src={user.photo} alt="" fill sizes="40px" unoptimized className="object-cover" />
                ) : (
                  user?.name?.trim()?.[0]?.toUpperCase() || <UserRound size={18} />
                )}
              </Link>

              <div className="invisible absolute right-0 top-full z-[90] w-[286px] translate-y-2 pt-2 opacity-0 transition-all duration-200 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100">
                <div className="overflow-hidden rounded-[18px] border border-[#e9e5da] bg-[#fffdf9] p-2 shadow-[0_18px_50px_rgba(49,42,29,.17)]">
                  {user ? (
                    <>
                      <div className="flex items-center gap-3 rounded-[13px] bg-[linear-gradient(120deg,#f4f6ed,#fffdf9)] p-3">
                        <span className="relative grid size-11 shrink-0 place-items-center overflow-hidden rounded-full border border-white bg-[#e7eddd] text-sm font-bold text-[#607747] shadow-sm">
                          {user.photo && (user.photo.startsWith("http") || user.photo.startsWith("/")) ? <Image src={user.photo} alt="" fill sizes="44px" unoptimized className="object-cover" /> : user.name?.trim()?.[0]?.toUpperCase() || <UserRound size={18} />}
                        </span>
                        <span className="min-w-0 flex-1">
                          <strong className="block truncate text-[13px] font-bold text-[#37392f]">{user.name || "PAPAYA customer"}</strong>
                          <small className="mt-0.5 block truncate text-[10px] text-[#858678]">{user.email}</small>
                        </span>
                      </div>
                      <p className="px-3 pb-1 pt-3 text-[8px] font-extrabold tracking-[.15em] text-[#929385]">YOUR ACCOUNT</p>
                      <Link href="/account" className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[11px] font-semibold text-[#55584d] transition hover:bg-[#f3f5ed] hover:text-[#52683a]">
                        <UserRound size={15} className="text-[#738657]" /> View profile
                        <ArrowRight size={13} className="ml-auto text-[#9a9b8e]" />
                      </Link>
                      <Link href="/account/security" className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-[11px] font-semibold text-[#55584d] transition hover:bg-[#f3f5ed] hover:text-[#52683a]">
                        <Settings2 size={15} className="text-[#738657]" /> Account settings
                        <ArrowRight size={13} className="ml-auto text-[#9a9b8e]" />
                      </Link>
                    </>
                  ) : (
                    <Link href="/login" className="flex items-center gap-3 rounded-[13px] p-3 transition hover:bg-[#f3f5ed]">
                      <span className="grid size-10 place-items-center rounded-full bg-[#e7eddd] text-[#607747]"><LogIn size={17} /></span>
                      <span className="min-w-0 flex-1"><strong className="block text-[12px] text-[#37392f]">Welcome to PAPAYA</strong><small className="mt-1 block text-[10px] text-[#858678]">Sign in to open your profile</small></span>
                      <ArrowRight size={14} className="text-[#738657]" />
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile drawer */}
      <div
        className={`fixed inset-0 z-50 lg:hidden ${
          mobileMenuOpen ? "pointer-events-auto" : "pointer-events-none"
        }`}
        aria-hidden={!mobileMenuOpen}
      >
        <button
          type="button"
          aria-label="Close menu"
          onClick={() => setMobileMenuOpen(false)}
          className={`absolute inset-0 bg-[#201A14]/35 backdrop-blur-[2px] transition-opacity duration-300 ${
            mobileMenuOpen ? "opacity-100" : "opacity-0"
          }`}
        />

        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className={`absolute left-0 top-0 flex h-dvh w-[min(88vw,360px)] flex-col bg-surface-soft shadow-2xl transition-transform duration-300 ease-out ${
            mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <div className="flex h-[72px] items-center justify-between border-b border-border px-5">
            <Link
              href="/"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2"
            >
              <svg
                width="34"
                height="34"
                viewBox="0 0 46 42"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M19.5 29.5C11.5 28.5 5.5 21.5 5 11.5C13.5 11.5 20.5 17 20.5 26.5"
                  fill="#5A6E31"
                />
                <path
                  d="M22.5 19C19 14.5 19.5 8.5 24 4C28 8.5 28 14.5 23.5 19"
                  fill="#687D3B"
                />
                <path
                  d="M22 33.5C23 23.5 30 16.5 40 16C40 26.5 33.5 33.5 23.5 34.5"
                  fill="#53662C"
                />
              </svg>
              <span className="text-[19px] font-bold tracking-[0.06em] text-foreground">
                PAPAYA
              </span>
            </Link>
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setMobileMenuOpen(false)}
              className="flex h-10 w-10 items-center justify-center rounded-full border border-border bg-surface text-foreground"
            >
              <X className="h-[20px] w-[20px]" />
            </button>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-5">
            <Link
              href={user ? "/account" : "/login"}
              onClick={() => setMobileMenuOpen(false)}
              className="mb-5 flex items-center gap-3 rounded-2xl border border-border bg-surface p-3.5 shadow-[0_8px_24px_rgba(74,66,57,0.06)]"
            >
              <span className="grid h-[54px] w-[54px] shrink-0 place-items-center rounded-full bg-[#e8eddf] text-lg font-bold text-brand">{user?.name?.[0]?.toUpperCase() || "?"}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[15px] font-bold text-foreground">
                  {user?.name || "Welcome to PAPAYA"}
                </p>
                <p className="mt-0.5 truncate text-[12.5px] text-muted">
                  {user?.email || "Sign in to view your account"}
                </p>
              </div>
              <ChevronRight className="h-4 w-4 text-muted" />
            </Link>

            <div className="relative mb-5 flex h-[46px] items-center rounded-xl border border-border bg-surface px-3.5">
              <Search className="mr-2.5 h-4 w-4 text-muted" />
              <input
                type="text"
                value={searchQuery}
                onFocus={() => setSearchFocused(true)}
                onBlur={() => window.setTimeout(() => setSearchFocused(false), 130)}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); openSearchPage(); } }}
                placeholder="Search products..."
                aria-label="Search products"
                className="store-search-input w-full appearance-none border-0 bg-transparent text-[14px] text-foreground placeholder:text-muted outline-none focus:border-0 focus:outline-none focus:ring-0 focus-visible:border-0 focus-visible:outline-none focus-visible:ring-0"
              />
              {productSuggestions(true)}
            </div>

            <nav className="space-y-1" aria-label="Mobile navigation links">
              {navItems.map((item) =>
                item.hasDropdown ? (
                  <div key={item.label}>
                    <button
                      type="button"
                      onClick={() => setShopOpen((open) => !open)}
                      aria-expanded={shopOpen}
                      className="flex w-full items-center justify-between rounded-xl px-3 py-3 text-[15px] font-semibold text-foreground"
                    >
                      <span>{item.label}</span>
                      <ChevronDown
                        className={`h-4 w-4 transition-transform ${shopOpen ? "rotate-180" : ""}`}
                      />
                    </button>
                    {shopOpen && (
                      <div className="ml-3 border-l border-border pl-3">
                        <Link
                          href="/shop"
                          onClick={() => {
                            openShopPage();
                            setMobileMenuOpen(false);
                          }}
                          className="block rounded-lg px-3 py-2.5 text-[14px] font-semibold text-foreground"
                        >
                          All Products
                        </Link>
                        {categoriesLoading ? (
                          <p className="px-3 py-2.5 text-[13px] text-muted" role="status">Loading categories…</p>
                        ) : categoriesError ? (
                          <div className="px-3 py-2.5 text-[12px] text-[#9f4336]" role="alert">
                            <p>{categoriesError}</p>
                            <button type="button" onClick={retryCategoryLoad} className="mt-1 font-bold underline">Try again</button>
                          </div>
                        ) : categories.length ? categories.map((category) => (
                            <Link
                              key={category._id}
                              href={`/shop?category=${encodeURIComponent(category.slug)}`}
                              onClick={() => {
                                openShopPage(category.slug);
                                setMobileMenuOpen(false);
                              }}
                              className="block rounded-lg px-3 py-2.5 text-[14px] text-muted"
                            >
                              {category.name}
                            </Link>
                          )) : <p className="px-3 py-2.5 text-[13px] text-muted">No categories available yet.</p>}
                      </div>
                    )}
                  </div>
                ) : (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className="block rounded-xl px-3 py-3 text-[15px] font-semibold text-foreground transition-colors hover:bg-surface-soft"
                  >
                    {item.label}
                  </Link>
                ),
              )}
            </nav>
          </div>

          <div className="grid grid-cols-2 gap-3 border-t border-border p-4">
            <Link
              href="/account/wishlist"
              onClick={() => setMobileMenuOpen(false)}
              className="flex h-[46px] items-center justify-center gap-2 rounded-xl border border-border bg-surface text-[13px] font-bold text-foreground"
            >
              <Heart className="h-[18px] w-[18px]" />
              Wishlist
            </Link>
            <Link
              href="/cart"
              onClick={() => setMobileMenuOpen(false)}
              className="flex h-[46px] items-center justify-center gap-2 rounded-xl bg-brand text-[13px] font-bold text-white"
            >
              <ShoppingCart className="h-[18px] w-[18px]" />
              Cart ({cartCount})
            </Link>
          </div>
        </aside>
      </div>
    </header>
  );
}
