"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  Check,
  Home,
  LoaderCircle,
  MapPin,
  MapPinned,
  Plus,
  Smartphone,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { api } from "@/lib/api";

type Address = {
  _id: string;
  label: string;
  street: string;
  city: string;
  phone?: string;
  isDefault: boolean;
};

export default function AddressesPage() {
  const router = useRouter();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [removeId, setRemoveId] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await api<{ data: { user: { addresses: Address[] } } }>("/users/me");
      setAddresses(response.data.user.addresses || []);
    } catch (requestError) {
      setError((requestError as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!localStorage.getItem("papaya_token")) {
      router.replace("/login?redirect=%2Faccount%2Faddresses");
      return;
    }
    void load();
  }, [load, router]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form).entries());
    try {
      await api("/users/me/addresses", {
        method: "POST",
        body: JSON.stringify({ ...values, isDefault: values.isDefault === "on" }),
      });
      setAdding(false);
      form.reset();
      await load();
    } catch (requestError) {
      setError((requestError as Error).message);
    } finally {
      setBusy(false);
    }
  }

  async function removeAddress() {
    if (!removeId) return;
    setBusy(true);
    setError("");
    try {
      await api(`/users/me/addresses/${removeId}`, { method: "DELETE" });
      setRemoveId("");
      await load();
    } catch (requestError) {
      setError((requestError as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <section className="relative overflow-hidden rounded-[24px] border border-[#e8e3d7] bg-[radial-gradient(circle_at_90%_10%,#edf2e4,transparent_30%),linear-gradient(120deg,#fffdf8,#f5f2e9)] p-6 shadow-[0_10px_32px_rgba(65,55,37,.05)] sm:p-8">
        <div className="relative z-10 flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 text-[9px] font-extrabold tracking-[.17em] text-[#718153]"><MapPinned size={13} /> DELIVERY DETAILS</span>
            <h1 className="mt-3 font-serif text-3xl font-bold tracking-[-.035em] text-[#302d24] sm:text-[40px]">My Addresses</h1>
            <p className="mt-2 max-w-md text-sm leading-6 text-[#777568]">Keep your delivery locations close and make checkout quicker next time.</p>
          </div>
          <button type="button" onClick={() => { setAdding((current) => !current); setError(""); }} className="inline-flex h-11 w-fit shrink-0 items-center gap-2 rounded-full bg-[#53683d] px-5 text-xs font-bold text-white shadow-[0_7px_17px_rgba(64,84,45,.15)] transition hover:bg-[#40552f]">
            {adding ? <X size={15} /> : <Plus size={15} />}{adding ? "Close form" : "Add address"}
          </button>
        </div>
      </section>

      {error && <p role="alert" className="rounded-xl border border-[#efd5cc] bg-[#fff6f2] p-4 text-sm text-[#9f4336]">{error}</p>}

      {adding && (
        <section className="overflow-hidden rounded-[20px] border border-[#e5e8db] bg-surface shadow-[0_8px_28px_rgba(71,58,42,.045)]">
          <div className="flex items-center gap-3 border-b border-border bg-[#fbfcf8] px-5 py-4 sm:px-6">
            <span className="grid size-10 place-items-center rounded-xl bg-[#edf2e5] text-[#63784a]"><MapPin size={18} /></span>
            <div><h2 className="font-serif text-lg font-bold text-foreground">Add a delivery address</h2><p className="mt-0.5 text-[11px] text-muted">Fill in the details exactly as your courier should find them.</p></div>
          </div>
          <form onSubmit={submit} className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
            <label className="grid gap-1.5 text-[11px] font-semibold text-[#55584d]">Address label<input name="label" defaultValue="Home" required placeholder="Home, Work…" className="h-11 rounded-xl border border-[#e7e5dc] bg-[#fffefa] px-3.5 text-sm font-normal outline-none transition focus:border-[#9eac80] focus:ring-4 focus:ring-[#eaf0df]" /></label>
            <label className="grid gap-1.5 text-[11px] font-semibold text-[#55584d]">Phone number<input name="phone" type="tel" placeholder="+20…" className="h-11 rounded-xl border border-[#e7e5dc] bg-[#fffefa] px-3.5 text-sm font-normal outline-none transition focus:border-[#9eac80] focus:ring-4 focus:ring-[#eaf0df]" /></label>
            <label className="grid gap-1.5 text-[11px] font-semibold text-[#55584d] sm:col-span-2">Street and building<input name="street" required placeholder="Street, building, floor, apartment…" className="h-11 rounded-xl border border-[#e7e5dc] bg-[#fffefa] px-3.5 text-sm font-normal outline-none transition focus:border-[#9eac80] focus:ring-4 focus:ring-[#eaf0df]" /></label>
            <label className="grid gap-1.5 text-[11px] font-semibold text-[#55584d]">City<input name="city" required placeholder="Your city" className="h-11 rounded-xl border border-[#e7e5dc] bg-[#fffefa] px-3.5 text-sm font-normal outline-none transition focus:border-[#9eac80] focus:ring-4 focus:ring-[#eaf0df]" /></label>
            <label className="flex min-h-11 items-center gap-2.5 self-end rounded-xl border border-[#efeee8] bg-[#fbfaf6] px-3.5 text-[11px] font-semibold text-[#626558]"><input name="isDefault" type="checkbox" className="size-4 accent-[#63784a]" /> Make this my default address</label>
            <div className="flex justify-end gap-2 border-t border-[#efede6] pt-4 sm:col-span-2">
              <button type="button" onClick={() => setAdding(false)} className="h-10 rounded-full border border-border px-4 text-xs font-bold text-[#67695e] transition hover:bg-[#f7f6f1]">Cancel</button>
              <button disabled={busy} className="inline-flex h-10 min-w-32 items-center justify-center gap-2 rounded-full bg-brand px-5 text-xs font-bold text-white transition hover:bg-[#40552f] disabled:opacity-60">{busy ? <LoaderCircle size={14} className="animate-spin" /> : <Check size={14} />} Save address</button>
            </div>
          </form>
        </section>
      )}

      <section className="overflow-hidden rounded-[20px] border border-border bg-surface shadow-[0_6px_24px_rgba(71,58,42,.035)]">
        <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4 sm:px-6">
          <div><p className="text-[9px] font-bold uppercase tracking-[.15em] text-[#8c927d]">YOUR LOCATIONS</p><h2 className="mt-1 font-serif text-xl font-bold text-foreground">Saved addresses</h2></div>
          {!loading && <span className="rounded-full bg-[#f1f4eb] px-3 py-2 text-[10px] font-bold text-[#5f7445]">{addresses.length} {addresses.length === 1 ? "address" : "addresses"}</span>}
        </div>

        {loading ? (
          <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">{[1, 2].map((item) => <div key={item} className="animate-pulse rounded-2xl border border-border p-5"><div className="h-10 w-10 rounded-xl bg-surface-soft" /><div className="mt-4 h-4 w-1/2 rounded bg-surface-soft" /><div className="mt-3 h-3 w-3/4 rounded bg-surface-soft" /><div className="mt-2 h-3 w-1/3 rounded bg-surface-soft" /></div>)}</div>
        ) : addresses.length ? (
          <div className="grid gap-4 p-5 sm:grid-cols-2 sm:p-6">
            {addresses.map((address) => (
              <article key={address._id} className={`relative overflow-hidden rounded-2xl border p-5 transition-shadow hover:shadow-md ${address.isDefault ? "border-[#dce5ce] bg-[linear-gradient(135deg,#fbfcf8,#f5f7ef)]" : "border-[#eae8df] bg-[#fffefa]"}`}>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className={`grid size-11 shrink-0 place-items-center rounded-[14px] ${address.isDefault ? "bg-[#e8efdc] text-[#63784a]" : "bg-[#f2f0e9] text-[#777568]"}`}><Home size={18} /></span>
                    <div className="min-w-0"><h3 className="truncate text-sm font-bold text-[#383a31]">{address.label || "Address"}</h3><p className="mt-1 text-[10px] text-[#8b8c80]">Delivery location</p></div>
                  </div>
                  <button type="button" onClick={() => setRemoveId(address._id)} aria-label={`Delete ${address.label} address`} className="grid size-9 shrink-0 place-items-center rounded-full border border-[#eee9e2] bg-white text-[#9b756c] transition hover:border-[#efd5d0] hover:bg-[#fff5f2] hover:text-[#a34335]"><Trash2 size={15} /></button>
                </div>
                <div className="mt-5 space-y-2.5 border-t border-[#eeece4] pt-4">
                  <p className="flex items-start gap-2.5 text-xs leading-5 text-[#55584d]"><MapPin size={14} className="mt-0.5 shrink-0 text-[#718952]" /><span>{address.street}<br /><strong className="font-semibold">{address.city}</strong></span></p>
                  {address.phone && <p className="flex items-center gap-2.5 text-xs text-[#737467]"><Smartphone size={14} className="text-[#718952]" />{address.phone}</p>}
                </div>
                <div className="mt-4 flex min-h-6 items-center justify-between gap-2">
                  {address.isDefault ? <span className="inline-flex items-center gap-1.5 rounded-full bg-[#e8efdc] px-2.5 py-1.5 text-[9px] font-bold text-[#5d7541]"><Star size={11} fill="currentColor" /> Default address</span> : <span className="text-[9px] text-[#9a998e]">Ready for checkout</span>}
                  {removeId === address._id && <span className="text-[9px] font-semibold text-[#9f4336]">Confirm below</span>}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="grid justify-items-center px-6 py-14 text-center sm:py-20">
            <span className="grid size-16 place-items-center rounded-[22px] bg-[#edf2e5] text-[#63784a]"><MapPin size={26} /></span>
            <h3 className="mt-4 font-serif text-xl font-bold text-[#34352d]">No saved addresses yet</h3>
            <p className="mt-2 max-w-sm text-sm leading-6 text-muted">Add a delivery location to make your next checkout quicker and easier.</p>
            <button type="button" onClick={() => setAdding(true)} className="mt-5 inline-flex h-10 items-center gap-2 rounded-full bg-brand px-4 text-xs font-bold text-white"><Plus size={14} /> Add your first address</button>
          </div>
        )}
      </section>

      {removeId && (
        <div className="fixed inset-0 z-[110] grid place-items-center bg-[#1e241b]/40 p-5 backdrop-blur-[2px]">
          <section role="alertdialog" aria-modal="true" aria-labelledby="remove-address-title" className="w-full max-w-sm rounded-[22px] border border-[#eee5dd] bg-[#fffdf8] p-6 text-center shadow-[0_25px_80px_rgba(24,30,19,.22)]">
            <span className="mx-auto grid size-12 place-items-center rounded-2xl bg-[#fff0ed] text-[#a64d3c]"><Trash2 size={20} /></span>
            <h2 id="remove-address-title" className="mt-4 font-serif text-xl font-bold text-[#302d24]">Remove this address?</h2>
            <p className="mt-2 text-xs leading-5 text-[#777568]">You can add this delivery location again later if you need it.</p>
            <div className="mt-5 flex justify-center gap-2"><button type="button" onClick={() => setRemoveId("")} className="inline-flex h-10 items-center gap-1.5 rounded-full border border-border px-4 text-xs font-bold text-[#67695e]"><X size={13} /> Keep it</button><button type="button" disabled={busy} onClick={() => void removeAddress()} className="inline-flex h-10 min-w-28 items-center justify-center gap-1.5 rounded-full bg-[#a64032] px-4 text-xs font-bold text-white disabled:opacity-60">{busy ? <LoaderCircle size={13} className="animate-spin" /> : <Trash2 size={13} />} Remove</button></div>
          </section>
        </div>
      )}
    </div>
  );
}
