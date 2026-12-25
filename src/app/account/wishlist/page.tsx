"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  ArrowRight,
  Heart,
  LoaderCircle,
  PackageCheck,
  ShoppingBag,
  ShoppingCart,
  Sparkles,
  Trash2,
} from "lucide-react";
import { api, money, type Product } from "@/lib/api";
import SweetAlert, { type SweetAlertMessage } from "../../components/ui/SweetAlert";

export default function WishlistPage() {
  const router = useRouter();
  const [items, setItems] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState("");
  const [alert, setAlert] = useState<SweetAlertMessage | null>(null);

  useEffect(() => {
    if (!localStorage.getItem("papaya_token")) {
      router.replace("/login?redirect=%2Faccount%2Fwishlist");
      return;
    }
    api<{ data: { wishlist: Product[] } }>("/users/me/wishlist")
      .then((response) => setItems(response.data.wishlist || []))
      .catch((requestError) => setError((requestError as Error).message))
      .finally(() => setLoading(false));
  }, [router]);

  async function remove(product: Product) {
    setBusy(product._id);
    setError("");
    try {
      const response = await api<{ data: { wishlist: Product[] } }>(
        `/users/me/wishlist/${product._id}`,
        { method: "DELETE" },
      );
      setItems(response.data.wishlist || []);
      window.dispatchEvent(
        new CustomEvent("papaya-wishlist-change", {
          detail: { productId: product._id, saved: false },
        }),
      );
      setAlert({
        title: "Removed from your wishlist",
        message: `${product.name} has been removed from your saved favorites.`,
        kind: "removed",
      });
    } catch (requestError) {
      setError((requestError as Error).message);
    } finally {
      setBusy("");
    }
  }

  async function addToCart(product: Product) {
    setBusy(product._id);
    setError("");
    try {
      await api("/cart/items", {
        method: "POST",
        body: JSON.stringify({ product: product._id, quantity: 1 }),
      });
      window.dispatchEvent(new Event("papaya-cart"));
      setAlert({
        title: "Added to your cart",
        message: `${product.name} is ready in your shopping cart.`,
        kind: "success",
      });
    } catch (requestError) {
      setError((requestError as Error).message);
    } finally {
      setBusy("");
    }
  }

  const totalValue = items.reduce((total, product) => total + product.price, 0);
  const availableCount = items.filter((product) => product.stock > 0).length;

  return (
    <div className="space-y-5">
      <section className="relative overflow-hidden rounded-[24px] border border-[#e8e3d7] bg-[radial-gradient(circle_at_90%_10%,#edf2e4,transparent_30%),linear-gradient(120deg,#fffdf8,#f5f2e9)] p-6 shadow-[0_10px_32px_rgba(65,55,37,.05)] sm:p-8">
        <div className="relative z-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 text-[9px] font-extrabold tracking-[.17em] text-[#718153]"><Sparkles size={13} /> YOUR PERSONAL COLLECTION</span>
            <h1 className="mt-3 font-serif text-3xl font-bold tracking-[-.035em] text-[#302d24] sm:text-[40px]">My Wishlist</h1>
            <p className="mt-2 max-w-md text-sm leading-6 text-[#777568]">All the PAPAYA favorites you want to come back to, gathered in one place.</p>
          </div>
          <Link href="/shop" className="inline-flex h-11 w-fit shrink-0 items-center gap-2 rounded-full bg-[#53683d] px-5 text-xs font-bold text-white shadow-[0_7px_17px_rgba(64,84,45,.15)] transition hover:bg-[#40552f]">
            <ShoppingBag size={15} /> Discover products <ArrowRight size={14} />
          </Link>
        </div>
      </section>

      <section className="overflow-hidden rounded-[20px] border border-border bg-surface shadow-[0_6px_24px_rgba(71,58,42,.035)]">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border px-5 py-4 sm:px-6">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-[.15em] text-[#8c927d]">SAVED FOR LATER</p>
            <h2 className="mt-1 font-serif text-xl font-bold text-foreground">Your favorites</h2>
          </div>
          {!loading && items.length > 0 && (
            <div className="flex flex-wrap gap-2 text-[10px] font-semibold">
              <span className="rounded-full bg-[#f1f4eb] px-3 py-2 text-[#5f7445]">{items.length} {items.length === 1 ? "item" : "items"}</span>
              <span className="rounded-full bg-[#f7f3e9] px-3 py-2 text-[#8d7542]">{availableCount} available</span>
              <span className="rounded-full border border-[#ece9df] bg-white px-3 py-2 text-[#56594d]">{money(totalValue)} total</span>
            </div>
          )}
        </div>

        {error && <p role="alert" className="mx-5 mt-5 rounded-xl border border-[#efd5cc] bg-[#fff6f2] p-3 text-sm text-[#9f4336] sm:mx-6">{error}</p>}

        {loading ? (
          <div className="grid gap-4 p-5 sm:grid-cols-2 xl:grid-cols-3 sm:p-6">
            {[1, 2, 3].map((item) => <div key={item} className="overflow-hidden rounded-2xl border border-border"><div className="aspect-[4/3] animate-pulse bg-surface-soft" /><div className="space-y-3 p-4"><div className="h-3 w-1/3 animate-pulse rounded bg-surface-soft" /><div className="h-4 w-2/3 animate-pulse rounded bg-surface-soft" /><div className="h-9 animate-pulse rounded-lg bg-surface-soft" /></div></div>)}
          </div>
        ) : items.length ? (
          <div className="grid gap-4 p-5 sm:grid-cols-2 xl:grid-cols-3 sm:p-6">
            {items.map((product) => (
              <article key={product._id} className="group flex h-full flex-col overflow-hidden rounded-2xl border border-[#e9e5da] bg-[#fffdf9] shadow-[0_4px_16px_rgba(68,52,32,.035)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_13px_30px_rgba(68,52,32,.1)]">
                <Link href={`/shop/${product._id}`} className="relative block aspect-[4/3] overflow-hidden bg-[#f4f1e9]" aria-label={`View ${product.name}`}>
                  <Image src={product.image} alt={product.name} fill sizes="(max-width:640px) 100vw, (max-width:1280px) 50vw, 33vw" className="object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
                  <span className={`absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[9px] font-bold shadow-sm ${product.stock ? "bg-white/95 text-[#53683d]" : "bg-[#fff0ed] text-[#a64d3c]"}`}>
                    <i className={`size-1.5 rounded-full ${product.stock ? "bg-[#718952]" : "bg-[#b55240]"}`} />
                    {product.stock ? product.stock < 10 ? `Only ${product.stock} left` : "In stock" : "Sold out"}
                  </span>
                  <span className="absolute right-3 top-3 grid size-9 place-items-center rounded-full border border-[#f0d4d2] bg-[#fff4f3] text-[#c83f43] shadow-sm"><Heart size={17} fill="currentColor" /></span>
                </Link>
                <div className="flex flex-1 flex-col p-4">
                  <p className="truncate text-[9px] font-bold uppercase tracking-[.14em] text-[#77875b]">{typeof product.category === "object" ? product.category.name : "PAPAYA COLLECTION"}</p>
                  <Link href={`/shop/${product._id}`} className="mt-1.5 line-clamp-1 text-[15px] font-bold text-[#33342b] transition-colors hover:text-brand">{product.name}</Link>
                  <p className="mt-2 line-clamp-2 min-h-9 text-[11px] leading-[1.65] text-[#777668]">{product.description || "Thoughtfully selected natural goodness for your everyday."}</p>
                  <div className="mt-auto flex items-end justify-between gap-3 border-t border-[#efede6] pt-3.5">
                    <div><span className="block text-[9px] text-[#898777]">Price</span><strong className="mt-0.5 block text-[15px] font-bold text-[#3e512e]">{money(product.price)}</strong></div>
                    <button type="button" disabled={!product.stock || busy === product._id} onClick={() => addToCart(product)} className="inline-flex h-9 items-center justify-center gap-1.5 rounded-full bg-brand px-3.5 text-[10px] font-bold text-white transition hover:bg-[#40552f] disabled:cursor-not-allowed disabled:bg-[#b9b9ad]">
                      {busy === product._id ? <LoaderCircle size={14} className="animate-spin" /> : <ShoppingCart size={14} />} Add to cart
                    </button>
                  </div>
                  <button type="button" disabled={busy === product._id} onClick={() => remove(product)} className="mt-3 inline-flex h-9 w-full items-center justify-center gap-1.5 rounded-lg border border-[#eee9e2] text-[10px] font-semibold text-[#93877d] transition hover:border-[#efd5d0] hover:bg-[#fff5f2] hover:text-[#a34335] disabled:opacity-50">
                    {busy === product._id ? <LoaderCircle size={13} className="animate-spin" /> : <Trash2 size={13} />} Remove from wishlist
                  </button>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="grid justify-items-center px-6 py-14 text-center sm:py-20">
            <span className="grid size-16 place-items-center rounded-[22px] bg-[#eef2e6] text-[#63784a]"><Heart size={27} /></span>
            <span className="mt-5 text-[9px] font-extrabold tracking-[.16em] text-[#899477]">A LITTLE ROOM FOR GOOD THINGS</span>
            <h3 className="mt-2 font-serif text-2xl font-bold text-[#34352d]">Your wishlist is waiting</h3>
            <p className="mt-2 max-w-sm text-sm leading-6 text-muted">Tap the heart on anything you love and it will be waiting for you here.</p>
            <Link href="/shop" className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-brand px-5 text-xs font-bold text-white transition hover:bg-[#40552f]">Explore the shop <ArrowRight size={14} /></Link>
          </div>
        )}
      </section>
      <SweetAlert alert={alert} onClose={() => setAlert(null)} />
    </div>
  );
}
