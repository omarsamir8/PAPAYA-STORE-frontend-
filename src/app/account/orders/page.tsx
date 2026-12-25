"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  BadgeCheck,
  Box,
  Check,
  CircleDollarSign,
  Clock3,
  MapPin,
  Package,
  RefreshCw,
  Truck,
} from "lucide-react";
import { api, formatDate, money } from "@/lib/api";

type Order = {
  _id: string;
  createdAt: string;
  totalPrice: number;
  subtotal?: number;
  discount?: number;
  shippingCost?: number;
  status: string;
  paymentStatus: string;
  paymentMethod: string;
  shippingAddress?: { street?: string; city?: string; phone?: string };
  products: {
    product?: { _id: string; name: string; image?: string; slug?: string };
    quantity: number;
    price: number;
  }[];
};

const orderSteps = ["pending", "processing", "shipped", "delivered"];

function statusStyle(status: string) {
  if (status === "delivered") return "bg-[#eaf2e2] text-[#55713d]";
  if (status === "cancelled") return "bg-[#fff0ed] text-[#a64d3c]";
  if (status === "shipped") return "bg-[#edf2f8] text-[#4f6e91]";
  if (status === "processing") return "bg-[#f3eef9] text-[#755a98]";
  return "bg-[#fff4df] text-[#976c1c]";
}

