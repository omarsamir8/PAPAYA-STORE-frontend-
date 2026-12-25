"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import {
  Check,
  Eye,
  EyeOff,
  KeyRound,
  LoaderCircle,
  LockKeyhole,
  ShieldCheck,
} from "lucide-react";
import { api, saveSession, type ApiUser } from "@/lib/api";

type PasswordResponse = { token: string; data: { user: ApiUser } };

export default function SecurityPage() {
  const router = useRouter();
  const [currentPassword, setCurrentPassword] = useState("");
  const [password, setPassword] = useState("");
  const [passwordConfirm, setPasswordConfirm] = useState("");
  const [showPasswords, setShowPasswords] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (!localStorage.getItem("papaya_token")) {
      router.replace("/login?redirect=%2Faccount%2Fsecurity");
    }
  }, [router]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    if (password !== passwordConfirm) {
      setError("The new password and confirmation do not match.");
      return;
    }
    if (password.length < 8) {
      setError("Your new password must be at least 8 characters long.");
      return;
    }

    setBusy(true);
    try {
      const response = await api<PasswordResponse>("/auth/updatepassword", {
        method: "PATCH",
        body: JSON.stringify({ currentPassword, password, passwordConfirm }),
      });
      saveSession(response.token, response.data.user);
      setCurrentPassword("");
      setPassword("");
      setPasswordConfirm("");
      setSuccess("Your password has been changed successfully.");
    } catch (requestError) {
      setError((requestError as Error).message);
    } finally {
      setBusy(false);
    }
  }

  const inputType = showPasswords ? "text" : "password";

  return (
    <div className="space-y-5">
      <section className="relative overflow-hidden rounded-[24px] border border-[#e8e3d7] bg-[radial-gradient(circle_at_90%_10%,#edf2e4,transparent_30%),linear-gradient(120deg,#fffdf8,#f5f2e9)] p-6 shadow-[0_10px_32px_rgba(65,55,37,.05)] sm:p-8">
        <div className="relative z-10 flex items-center gap-4 sm:gap-5">
          <span className="grid size-[58px] shrink-0 place-items-center rounded-[19px] border border-white/80 bg-[#e9efdf] text-[#607747] shadow-sm"><ShieldCheck size={25} /></span>
          <div><span className="inline-flex items-center gap-1.5 text-[9px] font-extrabold tracking-[.17em] text-[#718153]"><LockKeyhole size={13} /> ACCOUNT SECURITY</span><h1 className="mt-2 font-serif text-3xl font-bold tracking-[-.035em] text-[#302d24] sm:text-[38px]">Password & security</h1><p className="mt-1 text-sm text-[#777568]">Change your password and keep your account protected.</p></div>
        </div>
      </section>

      <section className="overflow-hidden rounded-[20px] border border-border bg-surface shadow-[0_6px_24px_rgba(71,58,42,.035)]">
        <header className="flex items-center gap-3 border-b border-border bg-[#fffefa] px-5 py-4 sm:px-6">
          <span className="grid size-10 place-items-center rounded-xl bg-[#edf2e5] text-[#63784a]"><KeyRound size={18} /></span>
          <div><h2 className="font-serif text-xl font-bold text-foreground">Change password</h2><p className="mt-0.5 text-[11px] text-muted">Enter your current password before choosing a new one.</p></div>
        </header>

        <form onSubmit={submit} className="grid gap-4 p-5 sm:max-w-2xl sm:p-6">
          <label className="grid gap-1.5 text-[11px] font-semibold text-[#55584d]">Current password
            <span className="relative"><LockKeyhole size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#909384]" /><input value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} type={inputType} autoComplete="current-password" required className="h-11 w-full rounded-xl border border-[#e7e5dc] bg-[#fffefa] pl-10 pr-11 text-sm font-normal text-foreground outline-none transition focus:border-[#9eac80] focus:ring-4 focus:ring-[#eaf0df]" /><button type="button" onClick={() => setShowPasswords((value) => !value)} aria-label={showPasswords ? "Hide passwords" : "Show passwords"} className="absolute right-2 top-1/2 grid size-8 -translate-y-1/2 place-items-center rounded-full text-[#8b8c80] hover:bg-[#f2f1ea]">{showPasswords ? <EyeOff size={15} /> : <Eye size={15} />}</button></span>
          </label>
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="grid gap-1.5 text-[11px] font-semibold text-[#55584d]">New password
              <span className="relative"><KeyRound size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#909384]" /><input value={password} onChange={(event) => setPassword(event.target.value)} type={inputType} autoComplete="new-password" minLength={8} required className="h-11 w-full rounded-xl border border-[#e7e5dc] bg-[#fffefa] pl-10 pr-3.5 text-sm font-normal text-foreground outline-none transition focus:border-[#9eac80] focus:ring-4 focus:ring-[#eaf0df]" /></span>
            </label>
            <label className="grid gap-1.5 text-[11px] font-semibold text-[#55584d]">Confirm new password
              <span className="relative"><Check size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#909384]" /><input value={passwordConfirm} onChange={(event) => setPasswordConfirm(event.target.value)} type={inputType} autoComplete="new-password" minLength={8} required className="h-11 w-full rounded-xl border border-[#e7e5dc] bg-[#fffefa] pl-10 pr-3.5 text-sm font-normal text-foreground outline-none transition focus:border-[#9eac80] focus:ring-4 focus:ring-[#eaf0df]" /></span>
            </label>
          </div>
          <p className="flex items-start gap-2 rounded-xl border border-[#e8ebdf] bg-[#f7f8f2] p-3 text-[10px] leading-5 text-[#707466]"><ShieldCheck size={14} className="mt-0.5 shrink-0 text-[#718952]" />Use at least 8 characters. After the change, you’ll stay signed in with a refreshed secure session.</p>
          {error && <p role="alert" className="rounded-xl border border-[#efd5cc] bg-[#fff6f2] p-3 text-sm text-[#9f4336]">{error}</p>}
          {success && <p role="status" className="rounded-xl border border-[#dce7d1] bg-[#f3f7ed] p-3 text-sm font-medium text-[#526b3e]">{success}</p>}
          <div className="flex justify-end border-t border-[#efede6] pt-4">
            <button disabled={busy} className="inline-flex h-11 min-w-40 items-center justify-center gap-2 rounded-full bg-brand px-5 text-xs font-bold text-white shadow-[0_7px_17px_rgba(64,84,45,.15)] transition hover:bg-[#40552f] disabled:cursor-wait disabled:opacity-60">{busy ? <LoaderCircle size={15} className="animate-spin" /> : <Check size={15} />} Update password</button>
          </div>
        </form>
      </section>
    </div>
  );
}
