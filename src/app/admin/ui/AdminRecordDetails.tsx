"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import {
  ArrowLeft, Boxes, CalendarDays, Check, CircleDollarSign, Clock3, CreditCard,
  FileText, Mail, MapPin, Package, RefreshCw, ShoppingBag, Star, Tag, UserRound,
  Warehouse,
} from "lucide-react";
import { api, money } from "@/lib/api";

type RecordValue = Record<string, unknown>;
type DetailsConfig = { title: string; list: string; key: string; back: string };
const config: Record<string, DetailsConfig> = {
  product: { title: "Product", list: "/product/admin/all?limit=100", key: "products", back: "/admin/products" },
  category: { title: "Category", list: "/category/getAll?limit=100", key: "categories", back: "/admin/categories" },
  order: { title: "Order", list: "/orders?limit=100", key: "orders", back: "/admin/orders" },
  review: { title: "Review", list: "/reviews?limit=100", key: "reviews", back: "/admin/reviews" },
  customer: { title: "Customer", list: "/users?limit=100", key: "users", back: "/admin/customers" },
  coupon: { title: "Coupon", list: "/coupons?limit=100", key: "coupons", back: "/admin/coupons" },
  inventory: { title: "Inventory item", list: "/product/admin/all?limit=100", key: "products", back: "/admin/inventory" },
  payment: { title: "Payment", list: "/orders?limit=100", key: "orders", back: "/admin/payments" },
};
const asRecord = (value: unknown): RecordValue => value && typeof value === "object" ? value as RecordValue : {};
const text = (value: unknown, fallback = "—") => value == null || value === "" ? fallback : String(value);
const datePart = (value: unknown) => typeof value === "string" && value ? new Date(value).toLocaleDateString("en-EG", { day: "2-digit", month: "short", year: "numeric" }) : "—";
const timePart = (value: unknown) => typeof value === "string" && value ? new Date(value).toLocaleTimeString("en-EG", { hour: "2-digit", minute: "2-digit" }) : "—";
const formattedDate = (value: unknown) => `${datePart(value)} · ${timePart(value)}`;
const nice = (value: unknown) => text(value).replaceAll("_", " ").replace(/\b\w/g, (letter) => letter.toUpperCase());

function StatusPill({ value }: { value: unknown }) {
  const status = text(value, "Unknown").toLowerCase().replaceAll(" ", "-");
  return <span className={`record-status ${status}`}><i />{nice(value)}</span>;
}
function InfoTile({ label, value, icon }: { label: string; value: string; icon?: ReactNode }) {
  return <div className="record-info-tile">{icon && <span>{icon}</span>}<div><small>{label}</small><strong>{value}</strong></div></div>;
}
function RecordShell({ setting, id, title, date, children }: { setting: DetailsConfig; id: string; title: string; date: unknown; children: ReactNode }) {
  return <div className="admin-record-page">
    <Link href={setting.back} className="admin-record-back"><ArrowLeft size={16}/> Back to {setting.title.toLowerCase()} list</Link>
    <header className="record-hero"><div className="record-hero-copy"><span className="admin-eyebrow">PAPAYA ADMIN <i/> {setting.title.toUpperCase()} DETAILS</span><h1>{title}</h1><p>Full record overview and related information.</p><div className="record-hero-meta"><span className="record-date-chip"><CalendarDays size={15}/><b>{datePart(date)}</b><i/><Clock3 size={14}/><b>{timePart(date)}</b></span><span className="record-id">ID · {id}</span></div></div><div className="record-hero-emblem">{setting.title === "Product" ? <Package/> : setting.title === "Category" ? <Boxes/> : setting.title === "Order" ? <ShoppingBag/> : setting.title === "Customer" ? <UserRound/> : setting.title === "Coupon" ? <Tag/> : setting.title === "Payment" ? <CreditCard/> : setting.title === "Inventory item" ? <Warehouse/> : <Star/>}</div></header>
    {children}
  </div>;
}

