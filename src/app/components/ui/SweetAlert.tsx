"use client";

import { Check, Heart, X } from "lucide-react";

export type SweetAlertMessage = {
  title: string;
  message: string;
  kind: "success" | "removed";
};

export default function SweetAlert({
  alert,
  onClose,
}: {
  alert: SweetAlertMessage | null;
  onClose: () => void;
}) {
  if (!alert) return null;

  const removed = alert.kind === "removed";
  return (
    <div
      className="fixed inset-0 z-[120] grid place-items-center bg-[#1e241b]/45 p-5 backdrop-blur-[3px]"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="wishlist-alert-title"
        className="relative w-full max-w-[390px] rounded-[24px] border border-[#ece8dc] bg-[#fffdf8] px-7 pb-7 pt-8 text-center shadow-[0_28px_90px_rgba(24,30,19,.25)]"
      >
        <button
          type="button"
          aria-label="Close notification"
          onClick={onClose}
          className="absolute right-4 top-4 grid size-8 place-items-center rounded-full border border-[#eeece4] bg-white text-[#77786d] transition hover:bg-[#f5f4ee]"
        >
          <X size={15} />
        </button>
        <span className={`mx-auto grid size-[58px] place-items-center rounded-[19px] ${removed ? "bg-[#fff0ed] text-[#b64f43]" : "bg-[#edf3e5] text-[#5e7842]"}`}>
          {removed ? <Heart size={25} /> : <Check size={27} strokeWidth={2.5} />}
        </span>
        <h2 id="wishlist-alert-title" className="mt-5 font-serif text-[24px] font-bold text-[#302d24]">
          {alert.title}
        </h2>
        <p className="mx-auto mt-2 max-w-[290px] text-sm leading-6 text-[#777568]">
          {alert.message}
        </p>
        <button
          type="button"
          onClick={onClose}
          className="mt-6 h-11 min-w-32 rounded-full bg-[#53683d] px-6 text-sm font-bold text-white shadow-[0_7px_17px_rgba(64,84,45,.18)] transition hover:bg-[#40552f]"
        >
          Done
        </button>
      </section>
    </div>
  );
}
