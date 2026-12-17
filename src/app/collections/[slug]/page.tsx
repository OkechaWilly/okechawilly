import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { ArtworkCard } from "@/components/artwork-card";
import { notFound } from "next/navigation";
import Image from "next/image";
import type { Metadata } from "next";
import { SITE_NAME, pageMetadata, plainText, shareImage } from "@/lib/site";
import { byPrimaryThenOrder, type OrderedImage } from "@/lib/media";

type CollectionArtwork = {
  slug: string;
  title: string;
  year: number | string | null;
  medium: string | null;
  status: string;
  is_published: boolean;
  artwork_images?: Array<OrderedImage & { storage_path: string | null }>;
};

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: collection } = await supabase
    .from("collections")
    .select("*, collection_artworks(artwork:artworks(*, artwork_images(*)))")
    .eq("slug", slug)
    .eq("is_published", true)
    .single();
  if (!collection) return {};
  const cover = collection.cover_image
    ? collection.cover_image.startsWith("http")
      ? collection.cover_image
      : supabase.storage.from("artwork-images").getPublicUrl(collection.cover_image).data.publicUrl
    : undefined;
  return pageMetadata({
    title: collection.title,
    description: plainText(collection.description) || `A selected body of work by ${SITE_NAME}.`,
    path: `/collections/${collection.slug}`,
    image: shareImage(cover),
    imageAlt: collection.title,
  });
}

export default async function CollectionPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: collection } = await supabase
    .from("collections")
    .select("*, collection_artworks(artwork:artworks(*, artwork_images(*)))")
    .eq("slug", slug)
    .eq("is_published", true)
    .single();

  if (!collection) notFound();

  const artworks = ((collection.collection_artworks ?? []) as Array<{ artwork: CollectionArtwork | null }>)
    .map((entry) => entry.artwork)
    .filter((artwork): artwork is CollectionArtwork => Boolean(artwork?.is_published))
    .map((artwork) => {
      const images = [...(artwork.artwork_images ?? [])].sort(byPrimaryThenOrder);
      const image = images[0]?.storage_path
        ? supabase.storage.from("artwork-images").getPublicUrl(images[0].storage_path).data.publicUrl
        : "";
      return {
        slug: artwork.slug,
        title: artwork.title,
        year: artwork.year?.toString() ?? "",
        medium: artwork.medium ?? "",
        image,
        status: artwork.status.replaceAll("_", " "),
      };
    });

  const coverImage = collection.cover_image
    ? collection.cover_image.startsWith("http")
      ? collection.cover_image
      : supabase.storage.from("artwork-images").getPublicUrl(collection.cover_image).data.publicUrl
    : "";

  return (
    <main className="container pb-20 pt-10 md:pb-28 md:pt-14">
      <Link
        href="/collections"
        className="inline-flex text-[11px] tracking-wide text-[#8a857c] transition hover:text-[#242320]"
      >
        ← Collections
      </Link>

      <section className="mt-8 grid gap-10 md:grid-cols-[1.15fr_.85fr] md:gap-14 md:items-end">
        <div className="relative aspect-[5/4] overflow-hidden bg-[#e7e2d9]">
          {coverImage ? (
            <Image
              src={coverImage}
              alt={collection.title}
              fill
              priority
              sizes="(min-width: 768px) 57vw, 100vw"
              className="object-cover"
            />
          ) : (
            <div className="flex h-full items-center justify-center p-8 text-center">
              <span className="serif text-4xl text-[#77736d]">{collection.title}</span>
            </div>
          )}
        </div>
        <div className="pb-2">
          <h1 className="display text-5xl leading-[1.02] md:text-6xl lg:text-7xl">
            {collection.title}
          </h1>
          {collection.description && (
            <p className="mt-6 max-w-lg text-sm leading-7 text-[#77736d]">
              {collection.description}
            </p>
          )}
          {artworks.length > 0 && (
            <p className="mt-5 text-[12px] text-[#8a857c]">
              {artworks.length} {artworks.length === 1 ? "work" : "works"}
            </p>
          )}
        </div>
      </section>

      <section className="mt-16 md:mt-20">
        {artworks.length ? (
          <div className="grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
            {artworks.map((artwork) => (
              <ArtworkCard key={artwork.slug} item={artwork} />
            ))}
          </div>
        ) : (
          <div className="py-16 text-center">
            <p className="serif text-2xl text-[#77736d]">Works are being added to this collection.</p>
            <Link
              href="/artwork"
              className="mt-6 inline-block text-[11px] tracking-wide text-[#8a857c] transition hover:text-[#242320]"
            >
              Browse all artwork
            </Link>
          </div>
        )}
      </section>

      <div className="mt-16 border-t border-[#e8e5de] pt-6">
        <Link
          href="/collections"
          className="text-[11px] tracking-wide text-[#8a857c] transition hover:text-[#242320]"
        >
          ← All collections
        </Link>
      </div>
    </main>
  );
}