export default function AdminRecordDetails({ type, id }: { type: string; id: string }) {
  const setting = config[type];
  const [record, setRecord] = useState<RecordValue | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    if (!setting) return;
    api<{ data: RecordValue | RecordValue[] }>(setting.list).then((response) => {
      const payload = response.data;
      const rows = Array.isArray(payload) ? payload : Array.isArray(payload[setting.key]) ? payload[setting.key] as RecordValue[] : [];
      const found = rows.find((item) => String(item._id) === id);
      if (active) { if (found) setRecord(found); else setError("This record is not in the latest results. Return to the list and refresh."); }
    }).catch((reason: Error) => { if (active) setError(reason.message); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [id, setting]);

  if (!setting) return <div className="admin-record-page"><Link href="/admin">Back to dashboard</Link><div className="admin-record-state error">Unsupported record type.</div></div>;
  if (loading) return <RecordShell setting={setting} id={id} title={`${setting.title} details`} date={null}><div className="admin-record-state"><RefreshCw size={18} className="api-spin"/> Loading record…</div></RecordShell>;
  if (error || !record) return <RecordShell setting={setting} id={id} title={`${setting.title} details`} date={null}><div className="admin-record-state error">{error || "Record not found."}</div></RecordShell>;

  const product = type === "product" || type === "inventory";
  const customer = asRecord(record.user);
  const products = Array.isArray(record.products) ? record.products.map(asRecord) : [];
  const title = type === "order" || type === "payment" ? `Order #${id.slice(-8).toUpperCase()}` : text(record.name || record.code || record.email, setting.title);
  const productImage = text(record.image, "");

  return <RecordShell setting={setting} id={id} title={title} date={record.createdAt}>
    {product && <>
      <section className="record-product-hero"><div className="record-product-visual">{productImage ? <Image src={productImage} alt={text(record.name, "Product image")} fill sizes="(max-width: 720px) 100vw, 320px" unoptimized/> : <Package size={44}/>}</div><div className="record-product-main"><div className="record-product-tags"><StatusPill value={record.active === false ? "hidden" : Number(record.stock) === 0 ? "out of stock" : "active"}/><span>{text(asRecord(record.category).name, "Store product")}</span></div><h2>{text(record.name)}</h2><p>{text(record.description, "No product description has been added.")}</p><strong className="record-product-price">{money(Number(record.price) || 0)}</strong></div></section>
      <div className="record-info-grid"><InfoTile label="Available stock" value={`${Number(record.stock) || 0} units`} icon={<Warehouse size={17}/>}/><InfoTile label="Category" value={text(asRecord(record.category).name, "Unassigned")} icon={<Boxes size={17}/>}/><InfoTile label="Product slug" value={text(record.slug)} icon={<FileText size={17}/>}/><InfoTile label="Availability" value={record.active === false ? "Hidden" : "Visible in store"} icon={<Check size={17}/>}/></div>
    </>}

    {type === "category" && <><section className="record-category-banner"><span className="record-category-icon"><Boxes size={25}/></span><div><span className="admin-eyebrow">PRODUCT COLLECTION</span><h2>{text(record.name)}</h2><p>{text(record.description, "This collection does not have a description yet.")}</p></div><StatusPill value={record.active === false ? "hidden" : "active"}/></section><div className="record-info-grid"><InfoTile label="Products in category" value={String(record.productCount ?? 0)} icon={<Package size={17}/>}/><InfoTile label="Category address" value={`/${text(record.slug, "")}`} icon={<FileText size={17}/>}/><InfoTile label="Created" value={formattedDate(record.createdAt)} icon={<CalendarDays size={17}/>}/></div></>}

    {type === "order" && <><section className="record-order-banner"><div><span className="admin-eyebrow">ORDER TOTAL</span><strong>{money(Number(record.totalPrice) || 0)}</strong><span className="record-order-sub">{products.reduce((sum, item) => sum + (Number(item.quantity) || 0), 0)} items · placed {formattedDate(record.createdAt)}</span></div><div className="record-order-status"><StatusPill value={record.status}/><StatusPill value={record.paymentStatus}/></div></section><div className="record-detail-columns"><section className="record-section"><h2><Package size={17}/> Items in this order</h2><div className="record-order-items">{products.map((item, index) => { const purchased = asRecord(item.product); return <div key={String(purchased._id || index)}><span className="record-item-avatar"><Package size={16}/></span><span className="record-item-copy"><strong>{text(purchased.name, "Product")}</strong><small>Quantity {Number(item.quantity) || 1}</small></span><b>{money(Number(item.price) || 0)}</b></div>; })}</div><div className="record-order-totals"><span>Subtotal <b>{money(Number(record.subtotal) || 0)}</b></span><span>Discount <b>− {money(Number(record.discount) || 0)}</b></span><span>Shipping <b>{money(Number(record.shippingCost) || 0)}</b></span><strong>Total <b>{money(Number(record.totalPrice) || 0)}</b></strong></div></section><section className="record-section"><h2><UserRound size={17}/> Customer and delivery</h2><div className="record-customer-card"><span className="record-customer-avatar">{text(customer.name, "C").slice(0, 1).toUpperCase()}</span><div><strong>{text(customer.name, "Customer")}</strong><small>{text(customer.email, "No email address")}</small></div></div><div className="record-address"><MapPin size={16}/><span>{text(asRecord(record.shippingAddress).street)}<br/>{text(asRecord(record.shippingAddress).city)}</span></div><div className="record-payment-method"><CreditCard size={16}/><span>{nice(record.paymentMethod)}<small>Payment method</small></span></div></section></div></>}

    {type === "review" && <><section className="record-review-card"><div className="record-review-top"><span className="record-review-avatar">{text(asRecord(record.user).name, "C").slice(0, 1).toUpperCase()}</span><div><strong>{text(asRecord(record.user).name, "Customer")}</strong><small>Review for {text(asRecord(record.product).name, "a product")}</small></div><StatusPill value={record.status || "pending"}/></div><div className="record-review-rating">{Array.from({ length: 5 }, (_, index) => <Star key={index} size={20} fill={index < Number(record.rate) ? "currentColor" : "none"}/>) }<b>{Number(record.rate) || 0}.0 <small>/ 5</small></b></div><blockquote>“{text(record.description, "No review text was provided.")}”</blockquote><footer>Submitted {formattedDate(record.createdAt)}</footer></section><div className="record-info-grid"><InfoTile label="Customer" value={text(asRecord(record.user).email, text(asRecord(record.user).name, "Customer"))} icon={<Mail size={17}/>}/><InfoTile label="Reviewed product" value={text(asRecord(record.product).name)} icon={<Package size={17}/>}/></div></>}

    {type === "customer" && <><section className="record-customer-profile"><span className="record-customer-profile-avatar">{text(record.name, "C").split(" ").map((part) => part[0]).slice(0, 2).join("").toUpperCase()}</span><div><span className="admin-eyebrow">CUSTOMER PROFILE</span><h2>{text(record.name)}</h2><StatusPill value={record.active === false ? "inactive" : "active"}/></div></section><div className="record-info-grid"><InfoTile label="Email address" value={text(record.email)} icon={<Mail size={17}/>}/><InfoTile label="Account role" value={nice(record.role)} icon={<UserRound size={17}/>}/><InfoTile label="Member since" value={formattedDate(record.createdAt)} icon={<CalendarDays size={17}/>}/><InfoTile label="Account status" value={record.active === false ? "Inactive" : "Active"} icon={<Check size={17}/>}/></div></>}

    {type === "coupon" && <><section className="record-coupon-card"><span className="record-coupon-icon"><Tag size={24}/></span><div className="record-coupon-code"><span className="admin-eyebrow">DISCOUNT CODE</span><strong>{text(record.code)}</strong><small>{nice(record.type)} offer</small></div><div className="record-coupon-value"><span className="admin-eyebrow">CUSTOMER SAVINGS</span><strong>{record.type === "percentage" ? `${Number(record.value) || 0}%` : record.type === "fixed" ? money(Number(record.value) || 0) : "Free shipping"}</strong></div><StatusPill value={record.active === false ? "paused" : "active"}/></section><div className="record-info-grid"><InfoTile label="Offer type" value={nice(record.type)} icon={<Tag size={17}/>}/><InfoTile label="Expires" value={formattedDate(record.expirationDate)} icon={<CalendarDays size={17}/>}/><InfoTile label="Status" value={record.active === false ? "Paused" : "Active"} icon={<Check size={17}/>}/></div></>}

    {type === "payment" && <><section className="record-payment-banner"><span className="record-payment-icon"><CircleDollarSign size={26}/></span><div><span className="admin-eyebrow">PAYMENT RECORD</span><h2>{money(Number(record.totalPrice) || 0)}</h2><p>Order #{id.slice(-8).toUpperCase()}</p></div><StatusPill value={record.paymentStatus}/></section><div className="record-info-grid"><InfoTile label="Payment method" value={nice(record.paymentMethod)} icon={<CreditCard size={17}/>}/><InfoTile label="Payment status" value={nice(record.paymentStatus)} icon={<Check size={17}/>}/><InfoTile label="Customer" value={text(customer.name, "Customer")} icon={<UserRound size={17}/>}/><InfoTile label="Order status" value={nice(record.status)} icon={<ShoppingBag size={17}/>}/><InfoTile label="Processed" value={formattedDate(record.createdAt)} icon={<CalendarDays size={17}/>}/></div></>}
  </RecordShell>;
}
