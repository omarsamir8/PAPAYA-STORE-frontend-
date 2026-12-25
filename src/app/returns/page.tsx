import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Camera, MessageCircle, PackageCheck, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Returns and Order Issues",
  description: "How to contact PAPAYA STORE about damaged, incorrect, or order-related issues.",
  alternates: { canonical: "/returns" },
};

export default function ReturnsPage() {
  return <main className="min-h-[65vh] bg-background py-8 sm:py-12"><div className="site-container">
    <section className="overflow-hidden rounded-[26px] border border-[#e3e2d4] bg-[radial-gradient(circle_at_90%_8%,#ffffffc9,transparent_28%),linear-gradient(125deg,#f1f3e9,#f8f5ed_72%,#f1e8da)] p-6 sm:rounded-[32px] sm:p-10 lg:p-14">
      <span className="inline-flex items-center gap-2 rounded-full border border-[#dbe3ce] bg-white/70 px-3 py-1.5 text-[9px] font-extrabold uppercase tracking-[.16em] text-[#62794a]"><ShieldCheck size={14} /> We’re here to help</span>
      <h1 className="mt-5 max-w-2xl font-serif text-[38px] font-bold leading-tight tracking-[-.04em] text-[#302e25] sm:text-[52px]">Returns & order issues</h1>
      <p className="mt-3 max-w-xl text-sm leading-7 text-[#6e6d60]">If something isn’t right with your PAPAYA order, tell us and we’ll review it with you.</p>
    </section>
    <section className="mx-auto mt-8 grid max-w-5xl gap-4 md:grid-cols-3 sm:mt-10">
      <article className="rounded-2xl border border-[#e8e4da] bg-[#fffdf9] p-5"><span className="grid size-10 place-items-center rounded-xl bg-[#edf2e5] text-[#63784a]"><PackageCheck size={18} /></span><h2 className="mt-4 font-serif text-lg font-bold">1. Find your order</h2><p className="mt-2 text-xs leading-6 text-[#777568]">Open My Orders and have the order number ready.</p><Link href="/account/orders" className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-bold text-[#536638]">View orders <ArrowRight size={13} /></Link></article>
      <article className="rounded-2xl border border-[#e8e4da] bg-[#fffdf9] p-5"><span className="grid size-10 place-items-center rounded-xl bg-[#f5eddf] text-[#a2764d]"><Camera size={18} /></span><h2 className="mt-4 font-serif text-lg font-bold">2. Share the details</h2><p className="mt-2 text-xs leading-6 text-[#777568]">For a damaged or incorrect item, include clear photos of the product and packaging.</p></article>
      <article className="rounded-2xl border border-[#e8e4da] bg-[#fffdf9] p-5"><span className="grid size-10 place-items-center rounded-xl bg-[#edf2e5] text-[#63784a]"><MessageCircle size={18} /></span><h2 className="mt-4 font-serif text-lg font-bold">3. Contact PAPAYA</h2><p className="mt-2 text-xs leading-6 text-[#777568]">Contact us before sending an item back. We’ll review the order and confirm the next steps.</p><Link href="/contact" className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-bold text-[#536638]">Contact support <ArrowRight size={13} /></Link></article>
    </section>
    <div className="mx-auto mt-5 max-w-5xl rounded-2xl border border-[#eee1ca] bg-[#fbf5e9] p-4 text-xs leading-6 text-[#716a58] sm:p-5"><strong className="text-[#514b3e]">A quick note:</strong> Product and order concerns are reviewed individually. Please keep the item and its packaging until our team responds, and include your order number so we can help faster.</div>
  </div></main>;
}
