"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

type FeaturedArtwork = {
  slug: string;
  title: string;
  year: string;
  medium: string;
  image: string;
  imageAlt: string;
  status: string;
  category: string | null;
};

export function FeaturedArtworkHero({ artworks }: { artworks: FeaturedArtwork[] }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const reduceMotion = useReducedMotion();
  const count = artworks.length;
  const activeArtwork = artworks[activeIndex];

  useEffect(() => {
    if (count < 2) return;
    const interval = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % count);
    }, 7500);
    return () => window.clearInterval(interval);
  }, [count]);

  if (!activeArtwork) {
    return (
      <section className="container grid items-center gap-8 pb-12 pt-8 md:min-h-[640px] md:grid-cols-[.9fr_1.1fr] md:gap-16 md:pb-20 md:pt-16">
        <div>
          <p className="eyebrow mb-5">Independent artist · Uganda</p>
          <h1 className="display max-w-[620px] text-[clamp(44px,11vw,92px)]">
            Art that<br />
            <span className="text-[#9c8062]">holds</span> a story.
          </h1>
          <p className="mt-5 max-w-md text-[15px] leading-7 text-[#77736d] md:mt-7">
            Exploring identity, spirituality, culture and the human experience through painting and visual storytelling.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-4 md:mt-9 md:gap-5">
            <Link
              href="/artwork"
              className="inline-flex items-center gap-3 bg-[#242320] px-6 py-3.5 text-[10px] font-semibold uppercase tracking-[.15em] !text-[#f7f6f2] transition hover:bg-[#9c8062] md:px-7 md:py-4"
            >
              Explore artwork
            </Link>
            <Link
              href="/about"
              className="text-[10px] font-semibold uppercase tracking-[.15em] text-[#77736d] transition hover:text-[#242320]"
            >
              Meet the artist
            </Link>
          </div>
        </div>
        <div className="relative aspect-[4/4.6] bg-[#e7e2d9]" />
      </section>
    );
  }

  return (
    <section className="container grid items-center gap-8 pb-12 pt-8 md:min-h-[640px] md:grid-cols-[.9fr_1.1fr] md:gap-16 md:pb-20 md:pt-16">
      <div className="order-2 md:order-1">
        <p className="eyebrow mb-5">Independent artist · Uganda</p>
        <h1 className="display max-w-[620px] text-[clamp(44px,11vw,92px)]">
          Art that<br />
          <em className="text-[#9c8062]">holds</em> a story.
        </h1>
        <p className="mt-5 max-w-md text-[15px] leading-7 text-[#77736d] md:mt-7">
          Exploring identity, spirituality, culture and the human experience through painting and visual storytelling.
        </p>
        <div className="mt-7 flex flex-wrap items-center gap-4 md:mt-9 md:gap-5">
          <Link
            href="/artwork"
            className="inline-flex items-center gap-3 bg-[#242320] px-6 py-3.5 text-[10px] font-semibold uppercase tracking-[.15em] !text-[#f7f6f2] transition hover:bg-[#9c8062] md:px-7 md:py-4"
          >
            Explore artwork
          </Link>
          <Link
            href="/about"
            className="text-[10px] font-semibold uppercase tracking-[.15em] text-[#77736d] transition hover:text-[#242320]"
          >
            Meet the artist
          </Link>
        </div>
      </div>

      <div className="order-1 md:order-2">
        <div className="relative">
          <div className="image-hover relative aspect-[4/4.6] overflow-hidden bg-[#e7e2d9]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={activeArtwork.slug}
                initial={reduceMotion ? false : { opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={reduceMotion ? undefined : { opacity: 0 }}
                transition={{ duration: reduceMotion ? 0 : 0.55, ease: "easeInOut" }}
                className="absolute inset-0"
              >
                {activeArtwork.image ? (
                  <Image
                    src={activeArtwork.image}
                    alt={activeArtwork.imageAlt || activeArtwork.title}
                    fill
                    priority={activeIndex === 0}
                    sizes="(min-width: 768px) 45vw, 90vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center p-10 text-center">
                    <p className="serif text-3xl text-[#9c8062]">Studio archive</p>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div
              key={activeArtwork.slug}
              initial={reduceMotion ? false : { opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduceMotion ? undefined : { opacity: 0 }}
              transition={{ duration: reduceMotion ? 0 : 0.25 }}
              className="absolute bottom-0 left-0 max-w-[88%] bg-[#f7f6f2]/95 px-3.5 py-2.5 backdrop-blur-[2px] md:bottom-4 md:left-4 md:px-5 md:py-3.5"
            >
              <Link
                href={"/artwork/" + activeArtwork.slug}
                className="serif block text-base transition-colors hover:text-[#9c8062] md:text-xl"
              >
                {activeArtwork.title}
              </Link>
            </motion.div>
          </AnimatePresence>
        </div>

        {count > 1 && (
          <div className="mt-5 flex items-center gap-2 md:mt-8" aria-label="Featured artwork controls">
            {artworks.map((artwork, index) => (
              <button
                key={artwork.slug}
                type="button"
                onClick={() => setActiveIndex(index)}
                aria-label={`Show featured artwork ${index + 1}: ${artwork.title}`}
                aria-current={index === activeIndex ? "true" : undefined}
                className={
                  "h-1 rounded-full transition-all " +
                  (index === activeIndex
                    ? "w-6 bg-[#9c8062]"
                    : "w-1.5 bg-[#c9c5bc] hover:bg-[#9c8062]")
                }
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
