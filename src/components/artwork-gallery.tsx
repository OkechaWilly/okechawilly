"use client";

import { useMemo, useState } from "react";
import { ArtworkCard } from "@/components/artwork-card";

export type PublicArtwork = {
  id: string;
  slug: string;
  title: string;
  year: number | null;
  medium: string | null;
  category: string | null;
  status: string;
  description: string | null;
  story: string | null;
  artwork_images: { id: string; storage_path: string; alt_text: string | null; is_primary: boolean; sort_order: number }[];
  image: string;
};

type StatusFilter = "all" | "available" | "sold";

export function ArtworkGallery({ artworks }: { artworks: PublicArtwork[] }) {
  const [activeStatus, setActiveStatus] = useState<StatusFilter>("all");
  const [activeCategory, setActiveCategory] = useState("All");

  const statusArtworks = useMemo(() => artworks.filter((artwork) => {
    const status = artwork.status.trim().toLowerCase().replaceAll("_", " ");
    if (activeStatus === "available") return status === "available";
    if (activeStatus === "sold") return status === "sold";
    return true;
  }), [activeStatus, artworks]);

  const categories = useMemo(
    () => [
      "All",
      ...Array.from(new Set(
        statusArtworks.map((artwork) => artwork.category?.trim())
          .filter((value): value is string => Boolean(value)),
      )),
    ],
    [statusArtworks],
  );

  const visibleArtworks = useMemo(
    () => activeCategory === "All"
      ? statusArtworks
      : statusArtworks.filter((artwork) => artwork.category?.trim() === activeCategory),
    [activeCategory, statusArtworks],
  );

  const statusOptions: { value: StatusFilter; label: string }[] = [
    { value: "all", label: "All" },
    { value: "available", label: "Available" },
    { value: "sold", label: "Sold" },
  ];

  return (
    <>
      <div className="flex flex-col gap-4 border-b border-[#e7e3dc] pb-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap gap-1" aria-label="Filter by availability">
            {statusOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => { setActiveStatus(option.value); setActiveCategory("All"); }}
                aria-pressed={activeStatus === option.value}
                className={`px-3 py-2 text-[11px] tracking-wide transition-colors ${
                  activeStatus === option.value
                    ? "text-[#242320]"
                    : "text-[#8a857c] hover:text-[#242320]"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
          <p className="text-[11px] text-[#8a857c]" aria-live="polite">
            {visibleArtworks.length}
          </p>
        </div>

        {categories.length > 1 && (
          <div className="flex flex-wrap gap-1" aria-label="Filter by category">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                aria-pressed={activeCategory === category}
                className={`px-3 py-1.5 text-[11px] tracking-wide transition-colors ${
                  activeCategory === category
                    ? "text-[#242320]"
                    : "text-[#8a857c] hover:text-[#242320]"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        )}
      </div>

      {visibleArtworks.length ? (
        <div className="mt-12 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {visibleArtworks.map((artwork) => {
            const primaryImage = [...artwork.artwork_images].sort(
              (a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order,
            )[0];
            return (
              <ArtworkCard
                key={artwork.id}
                item={{
                  slug: artwork.slug,
                  title: artwork.title,
                  year: artwork.year?.toString() ?? "",
                  medium: artwork.medium ?? "",
                  image: artwork.image,
                  imageAlt: primaryImage?.alt_text || artwork.title,
                  status: artwork.status,
                  category: artwork.category,
                }}
              />
            );
          })}
        </div>
      ) : (
        <div className="mt-16 py-16 text-center">
          <p className="serif text-2xl text-[#77736d]">
            {activeStatus === "sold"
              ? "No sold works yet."
              : activeStatus === "available"
                ? "No available works at the moment."
                : "Works will appear here as they are published."}
          </p>
          {(activeStatus !== "all" || activeCategory !== "All") && (
            <button
              type="button"
              onClick={() => { setActiveStatus("all"); setActiveCategory("All"); }}
              className="mt-6 text-[11px] tracking-wide text-[#9c8062] hover:text-[#242320]"
            >
              View all works
            </button>
          )}
        </div>
      )}
    </>
  );
}
