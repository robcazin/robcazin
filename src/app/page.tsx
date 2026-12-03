import Link from "next/link";
import { getCollections } from "@/lib/content";
import CollectionGrid from "@/components/CollectionGrid";
import Footer from "@/components/Footer";

export default function HomePage() {
  const collections = getCollections();
  const featured = collections.slice(0, 3);

  return (
    <>
      {/* ── Hero ─────────────────────────────────────────────────────── */}
      <section
        className="relative px-6 py-24 sm:py-36 border-b"
        style={{ borderColor: "var(--line)" }}
        aria-labelledby="hero-heading"
      >
        <div className="max-w-3xl mx-auto">
          <p className="label-caps mb-6" style={{ color: "var(--text-dim)" }}>
            Designer · 3D Animator · Composer · Sound Designer
          </p>
          <h1
            id="hero-heading"
            className="text-5xl sm:text-7xl font-semibold leading-none tracking-tight mb-8"
            style={{ color: "var(--text)" }}
          >
            Rob Cazin
          </h1>
          <p
            className="text-lg sm:text-xl leading-relaxed max-w-xl"
            style={{ color: "var(--text-dim)" }}
          >
            Self-taught generalist building Shopify themes and web projects with an 
            agent-directed workflow. 3D animation and motion since 1992. Original scores 
            for film, TV, and theatre. Sound design and composition.
          </p>
          <p
            className="text-base leading-relaxed max-w-xl mt-6"
            style={{ color: "var(--text-dim)" }}
          >
            Available for remote work — Shopify theme builds, 3D animation, motion design, and scoring.
          </p>
          <div className="flex flex-wrap gap-4 mt-10">
            <Link
              href="/work/web"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium transition-all hover:opacity-80 text-[#A3BCEF] visited:text-[#A3BCEF]"
              style={{ background: "var(--accent)" }}
            >
              Shopify & Web
            </Link>
            <Link
              href="/work/animation"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium transition-all hover:opacity-80 text-[#A3BCEF] visited:text-[#A3BCEF]"
              style={{ background: "var(--accent)" }}
            >
              3D & Animation
            </Link>
            <Link
              href="/work"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium border transition-colors hover:bg-[var(--surface)]"
              style={{ color: "var(--text)", borderColor: "var(--line)" }}
            >
              Browse Work
            </Link>
            <Link
              href="/about"
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium border transition-colors hover:bg-[var(--surface)]"
              style={{ color: "var(--text)", borderColor: "var(--line)" }}
            >
              About
            </Link>
          </div>
        </div>

        {/* Vertical rule decoration */}
        <div
          className="absolute right-12 top-24 hidden lg:block"
          style={{
            width: "1px",
            height: "120px",
            background: "var(--line)",
          }}
          aria-hidden
        />
      </section>

      {/* ── Featured Collections ─────────────────────────────────────── */}
      <section
        className="px-6 py-16"
        aria-labelledby="featured-heading"
      >
        <div className="max-w-5xl mx-auto">
          <div
            className="flex items-baseline justify-between mb-10"
            style={{ borderBottom: "1px solid var(--line)", paddingBottom: "1rem" }}
          >
            <h2
              id="featured-heading"
              className="text-xs font-semibold tracking-widest uppercase"
              style={{ color: "var(--text-dim)" }}
            >
              Collections
            </h2>
            <Link
              href="/work"
              className="label-caps transition-colors hover:text-[var(--text)]"
              style={{ color: "var(--text-dim)" }}
            >
              All Collections →
            </Link>
          </div>

          <CollectionGrid collections={featured} />
        </div>
      </section>

      {/* ── Selected Credits ─────────────────────────────────────────── */}
      <section
        className="px-6 py-16 border-y"
        style={{ borderColor: "var(--line)", background: "var(--surface)" }}
        aria-labelledby="credits-heading"
      >
        <div className="max-w-3xl mx-auto">
          <h2
            id="credits-heading"
            className="text-xs font-semibold tracking-widest uppercase mb-8"
            style={{ color: "var(--text-dim)" }}
          >
            Selected Credits
          </h2>
          <ul className="space-y-4" style={{ listStyle: "none", padding: 0 }}>
            <li className="flex flex-col sm:flex-row sm:items-baseline gap-2 pb-4" style={{ borderBottom: "1px solid var(--line)" }}>
              <span className="text-base font-medium" style={{ color: "var(--text)" }}>
                Feathers of Fire
              </span>
              <span className="text-sm" style={{ color: "var(--text-dim)" }}>
                Sound Design — BAM, 2016
              </span>
            </li>
            <li className="flex flex-col sm:flex-row sm:items-baseline gap-2 pb-4" style={{ borderBottom: "1px solid var(--line)" }}>
              <span className="text-base font-medium" style={{ color: "var(--text)" }}>
                Sangam
              </span>
              <span className="text-sm" style={{ color: "var(--text-dim)" }}>
                Sound Design — Sundance, 2004
              </span>
            </li>
            <li className="flex flex-col sm:flex-row sm:items-baseline gap-2 pb-4" style={{ borderBottom: "1px solid var(--line)" }}>
              <span className="text-base font-medium" style={{ color: "var(--text)" }}>
                CBS Sports Super Bowl
              </span>
              <span className="text-sm" style={{ color: "var(--text-dim)" }}>
                Director of 3D, Limelite Digital — Emmy Award
              </span>
            </li>
          </ul>
        </div>
      </section>

      <Footer />
    </>
  );
}
