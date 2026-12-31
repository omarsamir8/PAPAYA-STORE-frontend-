"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import {
  ArrowRight,
  CheckCircle2,
  MessageSquareText,
  PenLine,
  Send,
  ShoppingBag,
  Sparkles,
  Star,
  X,
} from "lucide-react";
import { api, formatDate, type Product } from "@/lib/api";

type Review = {
  _id: string;
  description: string;
  rate: number;
  createdAt: string;
  user?: { name: string };
  product?: { _id: string; name: string; image?: string };
};

export default function ReviewsSection() {
  const router = useRouter();
  const [reviews, setReviews] = useState<Review[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [productsLoading, setProductsLoading] = useState(true);
  const [error, setError] = useState("");
  const [productError, setProductError] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [productId, setProductId] = useState("");
  const [rating, setRating] = useState(0);
  const [description, setDescription] = useState("");
  const [sending, setSending] = useState(false);
  const [formError, setFormError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    api<{ data: { reviews: Review[] } }>("/reviews/public", { auth: false })
      .then((result) => setReviews(result.data.reviews || []))
      .catch((err) => setError((err as Error).message))
      .finally(() => setLoading(false));
    api<{ data: { products: Product[] } }>("/product?limit=100", {
      auth: false,
    })
      .then((result) => setProducts(result.data.products || []))
      .catch((err) => setProductError((err as Error).message))
      .finally(() => setProductsLoading(false));
  }, []);

  const average = reviews.length
    ? reviews.reduce((total, review) => total + review.rate, 0) / reviews.length
    : 0;

  function openForm() {
    if (!localStorage.getItem("papaya_token")) {
      router.push("/login?redirect=%2Freviews");
      return;
    }
    setSubmitted(false);
    setFormError("");
    setFormOpen(true);
  }

  async function submitReview(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!productId || !rating) {
      setFormError(
        "Choose a product and select a rating.",
      );
      return;
    }
    setSending(true);
    setFormError("");
    try {
      await api("/reviews/create", {
        method: "POST",
        body: JSON.stringify({
          product: productId,
          rate: rating,
          ...(description.trim() ? { description: description.trim() } : {}),
        }),
      });
      setSubmitted(true);
      setDescription("");
      setRating(0);
      setProductId("");
    } catch (err) {
      setFormError((err as Error).message);
    } finally {
      setSending(false);
    }
  }

  return (
    <main className="site-container min-h-[60vh] py-8 sm:py-12">
      <section className="reviews-hero mx-auto max-w-6xl">
        <div className="reviews-hero-copy">
          <span className="reviews-eyebrow">
            <Sparkles size={14} /> THE PAPAYA COMMUNITY
          </span>
          <h1>
            Good food, <span>good words.</span>
          </h1>
          <p>
            See what our customers think, or share a little about your own
            PAPAYA experience.
          </p>
          <button
            type="button"
            onClick={openForm}
            className="reviews-create-button"
          >
            <PenLine size={15} /> Write a review <ArrowRight size={15} />
          </button>
        </div>
        <div className="reviews-summary-card">
          <div className="reviews-summary-icon">
            <MessageSquareText size={20} />
          </div>
          <span className="reviews-summary-label">CUSTOMER FEEDBACK</span>
          <strong>{reviews.length ? average.toFixed(1) : "Your voice"}</strong>
          {reviews.length ? (
            <>
              <span className="reviews-summary-stars">
                {Array.from({ length: 5 }, (_, i) => (
                  <Star
                    key={i}
                    size={14}
                    fill={i < Math.round(average) ? "currentColor" : "none"}
                  />
                ))}
              </span>
              <small>
                Average rating from {reviews.length} published{" "}
                {reviews.length === 1 ? "review" : "reviews"}
              </small>
            </>
          ) : (
            <small>
              Every honest review helps our community choose with confidence.
            </small>
          )}
        </div>
      </section>

      {error && (
        <p
          role="alert"
          className="mx-auto mt-6 max-w-6xl rounded-xl bg-[#fff0ec] p-4 text-sm text-[#9f4336]"
        >
          {error}
        </p>
      )}
      <section className="mx-auto mt-9 max-w-6xl">
        <div className="mb-5 flex items-end justify-between gap-4">
          <div>
            <span className="reviews-section-kicker">FROM OUR CUSTOMERS</span>
            <h2 className="reviews-section-title">Stories worth sharing</h2>
          </div>
          {!loading && reviews.length > 0 && (
            <span className="reviews-count">
              {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
            </span>
          )}
        </div>
        {loading ? (
          <div className="grid gap-4 md:grid-cols-2">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="h-44 animate-pulse rounded-2xl bg-surface"
              />
            ))}
          </div>
        ) : reviews.length ? (
          <div className="grid gap-4 md:grid-cols-2">
            {reviews.map((review) => (
              <article key={review._id} className="review-story-card">
                <div className="review-story-top">
                  <span className="review-quote-mark">“</span>
                  <span className="review-story-stars">
                    {Array.from({ length: 5 }, (_, i) => (
                      <Star
                        key={i}
                        size={14}
                        fill={i < review.rate ? "currentColor" : "none"}
                      />
                    ))}
                  </span>
                </div>
                {review.description && (
                  <p className="review-story-copy">{review.description}</p>
                )}
                <div className="review-product-link-wrap">
                  {review.product?._id ? (
                    <Link
                      href={`/shop/${review.product._id}`}
                      className="review-product-link"
                    >
                      <span className="review-product-icon">
                        <ShoppingBag size={15} />
                      </span>
                      <span>
                        <small>REVIEWED PRODUCT</small>
                        <strong>{review.product.name}</strong>
                      </span>
                      <ArrowRight size={15} className="review-product-arrow" />
                    </Link>
                  ) : (
                    <div className="review-product-link review-product-unavailable">
                      <span className="review-product-icon">
                        <MessageSquareText size={15} />
                      </span>
                      <span>
                        <small>PRODUCT</small>
                        <strong>Store feedback</strong>
                      </span>
                    </div>
                  )}
                </div>
                <div className="review-story-footer">
                  <div className="review-avatar">
                    {(review.user?.name || "P").slice(0, 1).toUpperCase()}
                  </div>
                  <div>
                    <strong>{review.user?.name || "PAPAYA customer"}</strong>
                    <small>{formatDate(review.createdAt)}</small>
                  </div>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="reviews-empty-state">
            <span>
              <MessageSquareText size={22} />
            </span>
            <h3>Be the first to share your experience</h3>
            <p>
              Your review can help someone find their new everyday favorite.
            </p>
            <button type="button" onClick={openForm}>
              Create the first review <ArrowRight size={14} />
            </button>
          </div>
        )}
      </section>

      {formOpen && (
        <div
          className="review-modal-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setFormOpen(false);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="review-form-title"
            className="review-modal"
          >
            <div className="review-modal-heading">
              <span className="review-modal-icon">
                <PenLine size={18} />
              </span>
              <button
                type="button"
                aria-label="Close review form"
                onClick={() => setFormOpen(false)}
                className="review-modal-close"
              >
                <X size={18} />
              </button>
              <span className="reviews-eyebrow">YOUR PAPAYA EXPERIENCE</span>
              <h2 id="review-form-title">Write a review</h2>
              <p>
                Tell us what you enjoyed. Your review will be checked by our
                team before it appears.
              </p>
            </div>
            {submitted ? (
              <div className="review-success">
                <span>
                  <CheckCircle2 size={25} />
                </span>
                <h3>Thank you for sharing!</h3>
                <p>
                  Your review is now with our team for approval. We appreciate
                  you taking the time.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSubmitted(false);
                    setFormOpen(false);
                  }}
                >
                  Done
                </button>
              </div>
            ) : (
              <form onSubmit={submitReview} className="review-form">
                <label htmlFor="review-product">
                  Product <i>*</i>
                </label>
                <select
                  id="review-product"
                  required
                  value={productId}
                  onChange={(event) => setProductId(event.target.value)}
                  disabled={productsLoading || products.length === 0}
                >
                  <option value="">
                    {productsLoading
                      ? "Loading products…"
                      : "Choose the product you tried"}
                  </option>
                  {products.map((product) => (
                    <option key={product._id} value={product._id}>
                      {product.name}
                    </option>
                  ))}
                </select>
                {productError && (
                  <p role="alert" className="review-form-note error">
                    {productError}
                  </p>
                )}
                {!productsLoading && !productError && products.length === 0 && (
                  <p className="review-form-note">
                    There are no products available to review right now.
                  </p>
                )}
                <fieldset className="review-rating-field">
                  <legend>
                    Your rating <i>*</i>
                  </legend>
                  <div
                    className="review-rating-picker"
                    role="radiogroup"
                    aria-label="Rating from 1 to 5 stars"
                  >
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        type="button"
                        role="radio"
                        aria-checked={rating === value}
                        aria-label={`${value} ${value === 1 ? "star" : "stars"}`}
                        onClick={() => setRating(value)}
                        className={value <= rating ? "selected" : ""}
                      >
                        <Star
                          size={28}
                          fill={value <= rating ? "currentColor" : "none"}
                        />
                      </button>
                    ))}
                  </div>
                  <small>
                    {rating
                      ? [
                          "",
                          "Not for me",
                          "Could be better",
                          "Good",
                          "Really good",
                          "Loved it",
                        ][rating]
                      : "Tap a star to rate"}
                  </small>
                </fieldset>
                <label htmlFor="review-description">
                  Your review <span className="font-normal">(optional)</span>
                </label>
                <textarea
                  id="review-description"
                  maxLength={1000}
                  rows={5}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder="What did you think? Share details that might help another customer…"
                />
                <div className="review-form-meta">
                  <span>Stars are enough if you prefer</span>
                  <span>{description.length}/1000</span>
                </div>
                {formError && (
                  <p role="alert" className="review-form-error">
                    {formError}
                  </p>
                )}
                <button
                  type="submit"
                  disabled={sending || productsLoading || products.length === 0}
                  className="review-submit-button"
                >
                  <Send size={15} />
                  {sending ? "Sending your review…" : "Submit review"}
                </button>
              </form>
            )}
          </section>
        </div>
      )}
    </main>
  );
}
