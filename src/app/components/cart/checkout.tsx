"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, type FormEvent } from "react";
import { isValidPhoneNumber, parsePhoneNumber } from "libphonenumber-js/max";
import PhoneInput from "react-phone-number-input";
import flags from "react-phone-number-input/flags";
import {
  ArrowRight,
  Check,
  LoaderCircle,
  LockKeyhole,
  Tag,
  Truck,
} from "lucide-react";
import { api, getSessionUser, money, type Product } from "@/lib/api";

type CartItem = { product: Product; quantity: number };
type Preview = {
  coupon: { code: string; type: string; value: number };
  discount: number;
  shippingCost: number;
  total: number;
  isFreeOrder: boolean;
};

function normalizeStoredPhone(value?: string) {
  const phone = value?.trim().replace(/[\s().-]/g, "");
  if (!phone || !isValidPhoneNumber(phone, "EG")) return "";
  return parsePhoneNumber(phone, "EG")?.number || "";
}

export default function CheckoutSection() {
  const router = useRouter();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [couponCode, setCouponCode] = useState("");
  const [coupon, setCoupon] = useState<Preview | null>(null);
  const [couponMessage, setCouponMessage] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [phoneTouched, setPhoneTouched] = useState(false);
  const [street, setStreet] = useState("");
  const [city, setCity] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("cash");
  useEffect(() => {
    if (!localStorage.getItem("papaya_token")) {
      router.replace(`/login?redirect=${encodeURIComponent("/checkout")}`);
      return;
    }
    const user = getSessionUser();
    if (user) setName(user.name);
    Promise.all([
      api<{ data: { cart: { items: CartItem[] } } }>("/cart"),
      api<{
        data: {
          user: {
            phone?: string;
            addresses?: {
              street: string;
              city: string;
              phone?: string;
              isDefault: boolean;
            }[];
          };
        };
      }>("/users/me"),
    ])
      .then(([cartResponse, userResponse]) => {
        setItems(cartResponse.data.cart.items || []);
        setPhone(normalizeStoredPhone(userResponse.data.user.phone));
        const address = userResponse.data.user.addresses?.find(
          (a) => a.isDefault,
        );
        if (address) {
          setStreet(address.street);
          setCity(address.city);
          if (address.phone) setPhone(normalizeStoredPhone(address.phone));
        }
      })
      .catch((e) => setError((e as Error).message))
      .finally(() => setLoading(false));
  }, [router]);
  const subtotal = useMemo(
    () =>
      items.reduce(
        (sum, item) => sum + (item.product?.price || 0) * item.quantity,
        0,
      ),
    [items],
  );
  const shipping = coupon?.shippingCost ?? 40;
  const discount = coupon?.discount ?? 0;
  const total = coupon?.total ?? subtotal + 40;
  const phoneIsValid = phone ? isValidPhoneNumber(phone) : false;
  const phoneError = phoneTouched
    ? !phone
      ? "Phone number is required."
      : phoneIsValid
        ? ""
        : "Enter a complete valid number for the selected country."
    : "";
  async function applyCoupon() {
    setCoupon(null);
    setCouponMessage("");
    try {
      const result = await api<{ data: Preview }>("/coupons/validate", {
        method: "POST",
        body: JSON.stringify({ code: couponCode, subtotal }),
      });
      setCoupon(result.data);
      setCouponMessage(
        result.data.coupon.type === "free_shipping"
          ? "Free shipping has been applied."
          : `${money(result.data.discount)} discount applied.`,
      );
    } catch (e) {
      setCouponMessage((e as Error).message);
    }
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!items.length) {
      setError("Your cart is empty.");
      return;
    }
    setError("");
    if (!phoneIsValid) {
      setPhoneTouched(true);
      setError("Enter a complete valid phone number for the selected country.");
      return;
    }
    if (paymentMethod !== "cash") {
      setError("Card payments are temporarily unavailable.");
      return;
    }
    setBusy(true);
    try {
      const result = await api<{ data: { order: { _id: string } } }>(
        "/orders",
        {
          method: "POST",
          body: JSON.stringify({
            shippingAddress: { street, city, phone },
            paymentMethod,
            couponCode: coupon?.coupon.code,
          }),
        },
      );
      window.dispatchEvent(new Event("papaya-cart"));
      router.replace(`/account/orders?placed=${result.data.order._id}`);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }
  if (loading)
    return (
      <main className="site-container grid min-h-[55vh] place-items-center text-sm text-muted">
        <LoaderCircle className="animate-spin" /> Loading checkout…
      </main>
    );
  return (
    <section className="site-container min-h-[60vh] py-8 sm:py-12">
      <div className="mb-8">
        <p className="text-[10px] font-bold tracking-[.2em] text-accent">
          ALMOST YOURS
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold">Checkout</h1>
      </div>
      {error && (
        <p
          role="alert"
          className="mb-5 rounded-xl border border-[#efd5cc] bg-[#fff6f2] px-4 py-3 text-sm text-[#9f4336]"
        >
          {error}
        </p>
      )}
      {items.length === 0 ? (
        <div className="rounded-2xl border border-border bg-surface p-10 text-center">
          <h2 className="font-serif text-xl font-bold">Your cart is empty</h2>
          <Link
            href="/shop"
            className="mt-4 inline-flex rounded-full bg-brand px-5 py-3 text-sm font-bold text-white"
          >
            Back to shop
          </Link>
        </div>
      ) : (
        <form
          onSubmit={submit}
          className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]"
        >
          <div className="grid gap-5">
            <section className="rounded-2xl border border-border bg-surface p-5 sm:p-7">
              <h2 className="text-lg font-bold">Delivery details</h2>
              <p className="mt-1 text-sm text-muted">
                We’ll use these details to deliver your order.
              </p>
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                <label className="grid gap-1.5 text-xs font-semibold text-ink-soft">
                  Full name
                  <input
                    className="h-11 rounded-lg border border-border bg-background px-3 text-sm"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </label>
                <label className="grid gap-1.5 text-xs font-semibold text-ink-soft">
                  Phone number
                  <PhoneInput
                    className="checkout-phone-input h-11 rounded-lg border border-border bg-background px-3 text-sm transition-colors focus-within:border-brand/50"
                    defaultCountry="EG"
                    international
                    countryCallingCodeEditable={false}
                    flags={flags}
                    autoComplete="tel"
                    required
                    value={phone || undefined}
                    onChange={(value) => {
                      setPhone(value || "");
                      setPhoneTouched(true);
                    }}
                    onBlur={() => setPhoneTouched(true)}
                    countrySelectProps={{ "aria-label": "Phone country code" }}
                    numberInputProps={{
                      "aria-label": "Phone number",
                      "aria-invalid": phoneTouched && !phoneIsValid,
                      "aria-describedby": "checkout-phone-hint",
                      placeholder: "Phone number",
                      className:
                        "PhoneInputInput h-full min-w-0 flex-1 border-0 bg-transparent py-0 pl-2 text-sm text-foreground outline-none placeholder:text-muted focus:border-0 focus:outline-none focus:ring-0 focus-visible:outline-none focus-visible:ring-0",
                    }}
                  />
                  <small
                    id="checkout-phone-hint"
                    role={phoneError ? "alert" : undefined}
                    className={`text-[11px] font-normal ${phoneError ? "text-[#9f4336]" : "text-muted"}`}
                  >
                    {phoneError ||
                      "Choose your country, then enter a complete phone number."}
                  </small>
                </label>
                <label className="grid gap-1.5 text-xs font-semibold text-ink-soft sm:col-span-2">
                  Street address
                  <input
                    className="h-11 rounded-lg border border-border bg-background px-3 text-sm"
                    required
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    placeholder="Building, street, area"
                  />
                </label>
                <label className="grid gap-1.5 text-xs font-semibold text-ink-soft">
                  City
                  <input
                    className="h-11 rounded-lg border border-border bg-background px-3 text-sm"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                  />
                </label>
              </div>
            </section>
            <section className="rounded-2xl border border-border bg-surface p-5 sm:p-7">
              <h2 className="text-lg font-bold">Payment method</h2>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {[
                  {
                    value: "cash",
                    title: "Cash on delivery",
                    text: "Pay when your order arrives.",
                  },
                  {
                    value: "card",
                    title: "Card",
                    text: "Temporarily unavailable until card payments are connected with Stripe.",
                  },
                ].map((option) => (
                  <label
                    key={option.value}
                    className={`rounded-xl border p-4 ${option.value === "card" ? "cursor-not-allowed border-border bg-[#f8f7f2] opacity-60" : `cursor-pointer ${paymentMethod === option.value ? "border-brand bg-[#f5f7ef]" : "border-border"}`}`}
                  >
                    <span className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={option.value}
                        checked={paymentMethod === option.value}
                        onChange={(e) => setPaymentMethod(e.target.value)}
                        disabled={option.value === "card"}
                        className="accent-brand"
                      />
                      <strong className="text-sm">{option.title}</strong>
                    </span>
                    <small className="ml-6 mt-2 block text-xs leading-5 text-muted">
                      {option.text}
                    </small>
                  </label>
                ))}
              </div>
            </section>
          </div>
          <aside className="rounded-2xl border border-border bg-surface p-5 sm:p-6">
            <h2 className="font-serif text-xl font-bold">Order summary</h2>
            <div className="mt-4 max-h-[260px] space-y-3 overflow-y-auto">
              {items.map(
                ({ product, quantity }) =>
                  product && (
                    <div key={product._id} className="flex items-center gap-3">
                      <span className="relative h-12 w-12 overflow-hidden rounded-lg bg-surface-soft">
                        <Image
                          src={product.image}
                          alt={product.name}
                          fill
                          sizes="48px"
                          className="object-cover"
                        />
                      </span>
                      <div className="min-w-0 flex-1">
                        <strong className="block truncate text-xs">
                          {product.name}
                        </strong>
                        <small className="text-muted">Qty {quantity}</small>
                      </div>
                      <strong className="text-xs">
                        {money(product.price * quantity)}
                      </strong>
                    </div>
                  ),
              )}
            </div>
            <div className="mt-4 flex gap-2">
              <label className="relative flex h-10 min-w-0 flex-1 items-center rounded-lg border border-border bg-background px-3">
                <Tag size={15} className="text-muted" />
                <input
                  value={couponCode}
                  onChange={(e) => {
                    setCouponCode(e.target.value);
                    setCoupon(null);
                    setCouponMessage("");
                  }}
                  placeholder="Coupon code"
                  className="w-full bg-transparent pl-2 text-xs uppercase outline-none"
                />
              </label>
              <button
                type="button"
                onClick={applyCoupon}
                disabled={!couponCode.trim()}
                className="rounded-lg border border-border px-3 text-xs font-bold text-brand disabled:opacity-40"
              >
                Apply
              </button>
            </div>
            {couponMessage && (
              <p
                className={`mt-2 text-xs ${coupon ? "text-brand" : "text-[#a34335]"}`}
                role="status"
              >
                {coupon && <Check size={13} className="mr-1 inline" />}
                {couponMessage}
              </p>
            )}
            <div className="mt-5 grid gap-3 border-t border-border pt-4 text-sm">
              <div className="flex justify-between text-muted">
                <span>Subtotal</span>
                <span>{money(subtotal)}</span>
              </div>
              <div className="flex justify-between text-muted">
                <span className="flex items-center gap-1">
                  <Truck size={14} /> Shipping
                </span>
                <span>
                  {shipping === 0 ? (
                    <strong className="text-brand">Free</strong>
                  ) : (
                    money(shipping)
                  )}
                </span>
              </div>
              {discount > 0 && (
                <div className="flex justify-between text-brand">
                  <span>Discount</span>
                  <span>−{money(discount)}</span>
                </div>
              )}
              <div className="flex justify-between border-t border-border pt-3 text-base font-bold">
                <span>Total</span>
                <span>{money(total)}</span>
              </div>
            </div>
            {coupon?.isFreeOrder && (
              <p className="mt-3 rounded-lg bg-[#edf3e4] p-3 text-xs font-semibold text-brand">
                Your order qualifies for free items and delivery.
              </p>
            )}
            <button
              type="submit"
              disabled={busy || !phoneIsValid}
              className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand text-sm font-bold text-white hover:bg-brand-dark disabled:opacity-60"
            >
              {busy ? (
                <LoaderCircle size={16} className="animate-spin" />
              ) : (
                <LockKeyhole size={15} />
              )}{" "}
              {busy ? "Placing your order…" : "Place order"}
              <ArrowRight size={15} />
            </button>
            <p className="mt-3 text-center text-[10px] text-muted">
              Your final total is confirmed securely by the store.
            </p>
          </aside>
        </form>
      )}
    </section>
  );
}
