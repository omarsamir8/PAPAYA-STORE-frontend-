import Image from "next/image";
import HeroSection from "./components/Home/Hero";
import ShopByCategory from "./components/Home/ShopByCategory";
import BestSellingProducts from "./components/Home/BestSeller";
import LatestBlogs from "./components/Home/LatestBlogs";
import HealthyBannerSection from "./components/Home/Banner";
import CustomerTestimonials from "./components/Home/Reviews";
import NewsletterSection from "./components/Home/Newletter";
import Footer from "./components/Home/Footer";

export default function Home() {
  return (
    <div className="font-sans">
      <HeroSection />
      <ShopByCategory />
      <BestSellingProducts />
      <LatestBlogs />
      <HealthyBannerSection />
      <CustomerTestimonials />
      <NewsletterSection />
      <Footer />
    </div>
  );
}
