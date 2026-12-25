"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import {
  BadgeCheck,
  Camera,
  Check,
  LoaderCircle,
  Mail,
  Phone,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { api, getSessionUser, saveSession, type ApiUser } from "@/lib/api";

type ProfileUser = ApiUser & { phone?: string; createdAt?: string };

export default function AccountPage() {
  const router = useRouter();
  const [user, setUser] = useState<ProfileUser | null>(null);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState("");
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    try {
      const response = await api<{ data: { user: ProfileUser } }>("/users/me");
      const profile = response.data.user;
      setUser(profile);
      setName(profile.name || "");
      setEmail(profile.email || "");
      setPhone(profile.phone || "");
    } catch (requestError) {
      setError((requestError as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!localStorage.getItem("papaya_token")) {
      router.replace("/login?redirect=%2Faccount");
      return;
    }
    void load();
  }, [load, router]);

  useEffect(() => {
    if (!photoPreview) return;
    return () => URL.revokeObjectURL(photoPreview);
  }, [photoPreview]);

  function selectPhoto(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setError("Choose an image file for your profile photo.");
      return;
    }
    if (file.size > 8 * 1024 * 1024) {
      setError("Your profile photo must be smaller than 8 MB.");
      return;
    }
    setError("");
    setMessage("");
    setPhoto(file);
    setPhotoPreview(URL.createObjectURL(file));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    const body = new FormData();
    body.set("name", name.trim());
    body.set("email", email.trim());
    body.set("phone", phone.trim());
    if (photo) body.set("photo", photo);

    try {
      const response = await api<{ data: { user: ProfileUser } }>("/users/me", {
        method: "PATCH",
        body,
      });
      setUser(response.data.user);
      setPhoto(null);
      setPhotoPreview("");
      saveSession(localStorage.getItem("papaya_token") || "", response.data.user);
      setMessage("Your profile has been updated successfully.");
    } catch (requestError) {
      setError((requestError as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const displayName = name || user?.name || "PAPAYA member";
  const currentPhoto = photoPreview || (user?.photo && user.photo !== "defult.png" ? user.photo : "");
  const roleLabel = (user?.role || getSessionUser()?.role || "client").replace(/^./, (character) => character.toUpperCase());

  if (loading) {
    return <div className="grid min-h-64 place-items-center rounded-[22px] border border-border bg-surface text-sm text-muted"><LoaderCircle className="animate-spin" /> Loading your profile…</div>;
  }

  return (
    <div className="space-y-5">
      <section className="relative overflow-hidden rounded-[24px] border border-[#e8e3d7] bg-[radial-gradient(circle_at_90%_10%,#edf2e4,transparent_30%),linear-gradient(120deg,#fffdf8,#f5f2e9)] p-6 shadow-[0_10px_32px_rgba(65,55,37,.05)] sm:p-8">
        <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-center">
          <div className="relative grid size-[76px] shrink-0 place-items-center overflow-hidden rounded-[25px] border border-white/80 bg-[#e9efdf] text-2xl font-bold text-[#607747] shadow-sm">
            {currentPhoto ? <Image src={currentPhoto} alt={`${displayName} profile photo`} fill unoptimized className="object-cover" /> : displayName.slice(0, 1).toUpperCase()}
          </div>
          <div className="min-w-0 flex-1">
            <span className="inline-flex items-center gap-1.5 text-[9px] font-extrabold tracking-[.17em] text-[#718153]"><UserRound size={13} /> YOUR PAPAYA ACCOUNT</span>
            <h1 className="mt-2 truncate font-serif text-3xl font-bold tracking-[-.035em] text-[#302d24] sm:text-[38px]">{displayName}</h1>
            <p className="mt-1 truncate text-sm text-[#777568]">{email || user?.email}</p>
          </div>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#dce5ce] bg-white/80 px-3 py-2 text-[10px] font-bold text-[#5f7445]"><BadgeCheck size={14} /> {roleLabel} account</span>
        </div>
      </section>

      {error && <p role="alert" className="rounded-xl border border-[#efd5cc] bg-[#fff6f2] p-4 text-sm text-[#9f4336]">{error}</p>}
      {message && <p role="status" className="flex items-center gap-2 rounded-xl border border-[#dce7d1] bg-[#f3f7ed] p-4 text-sm font-medium text-[#526b3e]"><Check size={16} /> {message}</p>}

      <form onSubmit={submit} className="overflow-hidden rounded-[20px] border border-border bg-surface shadow-[0_6px_24px_rgba(71,58,42,.035)]">
        <div className="flex items-center gap-3 border-b border-border bg-[#fffefa] px-5 py-4 sm:px-6">
          <span className="grid size-10 place-items-center rounded-xl bg-[#edf2e5] text-[#63784a]"><UserRound size={18} /></span>
          <div><h2 className="font-serif text-xl font-bold text-foreground">Personal information</h2><p className="mt-0.5 text-[11px] text-muted">Edit the details connected to your account.</p></div>
        </div>

        <div className="grid gap-5 p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-[#efede6] bg-[#fbfaf6] p-4">
            <div className="relative grid size-[58px] shrink-0 place-items-center overflow-hidden rounded-2xl bg-[#e9efdf] text-lg font-bold text-[#607747]">
              {currentPhoto ? <Image src={currentPhoto} alt="Profile photo preview" fill unoptimized className="object-cover" /> : displayName.slice(0, 1).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1"><strong className="block text-xs text-[#42453a]">Profile photo</strong><p className="mt-1 text-[10px] leading-5 text-muted">Choose a clear image, up to 8 MB. JPG, PNG or WebP.</p></div>
            <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-full border border-[#dfe5d4] bg-white px-3.5 text-[10px] font-bold text-[#53683d] transition hover:bg-[#f3f6ed]"><Camera size={14} /> {photo ? "Change photo" : "Upload photo"}<input type="file" accept="image/*" onChange={selectPhoto} className="sr-only" /></label>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 text-[11px] font-semibold text-[#55584d]">Full name
              <span className="relative"><UserRound size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#909384]" /><input name="name" value={name} onChange={(event) => setName(event.target.value)} required maxLength={40} autoComplete="name" className="h-11 w-full rounded-xl border border-[#e7e5dc] bg-[#fffefa] pl-10 pr-3.5 text-sm font-normal text-foreground outline-none transition focus:border-[#9eac80] focus:ring-4 focus:ring-[#eaf0df]" /></span>
            </label>
            <label className="grid gap-1.5 text-[11px] font-semibold text-[#55584d]">Email address
              <span className="relative"><Mail size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#909384]" /><input name="email" value={email} onChange={(event) => setEmail(event.target.value)} type="email" required autoComplete="email" className="h-11 w-full rounded-xl border border-[#e7e5dc] bg-[#fffefa] pl-10 pr-3.5 text-sm font-normal text-foreground outline-none transition focus:border-[#9eac80] focus:ring-4 focus:ring-[#eaf0df]" /></span>
            </label>
            <label className="grid gap-1.5 text-[11px] font-semibold text-[#55584d] sm:col-span-2">Phone number
              <span className="relative"><Phone size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#909384]" /><input name="phone" value={phone} onChange={(event) => setPhone(event.target.value)} type="tel" autoComplete="tel" placeholder="+20…" className="h-11 w-full rounded-xl border border-[#e7e5dc] bg-[#fffefa] pl-10 pr-3.5 text-sm font-normal text-foreground outline-none transition focus:border-[#9eac80] focus:ring-4 focus:ring-[#eaf0df]" /></span>
            </label>
          </div>
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-border bg-[#fffefa] px-5 py-4 sm:px-6">
          <span className="inline-flex items-center gap-1.5 text-[10px] text-[#818376]"><ShieldCheck size={14} className="text-[#718952]" /> Your information is saved to your account</span>
          <button disabled={busy || !user} className="inline-flex h-11 min-w-36 items-center justify-center gap-2 rounded-full bg-brand px-5 text-xs font-bold text-white shadow-[0_7px_17px_rgba(64,84,45,.15)] transition hover:bg-[#40552f] disabled:cursor-wait disabled:opacity-60">
            {busy ? <LoaderCircle size={15} className="animate-spin" /> : <Check size={15} />} Save changes
          </button>
        </footer>
      </form>
    </div>
  );
}
