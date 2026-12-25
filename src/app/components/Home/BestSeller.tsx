"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowRight, Heart, LoaderCircle, PackageCheck, ShoppingCart } from "lucide-react";
import MotionCard from "../motion/MotionCard";
import { api, money, type Product } from "@/lib/api";
import { useWishlist } from "@/lib/useWishlist";
import SweetAlert, { type SweetAlertMessage } from "../ui/SweetAlert";

export default function BestSellingProducts() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState("");
  const [wishlistBusy, setWishlistBusy] = useState("");
  const [alert, setAlert] = useState<SweetAlertMessage | null>(null);
  const { productIds, toggle } = useWishlist();

  useEffect(() => {
    let active = true;
    api<{ data: { products: Product[] } }>("/product?limit=4", { auth: false })
      .then((response) => { if (active) setProducts(response.data.products || []); })
      .catch(() => { if (active) setProducts([]); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  async function add(product: Product) {
    if (!localStorage.getItem("papaya_token")) { router.push(`/login?redirect=${encodeURIComponent("/")}`); return; }
    setBusy(product._id);
    try {
      await api("/cart/items", { method: "POST", body: JSON.stringify({ product: product._id, quantity: 1 }) });
      setAlert({ title: "Added to your cart", message: `${product.name} is ready in your shopping cart.`, kind: "success" });
      window.dispatchEvent(new Event("papaya-cart"));
    } catch (error) { setAlert({ title: "Could not add item", message: (error as Error).message, kind: "removed" }); }
    finally { setBusy(""); }
  }

  async function wishlist(product: Product) {
    if (!localStorage.getItem("papaya_token")) { router.push(`/login?redirect=${encodeURIComponent("/")}`); return; }
    setWishlistBusy(product._id);
    try {
      const saved = await toggle(product._id);
      setAlert({ title: saved ? "Saved to your wishlist" : "Removed from your wishlist", message: saved ? `${product.name} is saved with your favorites.` : `${product.name} has been removed from your saved favorites.`, kind: saved ? "success" : "removed" });
    } catch (error) { setAlert({ title: "Wishlist update failed", message: (error as Error).message, kind: "removed" }); }
    finally { setWishlistBusy(""); }
  }

  return <section className="w-full bg-background py-8 lg:py-11"><div className="site-container">
    <div className="mb-7 flex items-end justify-between gap-4"><div><p className="text-[10px] font-bold tracking-[.18em] text-accent">HANDPICKED FOR YOU</p><h2 className="mt-2 font-serif text-[28px] font-bold sm:text-[36px]">Fresh from PAPAYA</h2><p className="mt-1 text-xs text-muted sm:text-sm">Natural favorites, ready for your everyday.</p></div><Link href="/shop" className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#e8e4d9] bg-[#fffdf9] px-4 py-2.5 text-xs font-bold text-brand transition hover:border-brand/30 hover:bg-[#f4f6ed]">Shop all <ArrowRight size={15}/></Link></div>
    {loading ? <div className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5">{Array.from({ length: 4 }, (_, index) => <div key={index} className="overflow-hidden rounded-2xl border border-border bg-surface"><div className="aspect-[4/3] animate-pulse bg-surface-soft"/><div className="space-y-3 p-4"><div className="h-3 w-1/3 animate-pulse rounded bg-surface-soft"/><div className="h-4 w-2/3 animate-pulse rounded bg-surface-soft"/><div className="h-8 animate-pulse rounded bg-surface-soft"/></div></div>)}</div> : products.length ? <div className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4 lg:gap-5">{products.map((product, index) => <MotionCard key={product._id} delay={index * .04} className="group h-full">
      <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-[#e9e5da] bg-[#fffdf9] shadow-[0_5px_20px_rgba(68,52,32,.04)] transition-all duration-200 group-hover:-translate-y-1 group-hover:shadow-[0_14px_32px_rgba(68,52,32,.11)]">
        <div className="relative aspect-[4/3] overflow-hidden bg-[#f4f1e9]"><Link href={`/shop/${product._id}`} aria-label={`View ${product.name}`}><Image src={product.image} alt={product.name} fill sizes="(max-width:640px) 50vw,25vw" className="object-cover transition duration-500 group-hover:scale-[1.04]"/></Link><button type="button" disabled={wishlistBusy === product._id} onClick={() => wishlist(product)} aria-label={productIds.has(product._id) ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`} className={`absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full border border-white/70 shadow-sm transition hover:scale-105 disabled:opacity-60 ${productIds.has(product._id) ? "bg-[#fff0ef] text-[#c83f43]" : "bg-white/95 text-ink-soft hover:text-[#b33d3d]"}`}><Heart size={17} fill={productIds.has(product._id) ? "currentColor" : "none"}/></button><span className={`absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1.5 text-[9px] font-bold shadow-sm ${!product.stock ? "bg-[#fff1ed] text-[#a64d3c]" : "bg-white/95 text-[#52683a]"}`}><i className={`h-1.5 w-1.5 rounded-full ${!product.stock ? "bg-[#b55240]" : "bg-[#718952]"}`}/>{product.stock ? product.stock < 10 ? `Only ${product.stock} left` : "In stock" : "Sold out"}</span></div>
        <div className="flex flex-1 flex-col p-3.5 sm:p-4"><div className="flex items-center justify-between gap-2"><p className="truncate text-[9px] font-bold uppercase tracking-[.14em] text-[#77875b]">{typeof product.category === "object" ? product.category?.name : "PAPAYA"}</p><span className="shrink-0 text-[9px] text-[#969384]">Natural selection</span></div><Link href={`/shop/${product._id}`} className="mt-1.5"><h3 className="line-clamp-1 text-[14px] font-bold leading-5 text-[#33342b] transition-colors group-hover:text-brand sm:text-[15px]">{product.name}</h3></Link><p className="mt-1.5 line-clamp-2 min-h-[34px] text-[10px] leading-[1.65] text-[#777668] sm:text-[11px]">{product.description || "Thoughtfully selected natural goodness for your everyday."}</p><div className="mt-3 flex items-end justify-between gap-2 border-t border-[#efede6] pt-3"><div className="min-w-0"><span className="block text-[9px] text-[#898777]">Price</span><strong className="mt-0.5 block text-[14px] font-bold text-[#3e512e] sm:text-[15px]">{money(product.price)}</strong></div><button type="button" disabled={!product.stock || busy === product._id} onClick={() => add(product)} className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-full bg-brand px-3 text-[10px] font-bold text-white transition hover:bg-brand-dark disabled:cursor-not-allowed disabled:bg-[#b9b9ad] sm:px-3.5" aria-label={`Add ${product.name} to cart`}>{busy === product._id ? <LoaderCircle size={14} className="animate-spin"/> : <ShoppingCart size={14}/>}<span className="hidden min-[420px]:inline">Add to cart</span><ArrowRight size={12} className="hidden min-[420px]:inline"/></button></div><div className="mt-2 flex items-center gap-1.5 text-[9px] text-[#898777]"><PackageCheck size={12} className={product.stock ? "text-[#718952]" : "text-[#ab5443]"}/>{product.stock ? `${product.stock} available` : "Currently unavailable"}</div></div>
      </article>
    </MotionCard>)}</div> : <div className="rounded-2xl border border-border bg-surface p-8 text-center text-sm text-muted">Our product collection is being refreshed. <Link href="/shop" className="font-bold text-brand">Visit the shop</Link></div>}
  </div><SweetAlert alert={alert} onClose={() => setAlert(null)}/></section>;
}
