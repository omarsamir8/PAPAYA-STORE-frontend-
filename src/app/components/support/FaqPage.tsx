"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { ArrowRight, ChevronDown, CircleHelp, Leaf, Search, ShieldCheck, Truck } from "lucide-react";

const faqs = [
  { category: "Orders", question: "How do I place an order?", answer: "Add your favorites to the cart, then continue to checkout to enter your delivery details and choose from the payment options shown there. You’ll need to be signed in so your order is saved to your account." },
  { category: "Orders", question: "Where can I track my order?", answer: "Open My Orders from your account to see each order, its current status, items, delivery city, and total. The status steps update as your order moves through preparation and delivery.", href: "/account/orders", linkLabel: "Go to My Orders" },
  { category: "Orders", question: "Can I change or cancel an order?", answer: "Please contact us as soon as possible and include your order number. We’ll check whether the order has already moved into preparation or delivery and let you know what can be changed." },
  { category: "Delivery", question: "How much is delivery?", answer: "The current standard delivery charge is EGP 40 and appears in your cart and at checkout. A valid free-shipping coupon can remove the charge; the final amount is confirmed before you place the order.", href: "/shipping", linkLabel: "Shipping details" },
  { category: "Delivery", question: "How long does delivery take?", answer: "Delivery timing can vary by destination and order volume. Your order status is available in My Orders; contact our team with the order number if you need an update." },
  { category: "Payments", question: "Which payment methods can I use?", answer: "The payment methods currently available for your order are shown during checkout. Your order details also show the selected method and payment status." },
  { category: "Products", question: "How should I store my PAPAYA products?", answer: "Follow the storage guidance on the product packaging, since it can vary by item. Keep products sealed and away from heat and direct sunlight unless the package says otherwise." },
  { category: "Returns", question: "What if an item arrives damaged or incorrect?", answer: "Please contact us as soon as you notice the issue. Include your order number and clear photos of the item and packaging so our team can review it and guide you through the next steps.", href: "/returns", linkLabel: "Returns and issue support" },
  { category: "Returns", question: "How do I request a return or refund?", answer: "Contact PAPAYA support before sending anything back. Share your order number and the reason for your request; our team will review the order and confirm the available next steps." },
];

const categories = ["All questions", "Orders", "Delivery", "Payments", "Products", "Returns"];

