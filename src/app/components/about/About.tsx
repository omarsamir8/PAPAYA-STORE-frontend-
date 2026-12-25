import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  ChevronRight,
  Heart,
  Leaf,
  ShieldCheck,
  Truck,
} from "lucide-react";

const values = [
  {
    title: "Naturally selected",
    description:
      "Wholesome ingredients chosen with care for your everyday table.",
    icon: Leaf,
  },
  {
    title: "Quality comes first",
    description: "Thoughtful attention to the products we bring to your home.",
    icon: ShieldCheck,
  },
  {
    title: "Packed with care",
    description: "Careful preparation from our collection to your doorstep.",
    icon: Truck,
  },
  {
    title: "Made for everyday",
    description:
      "Good food that makes balanced choices feel simple and enjoyable.",
    icon: Heart,
  },
];

export default function AboutSection() {
  return (
    <main className="about-page w-full overflow-hidden bg-background text-foreground">
      <section className="site-container pt-4 sm:pt-6">
        <div className="about-hero relative isolate overflow-hidden rounded-[24px] border border-[#e8e1d3] bg-[#f5f0e5] shadow-[0_18px_45px_rgba(60,48,30,.09)] sm:rounded-[30px]">
          <Image
            src="/Assets/abouthero.webp"
            alt="PAPAYA collection of natural dates, oats and wholesome foods"
            fill
            priority
            unoptimized
            sizes="(max-width:768px) 100vw,1280px"
            className="about-hero-image"
          />
          <div className="about-hero-content relative z-10 flex min-h-[440px] max-w-[650px] flex-col items-start justify-center px-6 py-10 sm:min-h-[470px] sm:px-10 lg:min-h-[500px] lg:px-14">
            <nav
              aria-label="Breadcrumb"
              className="mb-5 flex items-center gap-1.5 text-[11px] font-medium text-[#686452]"
            >
              <Link href="/" className="transition hover:text-brand">
                Home
              </Link>
              <ChevronRight size={13} />
              <span className="font-semibold text-[#3d4131]">About us</span>
            </nav>
            <span className="about-eyebrow">
              <Leaf size={14} /> A LITTLE MORE ABOUT PAPAYA
            </span>
            <h1 className="about-hero-title">
              Good food,
              <br />
              <span>made with care.</span>
            </h1>
            <p className="about-hero-copy">
              We bring together natural, nourishing favorites to make the good
              choice feel easy every day.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/shop" className="about-primary-link">
                Explore our collection <ArrowRight size={15} />
              </Link>
              <a href="#our-story" className="about-secondary-link">
                Our story <ChevronRight size={14} />
              </a>
            </div>
          </div>
          <div className="about-hero-caption">
            <span className="about-caption-mark">
              <Leaf size={15} />
            </span>
            <span>
              <small>THE PAPAYA WAY</small>
              <strong>Thoughtful food for everyday life</strong>
            </span>
          </div>
        </div>
      </section>

      <section
        id="our-story"
        className="site-container scroll-mt-24 py-12 sm:py-16 lg:py-20"
      >
        <div className="about-story-grid">
          <div className="about-story-copy">
            <span className="about-section-kicker">OUR STORY</span>
            <h2>
              Nature&apos;s goodness,
              <br />
              <span>shared with you.</span>
            </h2>
            <p>
              PAPAYA began with a simple thought: good food should be easy to
              find, enjoyable to share, and made from ingredients you feel good
              about.
            </p>
            <p>
              That idea guides the collection we bring together today. From
              everyday oats to naturally sweet dates and pantry favorites, each
              product is chosen to add a little more goodness to your routine.
            </p>
            <div className="about-story-signoff">
              <span>
                <Check size={15} />
              </span>
              <p>
                <strong>Thoughtfully picked. Ready for your table.</strong>
                <small>That&apos;s the PAPAYA promise.</small>
              </p>
            </div>
          </div>
          <aside className="about-story-aside">
            <div className="about-aside-top">
              <span className="about-aside-icon">
                <Leaf size={20} />
              </span>
              <span className="about-section-kicker">WHAT MATTERS TO US</span>
            </div>
            <h3>
              Small choices.
              <br />
              Good everyday moments.
            </h3>
            <p>
              We keep our focus on the things that make a difference in the
              pantry and at the table.
            </p>
            <div className="about-aside-points">
              <span>
                <i /> Natural ingredients
              </span>
              <span>
                <i /> Careful selection
              </span>
              <span>
                <i /> A thoughtful experience
              </span>
            </div>
            <Link href="/shop" className="about-aside-link">
              Get to know our products <ArrowRight size={15} />
            </Link>
          </aside>
        </div>
      </section>

      <section className="about-values-section py-12 sm:py-14">
        <div className="site-container">
          <div className="mb-7 max-w-xl">
            <span className="about-section-kicker">THE WAY WE DO THINGS</span>
            <h2 className="about-values-title">A few things we believe in.</h2>
            <p className="mt-2 text-sm leading-6 text-[#777365]">
              Every detail should feel considered, from what goes into the
              collection to how it reaches you.
            </p>
          </div>
          <div className="about-values-grid">
            {values.map(({ title, description, icon: Icon }, index) => (
              <article className="about-value-card" key={title}>
                <span className="about-value-number">0{index + 1}</span>
                <span className="about-value-icon">
                  <Icon size={20} />
                </span>
                <h3>{title}</h3>
                <p>{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="site-container py-12 sm:py-16">
        <div className="about-bottom-cta">
          <div>
            <span className="about-section-kicker">READY WHEN YOU ARE</span>
            <h2>Find something good.</h2>
            <p>
              Explore the PAPAYA collection and find a new favorite for your
              everyday.
            </p>
          </div>
          <Link href="/shop" className="about-primary-link">
            Shop PAPAYA <ArrowRight size={15} />
          </Link>
        </div>
      </section>
    </main>
  );
}
