import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, MapPin, PackageCheck, Truck } from "lucide-react";

export const metadata: Metadata = {
  title: "Shipping Information",
  description: "Delivery fees, shipping coupons, and order tracking for PAPAYA STORE.",
  alternates: { canonical: "/shipping" },
};

export default function ShippingPage() {
  return <main className="min-h-[65vh] bg-background py-8 sm:py-12"><div className="site-container">
    <section className="overflow-hidden rounded-[26px] border border-[#e3e2d4] bg-[radial-gradient(circle_at_90%_8%,#ffffffc9,transparent_28%),linear-gradient(125deg,#edf1e4,#f8f5ed_72%,#f1e8da)] p-6 sm:rounded-[32px] sm:p-10 lg:p-14">
      <span className="inline-flex items-center gap-2 rounded-full border border-[#dbe3ce] bg-white/70 px-3 py-1.5 text-[9px] font-extrabold uppercase tracking-[.16em] text-[#62794a]"><Truck size={14} /> Delivery, made clear</span>
      <h1 className="mt-5 max-w-2xl font-serif text-[38px] font-bold leading-tight tracking-[-.04em] text-[#302e25] sm:text-[52px]">Shipping with PAPAYA</h1>
      <p className="mt-3 max-w-xl text-sm leading-7 text-[#6e6d60]">See the delivery charge before checkout and follow your order from your account.</p>
      <div className="mt-7 grid gap-3 sm:grid-cols-3">
        <article className="rounded-2xl border border-white/80 bg-[#fffdf9]/90 p-4"><span className="grid size-10 place-items-center rounded-xl bg-[#edf2e5] text-[#63784a]"><Truck size={18} /></span><p className="mt-4 text-[10px] text-[#88877b]">STANDARD DELIVERY</p><strong className="mt-1 block font-serif text-2xl font-bold text-[#3f512f]">EGP 40</strong><p className="mt-1 text-[10px] leading-5 text-[#777568]">Shown in your cart and at checkout.</p></article>
        <article className="rounded-2xl border border-white/80 bg-[#fffdf9]/90 p-4"><span className="grid size-10 place-items-center rounded-xl bg-[#f5eddf] text-[#a2764d]"><PackageCheck size={18} /></span><p className="mt-4 text-[10px] text-[#88877b]">FREE SHIPPING</p><strong className="mt-1 block font-serif text-xl font-bold text-[#3f512f]">With eligible offers</strong><p className="mt-1 text-[10px] leading-5 text-[#777568]">Apply a valid free-shipping coupon at checkout.</p></article>
        <article className="rounded-2xl border border-white/80 bg-[#fffdf9]/90 p-4"><span className="grid size-10 place-items-center rounded-xl bg-[#edf2e5] text-[#63784a]"><MapPin size={18} /></span><p className="mt-4 text-[10px] text-[#88877b]">DELIVERY PROGRESS</p><strong className="mt-1 block font-serif text-xl font-bold text-[#3f512f]">Your account</strong><p className="mt-1 text-[10px] leading-5 text-[#777568]">Order status and details are available online.</p></article>
      </div>
    </section>
    <section className="mx-auto mt-8 max-w-4xl rounded-2xl border border-[#e8e4da] bg-[#fffdf9] p-5 sm:mt-10 sm:p-7">
      <h2 className="font-serif text-2xl font-bold text-[#343228]">What to expect</h2>
      <ul className="mt-4 space-y-3 text-xs leading-6 text-[#6f6e62] sm:text-sm"><li>• Enter your delivery address and phone number carefully at checkout.</li><li>• The checkout shows the delivery charge and final total before you place the order.</li><li>• Delivery timing depends on destination and order volume; check your order status for the latest progress.</li><li>• If you need help with an order, contact us with the order number so we can look into it.</li></ul>
      <div className="mt-6 flex flex-wrap gap-3"><Link href="/account/orders" className="inline-flex h-11 items-center gap-2 rounded-full bg-[#536638] px-5 text-xs font-bold text-white hover:bg-[#40552f]">Track your order <ArrowRight size={14} /></Link><Link href="/contact" className="inline-flex h-11 items-center gap-2 rounded-full border border-[#e2dfd4] px-5 text-xs font-bold text-[#536638] hover:bg-[#f4f6ef]">Ask us a question <ArrowRight size={14} /></Link></div>
    </section>
  </div></main>;
}
