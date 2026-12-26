import { Suspense } from "react";
import ProductsBanner from "../components/Shop/ShopHero";
import ShopPage from "../components/Shop/ShopService";

export default function Shop() {
  return (
    <>
      <ProductsBanner />
      <Suspense fallback={<div className="site-container min-h-[40vh]" />}>
        <ShopPage />
      </Suspense>
    </>
  );
}
