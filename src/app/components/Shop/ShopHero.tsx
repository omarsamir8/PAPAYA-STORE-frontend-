import Image from "next/image";
import Link from "next/link";
import { ArrowDown, Leaf, Sparkles } from "lucide-react";

export default function ProductsBanner() {
  return (
    <section className="w-full bg-background pt-4 sm:pt-6">
      <div className="site-container">
        <div className="shop-hero relative isolate overflow-hidden rounded-[24px] border border-[#e8e1d3] bg-[#f5f0e5] shadow-[0_18px_45px_rgba(60,48,30,.09)] sm:rounded-[30px]">
          <Image
            src="/Assets/shophero.webp"
            alt="PAPAYA natural dates, oats and wholesome foods"
            fill
            priority
            unoptimized
            sizes="(max-width: 768px) 100vw, 1280px"
            className="shop-hero-image"
          />
          <div className="shop-hero-content relative z-10 flex min-h-[390px] max-w-[590px] flex-col items-start justify-center px-6 py-10 sm:min-h-[430px] sm:px-10 lg:min-h-[460px] lg:px-14">
            <span className="shop-hero-eyebrow"><Leaf size={14}/> THE PAPAYA COLLECTION</span>
            <h1 className="shop-hero-title">Good food,<br/><span>made with care.</span></h1>
            <p className="shop-hero-description">Thoughtfully selected natural foods to make your everyday feel a little better.</p>
            <div className="shop-hero-points"><span><i/> Naturally sourced</span><span><i/> Packed with care</span></div>
            <Link href="#shop-products" className="shop-hero-cta">Explore the collection <ArrowDown size={15}/></Link>
            <span className="shop-hero-note"><Sparkles size={13}/> Simple ingredients. Good things.</span>
          </div>
        </div>
      </div>
    </section>
  );
}
