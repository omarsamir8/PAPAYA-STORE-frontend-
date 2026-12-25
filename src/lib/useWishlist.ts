"use client";

import { useCallback, useEffect, useState } from "react";
import { api, type Product } from "@/lib/api";

type WishlistResponse = { data: { wishlist: Product[] } };
type WishlistChange = { productId: string; saved: boolean };

export function useWishlist() {
  const [productIds, setProductIds] = useState<Set<string>>(new Set());

  const refresh = useCallback(async () => {
    if (!localStorage.getItem("papaya_token")) {
      setProductIds(new Set());
      return;
    }
    try {
      const response = await api<WishlistResponse>("/users/me/wishlist");
      setProductIds(new Set((response.data.wishlist || []).map((product) => product._id)));
    } catch {
      setProductIds(new Set());
    }
  }, []);

  useEffect(() => {
    void refresh();
    const handleSession = () => void refresh();
    const handleWishlistChange = (event: Event) => {
      const detail = (event as CustomEvent<WishlistChange>).detail;
      if (!detail?.productId) return;
      setProductIds((current) => {
        const next = new Set(current);
        if (detail.saved) next.add(detail.productId);
        else next.delete(detail.productId);
        return next;
      });
    };
    window.addEventListener("papaya-session", handleSession);
    window.addEventListener("papaya-wishlist-change", handleWishlistChange);
    return () => {
      window.removeEventListener("papaya-session", handleSession);
      window.removeEventListener("papaya-wishlist-change", handleWishlistChange);
    };
  }, [refresh]);

  const toggle = useCallback(async (productId: string) => {
    const saved = !productIds.has(productId);
    const response = await api<WishlistResponse>(`/users/me/wishlist/${productId}`, {
      method: saved ? "POST" : "DELETE",
    });
    setProductIds(new Set((response.data.wishlist || []).map((product) => product._id)));
    window.dispatchEvent(
      new CustomEvent<WishlistChange>("papaya-wishlist-change", {
        detail: { productId, saved },
      }),
    );
    return saved;
  }, [productIds]);

  return { productIds, toggle };
}