export default function OrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async (quiet = false) => {
    if (quiet) setRefreshing(true);
    else setLoading(true);
    setError("");
    try {
      const response = await api<{ data: { orders: Order[] } }>("/orders/my-orders?limit=100");
      setOrders(response.data.orders || []);
    } catch (requestError) {
      setError((requestError as Error).message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    if (!localStorage.getItem("papaya_token")) {
      router.replace("/login?redirect=%2Faccount%2Forders");
      return;
    }
    void load();
  }, [load, router]);

  const deliveredCount = orders.filter((order) => order.status === "delivered").length;
  const activeCount = orders.filter((order) => ["pending", "processing", "shipped"].includes(order.status)).length;

  return (
    <div className="space-y-5">
      <section className="relative overflow-hidden rounded-[24px] border border-[#e8e3d7] bg-[radial-gradient(circle_at_90%_10%,#edf2e4,transparent_30%),linear-gradient(120deg,#fffdf8,#f5f2e9)] p-6 shadow-[0_10px_32px_rgba(65,55,37,.05)] sm:p-8">
        <div className="relative z-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 text-[9px] font-extrabold tracking-[.17em] text-[#718153]"><Package size={13} /> YOUR PAPAYA ACCOUNT</span>
            <h1 className="mt-3 font-serif text-3xl font-bold tracking-[-.035em] text-[#302d24] sm:text-[40px]">My Orders</h1>
            <p className="mt-2 max-w-md text-sm leading-6 text-[#777568]">Follow your orders from checkout to your door, and revisit everything you’ve ordered.</p>
          </div>
          <button type="button" onClick={() => void load(true)} disabled={loading || refreshing} className="inline-flex h-11 w-fit shrink-0 items-center gap-2 rounded-full border border-[#dfe5d4] bg-white/85 px-4 text-xs font-bold text-[#53683d] shadow-sm transition hover:bg-white disabled:opacity-60">
            <RefreshCw size={14} className={refreshing ? "animate-spin" : ""} /> Refresh orders
          </button>
        </div>
      </section>

      <section className="grid gap-3 sm:grid-cols-3">
        <div className="flex items-center gap-3 rounded-2xl border border-border bg-surface p-4 shadow-[0_4px_16px_rgba(71,58,42,.03)]"><span className="grid size-10 place-items-center rounded-xl bg-[#edf2e5] text-[#63784a]"><Package size={18} /></span><span><small className="block text-[10px] text-muted">Total orders</small><strong className="mt-0.5 block text-lg text-foreground">{orders.length}</strong></span></div>
        <div className="flex items-center gap-3 rounded-2xl border border-border bg-surface p-4 shadow-[0_4px_16px_rgba(71,58,42,.03)]"><span className="grid size-10 place-items-center rounded-xl bg-[#fff4df] text-[#976c1c]"><Truck size={18} /></span><span><small className="block text-[10px] text-muted">In progress</small><strong className="mt-0.5 block text-lg text-foreground">{activeCount}</strong></span></div>
        <div className="flex items-center gap-3 rounded-2xl border border-border bg-surface p-4 shadow-[0_4px_16px_rgba(71,58,42,.03)]"><span className="grid size-10 place-items-center rounded-xl bg-[#edf2e5] text-[#63784a]"><BadgeCheck size={18} /></span><span><small className="block text-[10px] text-muted">Delivered</small><strong className="mt-0.5 block text-lg text-foreground">{deliveredCount}</strong></span></div>
      </section>

      {error && <p role="alert" className="rounded-xl border border-[#efd5cc] bg-[#fff6f2] p-4 text-sm text-[#9f4336]">{error}</p>}

      {loading ? (
        <div className="grid gap-4">{[1, 2].map((item) => <div key={item} className="animate-pulse rounded-2xl border border-border bg-surface p-5"><div className="h-4 w-36 rounded bg-surface-soft" /><div className="mt-4 h-20 rounded-xl bg-surface-soft" /><div className="mt-4 h-4 w-2/3 rounded bg-surface-soft" /></div>)}</div>
      ) : orders.length ? (
        <div className="grid gap-4">
          {orders.map((order) => {
            const itemCount = order.products.reduce((total, item) => total + item.quantity, 0);
            const stepIndex = orderSteps.indexOf(order.status);
            return (
              <article key={order._id} className="overflow-hidden rounded-[20px] border border-border bg-surface shadow-[0_6px_22px_rgba(71,58,42,.035)]">
                <header className="flex flex-wrap items-center justify-between gap-4 border-b border-[#efede6] bg-[#fffdf9] px-5 py-4 sm:px-6">
                  <div className="flex items-center gap-3">
                    <span className="grid size-10 place-items-center rounded-xl bg-[#edf2e5] text-[#63784a]"><Box size={18} /></span>
                    <div><p className="text-[9px] font-bold uppercase tracking-[.13em] text-[#8b907c]">ORDER NUMBER</p><strong className="mt-1 block text-sm text-[#34362d]">#{order._id.slice(-8).toUpperCase()}</strong></div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-[10px] text-muted">Placed {formatDate(order.createdAt)}</span>
                    <span className={`rounded-full px-3 py-1.5 text-[10px] font-bold capitalize ${statusStyle(order.status)}`}>{order.status}</span>
                  </div>
                </header>

                <div className="px-5 py-5 sm:px-6">
                  {order.status !== "cancelled" && (
                    <div className="mb-5 grid grid-cols-4">
                      {orderSteps.map((step, index) => {
                        const complete = stepIndex >= index;
                        const StepIcon = index === 0 ? Clock3 : index === 1 ? Package : index === 2 ? Truck : Check;
                        return <div key={step} className="relative flex flex-col items-center gap-2 text-center">
                          {index < orderSteps.length - 1 && <span className={`absolute left-1/2 top-[15px] h-px w-full ${stepIndex > index ? "bg-[#82966a]" : "bg-[#e9e8e0]"}`} />}
                          <span className={`relative z-10 grid size-[30px] place-items-center rounded-full border ${complete ? "border-[#718952] bg-[#718952] text-white" : "border-[#e8e8e0] bg-white text-[#aaa99d]"}`}><StepIcon size={14} /></span>
                          <span className={`text-[9px] capitalize ${complete ? "font-bold text-[#5f7445]" : "text-[#99988d]"}`}>{step}</span>
                        </div>;
                      })}
                    </div>
                  )}

                  <div className="grid gap-3">
                    {order.products.map((item, index) => (
                      <div key={`${order._id}-${index}`} className="flex items-center gap-3 rounded-xl border border-[#efede6] bg-[#fffefa] p-2.5 sm:gap-4 sm:p-3">
                        {item.product?._id ? (
                          <Link href={`/shop/${item.product._id}`} className="relative size-[58px] shrink-0 overflow-hidden rounded-lg bg-[#f2efe7] sm:size-[66px]">
                            {item.product.image ? <Image src={item.product.image} alt={item.product.name} fill sizes="66px" className="object-cover" /> : <span className="grid h-full place-items-center text-brand"><Package size={20} /></span>}
                          </Link>
                        ) : <span className="grid size-[58px] shrink-0 place-items-center rounded-lg bg-[#f2efe7] text-brand sm:size-[66px]"><Package size={20} /></span>}
                        <div className="min-w-0 flex-1">
                          {item.product?._id ? <Link href={`/shop/${item.product._id}`} className="line-clamp-1 text-xs font-bold text-[#3e4036] hover:text-brand">{item.product.name}</Link> : <strong className="text-xs text-[#3e4036]">Product</strong>}
                          <p className="mt-1 text-[10px] text-muted">Quantity: {item.quantity} <span className="px-1.5 text-[#c8c6bb]">·</span> {money(item.price)} each</p>
                        </div>
                        <strong className="shrink-0 text-xs font-bold text-[#52663a]">{money(item.price * item.quantity)}</strong>
                      </div>
                    ))}
                  </div>

                  <div className="mt-5 grid gap-4 border-t border-[#efede6] pt-4 sm:grid-cols-[1fr_auto] sm:items-end">
                    <div className="flex flex-wrap gap-x-5 gap-y-2">
                      <span className="inline-flex items-center gap-1.5 text-[10px] text-muted"><CircleDollarSign size={13} className="text-[#718952]" /> {order.paymentMethod === "cash" ? "Cash on delivery" : order.paymentMethod}</span>
                      <span className="text-[10px] text-muted">Payment <b className="ml-1 capitalize text-[#55584d]">{order.paymentStatus}</b></span>
                      {order.shippingAddress?.city && <span className="inline-flex items-center gap-1.5 text-[10px] text-muted"><MapPin size={13} className="text-[#718952]" /> {order.shippingAddress.city}</span>}
                      <span className="text-[10px] text-muted">{itemCount} {itemCount === 1 ? "item" : "items"}</span>
                    </div>
                    <div className="min-w-40 rounded-xl bg-[#f6f7f1] px-4 py-3 sm:text-right">
                      <span className="block text-[9px] font-semibold uppercase tracking-[.1em] text-[#898b7e]">Order total</span>
                      <strong className="mt-1 block text-lg font-bold text-[#40552f]">{money(order.totalPrice)}</strong>
                      {order.discount ? <small className="mt-1 block text-[9px] text-[#638049]">Includes {money(order.discount)} discount</small> : null}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <section className="grid justify-items-center rounded-[22px] border border-dashed border-[#dfe2d5] bg-[#fbfaf5] px-6 py-14 text-center sm:py-20">
          <span className="grid size-16 place-items-center rounded-[22px] bg-[#edf2e5] text-[#63784a]"><Package size={27} /></span>
          <span className="mt-5 text-[9px] font-extrabold tracking-[.16em] text-[#899477]">YOUR NEXT FAVORITE IS OUT THERE</span>
          <h2 className="mt-2 font-serif text-2xl font-bold text-[#34352d]">No orders yet</h2>
          <p className="mt-2 max-w-sm text-sm leading-6 text-muted">When you place an order, its details and delivery progress will show up here.</p>
          <Link href="/shop" className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-brand px-5 text-xs font-bold text-white transition hover:bg-[#40552f]">Explore the shop <ArrowRight size={14} /></Link>
        </section>
      )}
    </div>
  );
}