export default function FaqPage() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All questions");
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const visibleFaqs = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return faqs.filter((faq) => (category === "All questions" || faq.category === category)
      && (!normalized || `${faq.question} ${faq.answer} ${faq.category}`.toLowerCase().includes(normalized)));
  }, [category, query]);

  return (
    <main className="min-h-screen bg-background pb-16 text-foreground">
      <section className="site-container pt-5 sm:pt-8">
        <div className="relative overflow-hidden rounded-[26px] border border-[#e3e2d4] bg-[radial-gradient(circle_at_88%_10%,rgba(255,255,255,.75),transparent_30%),linear-gradient(125deg,#edf1e4,#f8f5ed_65%,#f2e9dc)] px-6 py-9 shadow-[0_15px_40px_rgba(55,61,39,.06)] sm:rounded-[32px] sm:px-10 sm:py-12 lg:px-14 lg:py-14">
          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-[#dbe3ce] bg-white/70 px-3 py-1.5 text-[9px] font-extrabold uppercase tracking-[.17em] text-[#62794a]"><CircleHelp size={14} /> PAPAYA customer care</span>
            <h1 className="mt-5 font-serif text-[38px] font-bold leading-[1.08] tracking-[-.04em] text-[#302e25] sm:text-[52px]">Good questions.<br /><span className="text-[#63784a]">Clear answers.</span></h1>
            <p className="mt-4 max-w-lg text-sm leading-7 text-[#6e6d60]">Find helpful details about shopping, delivery, payments, and looking after your order.</p>
            <label className="mt-6 flex h-12 max-w-lg items-center gap-3 rounded-xl border border-[#e1e2d7] bg-[#fffdf9] px-4 shadow-sm focus-within:border-[#9dac88]"><Search size={17} className="shrink-0 text-[#74865b]" /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search a question…" aria-label="Search frequently asked questions" className="w-full bg-transparent text-sm outline-none placeholder:text-[#9a998d]" /></label>
          </div>
          <div className="pointer-events-none absolute -bottom-14 -right-8 hidden h-60 w-60 items-center justify-center rounded-full border border-white/60 bg-white/20 text-[#78905d]/25 sm:flex"><Leaf size={135} strokeWidth={0.8} /></div>
        </div>
      </section>

      <section className="site-container mt-8 grid gap-7 lg:mt-10 lg:grid-cols-[230px_minmax(0,1fr)] lg:gap-10">
        <aside className="lg:sticky lg:top-28 lg:h-fit">
          <p className="mb-3 px-1 text-[9px] font-extrabold uppercase tracking-[.17em] text-[#929184]">Browse by topic</p>
          <div className="flex gap-2 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible">{categories.map((item) => <button key={item} type="button" onClick={() => { setCategory(item); setOpenIndex(null); }} aria-pressed={category === item} className={`shrink-0 rounded-xl px-3.5 py-2.5 text-left text-xs font-semibold transition ${category === item ? "bg-[#536638] text-white shadow-sm" : "border border-[#e8e4da] bg-[#fffdf9] text-[#66675b] hover:border-[#d0d9c2] hover:text-[#536638]"}`}>{item}</button>)}</div>
          <div className="mt-5 hidden rounded-2xl border border-[#e8e4da] bg-[#fffdf9] p-4 lg:block"><span className="grid size-9 place-items-center rounded-xl bg-[#edf2e5] text-[#617849]"><Truck size={17} /></span><h2 className="mt-3 text-sm font-bold">Need order help?</h2><p className="mt-1 text-[11px] leading-5 text-[#777568]">Your delivery progress lives in your PAPAYA account.</p><Link href="/account/orders" className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-bold text-[#536638]">Track an order <ArrowRight size={13} /></Link></div>
        </aside>

        <div className="min-w-0">
          <div className="mb-4 flex items-end justify-between gap-3"><div><p className="text-[9px] font-extrabold uppercase tracking-[.16em] text-[#9a7048]">Here to make it easy</p><h2 className="mt-1 font-serif text-2xl font-bold text-[#333228] sm:text-[28px]">{category}</h2></div><span className="text-[10px] text-[#8b897e]">{visibleFaqs.length} {visibleFaqs.length === 1 ? "answer" : "answers"}</span></div>
          {visibleFaqs.length ? <div className="space-y-3">{visibleFaqs.map((faq, index) => <article key={faq.question} className="overflow-hidden rounded-2xl border border-[#e8e4da] bg-[#fffdf9] shadow-[0_4px_16px_rgba(65,55,37,.025)]">
            <button type="button" aria-expanded={openIndex === index} onClick={() => setOpenIndex(openIndex === index ? null : index)} className="flex w-full items-center justify-between gap-4 px-4 py-4 text-left sm:px-5"><span className="min-w-0"><span className="mb-1.5 block text-[8px] font-extrabold uppercase tracking-[.14em] text-[#8a9a72]">{faq.category}</span><span className="block text-sm font-bold leading-6 text-[#38372e] sm:text-[15px]">{faq.question}</span></span><span className={`grid size-8 shrink-0 place-items-center rounded-full transition ${openIndex === index ? "rotate-180 bg-[#edf2e5] text-[#536638]" : "bg-[#f4f2eb] text-[#87877a]"}`}><ChevronDown size={16} /></span></button>
            {openIndex === index && <div className="px-4 pb-5 sm:px-5"><div className="border-t border-[#efede6] pt-3"><p className="max-w-3xl text-xs leading-6 text-[#727165] sm:text-[13px]">{faq.answer}</p>{faq.href && <Link href={faq.href} className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-bold text-[#536638]">{faq.linkLabel} <ArrowRight size={13} /></Link>}</div></div>}
          </article>)}</div> : <div className="rounded-2xl border border-dashed border-[#deded2] bg-[#fffdf9] px-5 py-12 text-center"><CircleHelp className="mx-auto text-[#84966c]" size={25} /><h3 className="mt-3 font-serif text-xl font-bold">No matching answers yet</h3><p className="mt-2 text-xs text-[#777568]">Try another search or send us your question.</p><Link href="/contact" className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#536638] px-4 py-2.5 text-xs font-bold text-white">Contact PAPAYA <ArrowRight size={14} /></Link></div>}
          <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-[#dfe5d5] bg-[#f2f5ec] p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5"><div className="flex items-start gap-3"><span className="grid size-9 shrink-0 place-items-center rounded-xl bg-white text-[#63784a]"><ShieldCheck size={17} /></span><div><h3 className="text-xs font-bold text-[#3d4733]">Still need a hand?</h3><p className="mt-1 text-[10px] leading-5 text-[#777b6c]">Our team can help with product and order questions.</p></div></div><Link href="/contact" className="inline-flex h-10 items-center justify-center gap-2 rounded-full bg-[#536638] px-4 text-[10px] font-bold text-white transition hover:bg-[#40552f]">Contact support <ArrowRight size={13} /></Link></div>
        </div>
      </section>
    </main>
  );
}
