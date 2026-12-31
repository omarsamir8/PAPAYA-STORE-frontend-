"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Heart,
  LayoutGrid,
  LoaderCircle,
  PackageCheck,
  Search,
  ShoppingCart,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { api, money, type Product } from "@/lib/api";
import { useWishlist } from "@/lib/useWishlist";
import SweetAlert, { type SweetAlertMessage } from "../ui/SweetAlert";

type Category = { _id: string; name: string; slug: string };
type ApiResult<T> = {
  data: T;
  results?: number;
  pagination?: {
    totalProducts: number;
    totalPages: number;
    currentPage: number;
  };
};

function getPageItems(currentPage: number, totalPages: number) {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index + 1);
  }

  if (currentPage <= 4) {
    return [1, 2, 3, 4, "...", totalPages];
  }

  if (currentPage >= totalPages - 3) {
    return [
      1,
      "...",
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
      totalPages,
    ];
  }

  return [
    1,
    "...",
    currentPage - 1,
    currentPage,
    currentPage + 1,
    "...",
    totalPages,
  ];
}

function ShopPageContent({
  initialSearch,
  initialCategory,
}: {
  initialSearch: string;
  initialCategory: string;
}) {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState(initialCategory);
  const [sort, setSort] = useState("popular");
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [totalProducts, setTotalProducts] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);
  const [busy, setBusy] = useState("");
  const [wishlistBusy, setWishlistBusy] = useState("");
  const [alert, setAlert] = useState<SweetAlertMessage | null>(null);
  const { productIds, toggle } = useWishlist();
  useEffect(() => {
    let alive = true;
    api<ApiResult<{ categories: Category[] }>>("/category/getAll?limit=100", {
      auth: false,
    })
      .then((r) => {
        if (alive) setCategories(r.data.categories || []);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);
  useEffect(() => {
    let alive = true;
    const timer = setTimeout(() => {
      setLoading(true);
      setError("");
      const params = new URLSearchParams({ page: String(page), limit: "12" });
      if (search.trim()) params.set("search", search.trim());
      if (category) params.set("category", category);
      if (sort === "price-asc" || sort === "price-desc")
        params.set("sort", sort);
      api<ApiResult<{ products: Product[] }>>(`/product?${params}`, {
        auth: false,
      })
        .then((r) => {
          if (alive) {
            setProducts(r.data.products || []);
            setPages(r.pagination?.totalPages || 1);
            setTotalProducts(r.pagination?.totalProducts || r.results || 0);
          }
        })
        .catch((e) => {
          if (alive) setError((e as Error).message);
        })
        .finally(() => {
          if (alive) {
            window.setTimeout(() => {
              if (alive) setLoading(false);
            }, 550);
          }
        });
    }, 180);
    return () => {
      alive = false;
      clearTimeout(timer);
    };
  }, [page, search, category, sort, refreshKey]);
  useEffect(() => {
    const refreshShop = (event: Event) => {
      const selectedCategory =
        (event as CustomEvent<{ category?: string }>).detail?.category || "";

      setSearch("");
      setCategory(selectedCategory);
      setSort("popular");
      setPage(1);
      setLoading(true);
      setRefreshKey((key) => key + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const storedRefresh = sessionStorage.getItem("papaya-shop-refresh");
    if (storedRefresh) {
      sessionStorage.removeItem("papaya-shop-refresh");
      refreshShop(
        new CustomEvent("papaya-shop-open", {
          detail: JSON.parse(storedRefresh) as { category?: string },
        }),
      );
    }

    window.addEventListener("papaya-shop-open", refreshShop);
    return () => window.removeEventListener("papaya-shop-open", refreshShop);
  }, []);
  const filteredProducts = useMemo(
    () =>
      sort === "price-asc" || sort === "price-desc"
        ? products
        : [...products].sort((a, b) => a.name.localeCompare(b.name)),
    [products, sort],
  );
  async function addToCart(product: Product) {
    if (!localStorage.getItem("papaya_token")) {
      router.push(
        `/login?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`,
      );
      return;
    }
    setBusy(product._id);
    try {
      await api("/cart/items", {
        method: "POST",
        body: JSON.stringify({ product: product._id, quantity: 1 }),
      });
      setAlert({ title: "Added to your cart", message: `${product.name} is ready in your shopping cart.`, kind: "success" });
      window.dispatchEvent(new Event("papaya-cart"));
    } catch (e) {
      setAlert({ title: "Could not add item", message: (e as Error).message, kind: "removed" });
    } finally {
      setBusy("");
    }
  }
  async function toggleWishlist(product: Product) {
    if (!localStorage.getItem("papaya_token")) {
      router.push(
        `/login?redirect=${encodeURIComponent(window.location.pathname + window.location.search)}`,
      );
      return;
    }
    setWishlistBusy(product._id);
    try {
      const saved = await toggle(product._id);
      setAlert({ title: saved ? "Saved to your wishlist" : "Removed from your wishlist", message: saved ? `${product.name} is saved with your favorites.` : `${product.name} has been removed from your saved favorites.`, kind: saved ? "success" : "removed" });
    } catch (e) {
      setAlert({ title: "Wishlist update failed", message: (e as Error).message, kind: "removed" });
    } finally {
      setWishlistBusy("");
    }
  }
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div id="shop-products" className="site-container py-8 sm:py-12">
        <div className="mb-8 grid gap-5 sm:grid-cols-[minmax(0,1fr)_minmax(280px,360px)] sm:items-end">
          <div>
            <p className="text-[10px] font-bold tracking-[.2em] text-accent">
              THE PAPAYA COLLECTION
            </p>
            <h1 className="mt-2 font-serif text-3xl font-bold tracking-[-.025em] sm:text-4xl">
              Shop all products
            </h1>
            <p className="mt-2 text-sm text-muted">
              Good food, thoughtfully picked for your everyday.
            </p>
          </div>
          <label className="shop-search-shell flex h-12 w-full items-center gap-3 rounded-full border border-[#e8e2d5] bg-[#fffdf9] px-4 shadow-[0_3px_12px_rgba(54,47,30,.04)] transition-all focus-within:border-[#a4ae8d] focus-within:shadow-[0_5px_18px_rgba(82,101,54,.10)]">
            <Search size={17} className="shrink-0 text-[#7d806e]" />
            <input
              className="shop-search-input h-full min-w-0 flex-1 border-0 bg-transparent px-0 text-[13px] text-foreground outline-none placeholder:text-[#9a988c] focus:border-0 focus:outline-none focus:ring-0 focus-visible:outline-none"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search products…"
              aria-label="Search products"
            />
            {search && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setSearch("");
                  setPage(1);
                }}
                className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-[#888676] transition hover:bg-[#f0eee6] hover:text-foreground"
              >
                <X size={15} />
              </button>
            )}
          </label>
        </div>
        <section
          className="shop-filter-panel mb-6 rounded-2xl border border-[#e9e5da] bg-[#fffdf9] p-3.5 shadow-[0_4px_18px_rgba(61,52,34,.035)] sm:p-4"
          aria-label="Product filters"
        >
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div className="min-w-0">
              <div className="mb-2.5 flex items-center gap-2 text-[9px] font-bold tracking-[.14em] text-[#898778] uppercase">
                <LayoutGrid size={13} /> Browse by category
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  onClick={() => {
                    setCategory("");
                    setPage(1);
                  }}
                  className={`shop-category-chip rounded-full px-4 py-2.5 text-[11px] font-bold transition-all ${!category ? "selected bg-brand text-white shadow-[0_3px_9px_rgba(75,94,48,.18)]" : "bg-[#f6f4ed] text-[#666557] hover:bg-[#eeede4] hover:text-[#3e5030]"}`}
                >
                  All products
                </button>
                {categories.map((c) => (
                  <button
                    key={c._id}
                    onClick={() => {
                      setCategory(c.slug);
                      setPage(1);
                    }}
                    className={`shop-category-chip rounded-full px-4 py-2.5 text-[11px] font-semibold transition-all ${category === c.slug ? "selected bg-brand text-white shadow-[0_3px_9px_rgba(75,94,48,.18)]" : "bg-[#f6f4ed] text-[#666557] hover:bg-[#eeede4] hover:text-[#3e5030]"}`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>
            <label className="shop-sort-control flex min-h-11 shrink-0 items-center gap-2.5 self-start rounded-xl border border-[#ebe7dc] bg-[#faf9f4] px-3.5 text-xs text-[#737365] lg:self-auto">
              <SlidersHorizontal size={15} className="text-[#6d7d54]" />
              <span className="font-medium">Sort by</span>
              <select
                value={sort}
                onChange={(e) => {
                  setSort(e.target.value);
                  setPage(1);
                }}
                className="shop-sort-select min-w-0 border-0 bg-transparent py-2 pl-1 pr-1 font-semibold text-[#3f4136] outline-none focus:border-0 focus:outline-none focus:ring-0"
              >
                <option value="popular">Recently added</option>
                <option value="price-asc">Price: low to high</option>
                <option value="price-desc">Price: high to low</option>
              </select>
            </label>
          </div>
        </section>
        {error && (
          <div
            role="alert"
            className="mb-6 flex items-center justify-between rounded-xl border border-[#efd5cc] bg-[#fff6f2] p-4 text-sm text-[#9f4336]"
          >
            <span>{error}</span>
            <button
              onClick={() => setPage((p) => p)}
              className="font-bold underline"
            >
              Retry
            </button>
          </div>
        )}
        {loading ? (
          <div aria-busy="true" aria-label="Loading products">
            <p className="mb-4 flex items-center gap-2 text-xs text-muted" role="status">
              <LoaderCircle size={14} className="animate-spin text-brand" />
              Refreshing the PAPAYA collection…
            </p>
            <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 12 }, (_, i) => (
                <div
                  key={i}
                  className="animate-pulse overflow-hidden rounded-2xl border border-[#e9e5da] bg-[#fffdf9]"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#eeeae1]">
                    <div className="absolute inset-0 -translate-x-full bg-gradient-to-r from-transparent via-white/45 to-transparent animate-[shimmer_1.5s_infinite]" />
                  </div>
                  <div className="space-y-3 p-3.5 sm:p-4">
                    <div className="h-2.5 w-1/3 rounded-full bg-[#e9e5da]" />
                    <div className="h-4 w-4/5 rounded-full bg-[#e5e1d7]" />
                    <div className="h-3 w-full rounded-full bg-[#eeeae1]" />
                    <div className="h-3 w-2/3 rounded-full bg-[#eeeae1]" />
                    <div className="mt-4 flex items-end justify-between border-t border-[#efede6] pt-3">
                      <div className="space-y-2">
                        <div className="h-2 w-10 rounded-full bg-[#eeeae1]" />
                        <div className="h-4 w-16 rounded-full bg-[#e5e1d7]" />
                      </div>
                      <div className="h-9 w-20 rounded-full bg-[#dfe5d5]" />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : filteredProducts.length ? (
          <>
            <p className="mb-4 text-xs text-muted">
              Showing {filteredProducts.length} of {totalProducts} products
            </p>
            <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-3 xl:grid-cols-4">
              {filteredProducts.map((product) => (
                <article
                  key={product._id}
                  className="shop-product-card group flex h-full flex-col overflow-hidden rounded-2xl border border-[#e9e5da] bg-[#fffdf9] shadow-[0_5px_20px_rgba(68,52,32,.04)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_14px_32px_rgba(68,52,32,.11)]"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#f4f1e9]">
                    <Link
                      href={`/shop/${product._id}`}
                      aria-label={`View ${product.name}`}
                    >
                      <Image
                        src={product.image}
                        alt={product.name}
                        fill
                        sizes="(max-width:640px) 50vw,25vw"
                        className="object-cover transition duration-500 group-hover:scale-[1.04]"
                      />
                    </Link>
                    <button
                      type="button"
                      disabled={wishlistBusy === product._id}
                      onClick={() => toggleWishlist(product)}
                      aria-label={productIds.has(product._id) ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
                      className={`absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full border border-white/70 shadow-sm transition hover:scale-105 disabled:opacity-60 ${productIds.has(product._id) ? "bg-[#fff0ef] text-[#c83f43]" : "bg-white/95 text-ink-soft hover:text-[#b33d3d]"}`}
                    >
                      <Heart size={17} fill={productIds.has(product._id) ? "currentColor" : "none"} />
                    </button>
                    <span
                      className={`absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[9px] font-bold shadow-sm ${!product.stock ? "bg-[#fff1ed] text-[#a64d3c]" : "bg-white/95 text-[#52683a]"}`}
                    >
                      <i
                        className={`h-1.5 w-1.5 rounded-full ${!product.stock ? "bg-[#b55240]" : "bg-[#718952]"}`}
                      />
                      {product.stock
                        ? product.stock < 10
                          ? `Only ${product.stock} left`
                          : "In stock"
                        : "Sold out"}
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col p-3.5 sm:p-4">
                    <div className="flex items-center justify-between gap-2">
                      <p className="truncate text-[9px] font-bold uppercase tracking-[.14em] text-[#77875b]">
                        {typeof product.category === "object"
                          ? product.category?.name
                          : "PAPAYA"}
                      </p>
                      <span className="shrink-0 text-[9px] text-[#969384]">
                        Natural selection
                      </span>
                    </div>
                    <Link href={`/shop/${product._id}`} className="mt-1.5">
                      <h2 className="line-clamp-1 text-[14px] font-bold leading-5 text-[#33342b] transition-colors group-hover:text-brand sm:text-[15px]">
                        {product.name}
                      </h2>
                    </Link>
                    <p className="mt-1.5 line-clamp-2 min-h-[34px] text-[10px] leading-[1.65] text-[#777668] sm:text-[11px]">
                      {product.description ||
                        "Thoughtfully selected natural goodness for your everyday."}
                    </p>
                    <div className="mt-3 flex items-end justify-between gap-2 border-t border-[#efede6] pt-3">
                      <div className="min-w-0">
                        <span className="block text-[9px] text-[#898777]">
                          Price
                        </span>
                        <strong className="mt-0.5 block text-[14px] font-bold text-[#3e512e] sm:text-[15px]">
                          {money(product.price)}
                        </strong>
                      </div>
                      <button
                        type="button"
                        disabled={!product.stock || busy === product._id}
                        onClick={() => addToCart(product)}
                        className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full bg-brand px-3 text-[10px] font-bold text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:bg-[#b9b9ad] sm:px-3.5"
                        aria-label={`Add ${product.name} to cart`}
                      >
                        {busy === product._id ? (
                          <LoaderCircle size={14} className="animate-spin" />
                        ) : (
                          <ShoppingCart size={14} />
                        )}
                        <span className="hidden min-[420px]:inline">
                          Add to cart
                        </span>
                        <ArrowRight
                          size={12}
                          className="hidden min-[420px]:inline"
                        />
                      </button>
                    </div>
                    <div className="mt-2 flex items-center gap-1.5 text-[9px] text-[#898777]">
                      <PackageCheck
                        size={12}
                        className={
                          product.stock ? "text-[#718952]" : "text-[#ab5443]"
                        }
                      />
                      {product.stock
                        ? `${product.stock} available`
                        : "Currently unavailable"}
                    </div>
                  </div>
                </article>
              ))}
            </div>
            <div className="mt-8 flex items-center justify-center gap-3">
              <button
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-full border border-border bg-surface px-4 py-2 text-sm disabled:opacity-40"
              >
                Previous
              </button>
              <div className="flex items-center gap-1.5">
                {getPageItems(page, pages).map((item, index) => {
                  if (typeof item !== "number") {
                    return (
                    <span
                      key={`ellipsis-${index}`}
                      className="grid h-9 min-w-9 place-items-center text-xs text-muted"
                      aria-hidden="true"
                    >
                      ...
                    </span>
                    );
                  }

                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() => setPage(item)}
                      aria-label={`Go to page ${item}`}
                      aria-current={item === page ? "page" : undefined}
                      className={`grid h-9 min-w-9 place-items-center rounded-full border px-2 text-sm transition ${
                        item === page
                          ? "border-brand bg-brand text-white"
                          : "border-border bg-surface hover:border-brand hover:text-brand"
                      }`}
                    >
                      {item}
                    </button>
                  );
                })}
              </div>
              <button
                disabled={page >= pages}
                onClick={() => setPage((p) => Math.min(pages, p + 1))}
                className="rounded-full border border-border bg-surface px-4 py-2 text-sm disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </>
        ) : (
          <div className="grid justify-items-center rounded-3xl border border-border bg-surface px-6 py-16 text-center">
            <LayoutGrid className="text-brand" size={30} />
            <h2 className="mt-4 font-serif text-xl font-bold">
              Nothing here just yet
            </h2>
            <p className="mt-2 max-w-sm text-sm text-muted">
              Try another search or choose a different category.
            </p>
            <button
              onClick={() => {
                setSearch("");
                setCategory("");
              }}
              className="mt-5 rounded-full bg-brand px-5 py-2.5 text-sm font-bold text-white"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>
      <SweetAlert alert={alert} onClose={() => setAlert(null)} />
    </div>
  );
}

export default function ShopPage() {
  const searchParams = useSearchParams();
  const search = searchParams.get("search") || "";
  const category = searchParams.get("category") || "";

  return (
    <ShopPageContent
      key={JSON.stringify([search, category])}
      initialSearch={search}
      initialCategory={category}
    />
  );
}
