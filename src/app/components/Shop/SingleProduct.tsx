"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowLeft,
  Check,
  Heart,
  LoaderCircle,
  Minus,
  Plus,
  ShieldCheck,
  Star,
  Truck,
} from "lucide-react";
import { api, money, type Product } from "@/lib/api";
import { useWishlist } from "@/lib/useWishlist";
import SweetAlert, { type SweetAlertMessage } from "../ui/SweetAlert";

type Review = {
  _id: string;
  user?: { name: string };
  description: string;
  rate: number;
  createdAt: string;
};

export default function ProductDetailsPage({ productId }: { productId: string }) {
  const router = useRouter();
  const { productIds, toggle } = useWishlist();
  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [busy, setBusy] = useState(false);
  const [wishlistBusy, setWishlistBusy] = useState(false);
  const [reviewBusy, setReviewBusy] = useState(false);
  const [tab, setTab] = useState("description");
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  const [alert, setAlert] = useState<SweetAlertMessage | null>(null);

  useEffect(() => {
    let alive = true;
    Promise.all([
      api<{ data: { product: Product } }>(`/product/special/${productId}`, { auth: false }),
      api<{ data: { reviews: Review[] } }>(`/reviews/public?product=${productId}`, { auth: false }),
    ])
      .then(([productResult, reviewResult]) => {
        if (!alive) return;
        setProduct(productResult.data.product);
        setReviews(reviewResult.data.reviews || []);
      })
      .catch((requestError) => {
        if (alive) setError((requestError as Error).message);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [productId]);

  function requireLogin() {
    if (localStorage.getItem("papaya_token")) return false;
    router.push(`/login?redirect=${encodeURIComponent(`/shop/${productId}`)}`);
    return true;
  }

  async function addCart() {
    if (!product || requireLogin()) return;
    setBusy(true);
    try {
      await api("/cart/items", {
        method: "POST",
        body: JSON.stringify({ product: product._id, quantity }),
      });
      window.dispatchEvent(new Event("papaya-cart"));
      setAlert({
        title: "Added to your cart",
        message: `${product.name} is ready in your shopping cart.`,
        kind: "success",
      });
    } catch (requestError) {
      setAlert({
        title: "Could not add item",
        message: (requestError as Error).message,
        kind: "removed",
      });
    } finally {
      setBusy(false);
    }
  }

  async function toggleProductWishlist() {
    if (!product || requireLogin()) return;
    setWishlistBusy(true);
    try {
      const saved = await toggle(product._id);
      setAlert({
        title: saved ? "Saved to your wishlist" : "Removed from your wishlist",
        message: saved
          ? `${product.name} is saved with your favorites.`
          : `${product.name} has been removed from your saved favorites.`,
        kind: saved ? "success" : "removed",
      });
    } catch (requestError) {
      setAlert({
        title: "Wishlist update failed",
        message: (requestError as Error).message,
        kind: "removed",
      });
    } finally {
      setWishlistBusy(false);
    }
  }

  async function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (requireLogin()) return;
    setReviewBusy(true);
    try {
      await api("/reviews/create", {
        method: "POST",
        body: JSON.stringify({
          product: productId,
          rate: rating,
          ...(reviewText.trim() ? { description: reviewText.trim() } : {}),
        }),
      });
      setReviewText("");
      setAlert({
        title: "Review sent for approval",
        message: `Thanks for sharing your thoughts about ${product?.name}. Your review will appear here once our team approves it.`,
        kind: "success",
      });
    } catch (requestError) {
      setAlert({
        title: "Could not send review",
        message: (requestError as Error).message,
        kind: "removed",
      });
    } finally {
      setReviewBusy(false);
    }
  }

  if (loading) {
    return (
      <main className="site-container grid min-h-[60vh] place-items-center text-sm text-muted">
        <LoaderCircle className="animate-spin" /> Loading product…
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="site-container grid min-h-[55vh] justify-items-center content-center text-center">
        <h1 className="font-serif text-2xl font-bold">We couldn’t find that product</h1>
        <p role="alert" className="mt-2 text-sm text-muted">{error}</p>
        <Link href="/shop" className="mt-5 inline-flex items-center gap-2 rounded-full bg-brand px-5 py-3 text-sm font-bold text-white">
          <ArrowLeft size={15} /> Back to shop
        </Link>
      </main>
    );
  }

  const average = reviews.length
    ? reviews.reduce((total, review) => total + review.rate, 0) / reviews.length
    : 0;
  const isSaved = productIds.has(product._id);

  return (
    <main className="site-container py-7 pb-14 sm:py-10">
      <nav className="mb-6 flex items-center gap-2 text-xs text-muted">
        <Link href="/" className="hover:text-brand">Home</Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-brand">Shop</Link>
        <span>/</span>
        <span className="truncate text-foreground">{product.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-[26px] border border-border bg-surface">
          <Image src={product.image} alt={product.name} fill priority sizes="(max-width:1024px) 100vw,50vw" className="object-cover" />
        </div>
        <section className="flex flex-col items-start pt-1">
          <p className="text-[10px] font-bold uppercase tracking-[.18em] text-accent">
            {typeof product.category === "object" ? product.category?.name : "PAPAYA STORE"}
          </p>
          <h1 className="mt-2 font-serif text-3xl font-bold leading-tight sm:text-4xl">{product.name}</h1>
          <div className="mt-3 flex items-center gap-2 text-[#d29b37]">
            <div className="flex">
              {Array.from({ length: 5 }, (_, index) => (
                <Star key={index} size={15} fill={index < Math.round(average) ? "currentColor" : "none"} />
              ))}
            </div>
            <span className="text-xs font-bold text-foreground">{average ? average.toFixed(1) : "New"}</span>
            <button type="button" onClick={() => setTab("reviews")} className="text-xs text-muted">({reviews.length} reviews)</button>
          </div>
          <p className="mt-5 text-3xl font-bold">{money(product.price)}</p>
          <p className="mt-4 max-w-xl text-sm leading-7 text-ink-soft">{product.description}</p>
          <div className="mt-5 rounded-xl bg-[#f4f6ed] px-4 py-3 text-xs font-semibold text-brand">
            {product.stock > 0
              ? product.stock < 10
                ? `Only ${product.stock} left in stock`
                : `In stock · ${product.stock} available`
              : "Currently out of stock"}
          </div>
          <div className="mt-6 flex w-full max-w-md gap-3">
            <div className="flex h-12 items-center rounded-xl border border-border bg-surface">
              <button type="button" disabled={quantity <= 1} onClick={() => setQuantity((current) => Math.max(1, current - 1))} className="grid h-full w-10 place-items-center disabled:opacity-40"><Minus size={15} /></button>
              <span className="w-8 text-center text-sm font-bold">{quantity}</span>
              <button type="button" disabled={quantity >= product.stock} onClick={() => setQuantity((current) => Math.min(product.stock, current + 1))} className="grid h-full w-10 place-items-center disabled:opacity-40"><Plus size={15} /></button>
            </div>
            <button disabled={!product.stock || busy} onClick={addCart} className="flex h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-brand px-4 text-sm font-bold text-white disabled:opacity-50">
              {busy ? <LoaderCircle size={16} className="animate-spin" /> : <Check size={16} />} Add to cart
            </button>
          </div>
          <button
            type="button"
            disabled={wishlistBusy}
            onClick={toggleProductWishlist}
            className={`mt-3 flex h-11 w-full max-w-md items-center justify-center gap-2 rounded-xl border text-sm font-semibold transition disabled:opacity-60 ${isSaved ? "border-[#f0d4d2] bg-[#fff4f3] text-[#c83f43]" : "border-border bg-surface text-foreground hover:border-brand/40"}`}
          >
            <Heart size={16} fill={isSaved ? "currentColor" : "none"} />
            {isSaved ? "Saved to wishlist" : "Save to wishlist"}
          </button>
          <div className="mt-7 grid w-full max-w-md grid-cols-2 gap-3">
            <div className="flex items-center gap-2 rounded-xl bg-surface-soft p-3 text-xs font-semibold"><Truck size={16} className="text-brand" /> Delivery from EGP 40</div>
            <div className="flex items-center gap-2 rounded-xl bg-surface-soft p-3 text-xs font-semibold"><ShieldCheck size={16} className="text-brand" /> Quality guaranteed</div>
          </div>
        </section>
      </div>

      <section className="mt-12">
        <div className="flex gap-5 border-b border-border">
          {["description", "reviews"].map((key) => (
            <button key={key} type="button" onClick={() => setTab(key)} className={`border-b-2 px-2 py-3 text-sm font-bold capitalize ${tab === key ? "border-brand text-brand" : "border-transparent text-muted"}`}>
              {key}{key === "reviews" ? ` (${reviews.length})` : ""}
            </button>
          ))}
        </div>
        {tab === "description" ? (
          <p className="max-w-3xl py-6 text-sm leading-7 text-ink-soft">{product.description}</p>
        ) : (
          <div className="grid gap-5 py-6 lg:grid-cols-[minmax(0,1fr)_360px]">
            <div className="grid content-start gap-3">
              {reviews.length ? reviews.map((review) => (
                <article key={review._id} className="rounded-2xl border border-border bg-surface p-5 shadow-sm transition-shadow hover:shadow-md">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#edf2e5] text-sm font-bold text-brand">{(review.user?.name || "Customer").slice(0, 1).toUpperCase()}</span>
                      <div className="min-w-0">
                        <strong className="block truncate text-sm">{review.user?.name || "Customer"}</strong>
                        <span className="mt-1 block text-[11px] text-muted">{new Date(review.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>
                      </div>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-[#fff7e8] px-2.5 py-1.5 text-xs font-bold text-[#ad7b24]"><Star size={13} fill="currentColor" /> {review.rate}.0</span>
                  </div>
                  <div className="mt-4 inline-flex max-w-full items-center rounded-lg border border-[#e8ebdf] bg-[#f7f8f2] px-3 py-2 text-[11px] font-semibold text-[#53683d]">
                    <span className="mr-1.5 shrink-0 text-[#858a77]">REVIEW FOR</span><span className="truncate">{product.name}</span>
                  </div>
                  <div className="my-4 flex gap-1 text-[#d29b37]">
                    {Array.from({ length: 5 }, (_, index) => <Star key={index} size={14} fill={index < review.rate ? "currentColor" : "none"} />)}
                  </div>
                  {review.description && (
                    <p className="text-sm leading-7 text-ink-soft">{review.description}</p>
                  )}
                </article>
              )) : <p className="text-sm text-muted">No published reviews yet. Be the first to share your experience.</p>}
            </div>
            <form onSubmit={submitReview} className="h-fit rounded-xl border border-border bg-surface p-4">
              <h3 className="font-bold">Write a review</h3>
              <label className="mt-3 grid gap-1 text-xs font-semibold">
                Rating
                <select value={rating} onChange={(event) => setRating(Number(event.target.value))} className="h-10 rounded-lg border border-border bg-background px-3">
                  {[5, 4, 3, 2, 1].map((value) => <option key={value} value={value}>{value} stars</option>)}
                </select>
              </label>
              <label className="mt-3 grid gap-1 text-xs font-semibold">
                Your experience <span className="font-normal text-muted">(optional)</span>
                <textarea maxLength={1000} rows={4} value={reviewText} onChange={(event) => setReviewText(event.target.value)} placeholder="Add a few words if you want…" className="rounded-lg border border-border bg-background p-3 text-sm font-normal" />
              </label>
              <button disabled={reviewBusy} className="mt-3 flex h-10 w-full items-center justify-center rounded-lg bg-brand text-sm font-bold text-white disabled:cursor-wait disabled:opacity-60">
                {reviewBusy ? <LoaderCircle size={15} className="animate-spin" /> : "Submit review"}
              </button>
            </form>
          </div>
        )}
      </section>
      <SweetAlert alert={alert} onClose={() => setAlert(null)} />
    </main>
  );
}
