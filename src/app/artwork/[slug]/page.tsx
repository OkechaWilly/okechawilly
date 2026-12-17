import { createClient } from "@/lib/supabase/server";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArtworkImageGallery } from "@/components/artwork-image-gallery";
import { PRINT_TYPES, PRODUCT_TYPE_LABELS, isCurrentlyAvailable, priceLabel } from "@/lib/shop";
import type { Metadata } from "next";
import { JsonLd } from "@/components/json-ld";
import { SITE_NAME, SITE_URL, absoluteUrl, pageMetadata, plainText, shareImage } from "@/lib/site";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: artwork } = await supabase
    .from("artworks")
    .select("*, artwork_images(*)")
    .eq("slug", slug)
    .eq("is_published", true)
    .single();
  if (!artwork) return {};
  const cover = [...(artwork.artwork_images ?? [])].sort(
    (a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order,
  )[0];
  const detail = [artwork.medium, artwork.year].filter(Boolean).join(", ");
  return pageMetadata({
    title: artwork.title,
    description: plainText(artwork.description || artwork.story) || `${detail ? `${detail}. ` : ""}Original artwork by ${SITE_NAME}.`,
    path: `/artwork/${artwork.slug}`,
    image: cover ? shareImage(supabase.storage.from("artwork-images").getPublicUrl(cover.storage_path).data.publicUrl) : undefined,
    imageAlt: cover?.alt_text || artwork.title,
  });
}

export default async function ArtworkDetail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = await createClient();
  const { data: artwork } = await supabase
    .from("artworks")
    .select("*, artwork_images(*)")
    .eq("slug", slug)
    .eq("is_published", true)
    .single();

  if (!artwork) notFound();

  const { data: linkedProductsData } = await supabase
    .from("products")
    .select("id, title, slug, product_type, price, currency, edition_size, edition_sold, stock_quantity, track_inventory, product_images(*), product_variants(price, currency, is_available, stock_quantity)")
    .eq("artwork_id", artwork.id)
    .eq("is_published", true)
    .eq("status", "active")
    .in("product_type", ["limited_print", "open_print", "wearable", "merchandise", "art_object"])
    .order("created_at", { ascending: false });

  const linkedProducts = (linkedProductsData ?? []).filter((product) => isCurrentlyAvailable(product)).map((product) => {
    const productImages = [...(product.product_images ?? [])].sort(
      (a, b) => Number(b.is_primary) - Number(a.is_primary) || a.sort_order - b.sort_order,
    );
    const productCover = productImages[0];
    return {
      ...product,
      image: productCover
        ? supabase.storage.from("product-images").getPublicUrl(productCover.storage_path).data.publicUrl
        : "",
      imageAlt: productCover?.alt_text || product.title,
      priceLabel: priceLabel(product),
    };
  });

  const images = [...(artwork.artwork_images ?? [])]
    .sort(
      (a, b) =>
        Number(b.is_primary) - Number(a.is_primary) ||
        a.sort_order - b.sort_order,
    )
    .map((image) => ({
      url: supabase.storage.from("artwork-images").getPublicUrl(image.storage_path).data.publicUrl,
      alt: image.alt_text || artwork.title,
    }));

  const status = String(artwork.status || "available").replaceAll("_", " ");
  const isAvailable = status.toLowerCase() === "available";
  const dimensionParts = [
    artwork.width_cm ? `${artwork.width_cm}` : null,
    artwork.height_cm ? `${artwork.height_cm}` : null,
    artwork.depth_cm ? `${artwork.depth_cm}` : null,
  ].filter(Boolean);
  const dimensions = dimensionParts.length
    ? `${dimensionParts.join(" × ")} cm`
    : null;

  const onlyPrints = linkedProducts.length > 0 && linkedProducts.every((product) => PRINT_TYPES.includes(product.product_type));
  const enquirySubject = encodeURIComponent(`Enquiry about “${artwork.title}”`);

  const dimensionValue = (value: number | string) => ({ "@type": "QuantitativeValue", value: Number(value), unitCode: "CMT" });
  const artworkSchema = {
    "@context": "https://schema.org",
    "@type": "VisualArtwork",
    name: artwork.title,
    url: absoluteUrl(`/artwork/${artwork.slug}`),
    creator: { "@type": "Person", name: SITE_NAME, url: SITE_URL },
    ...(images[0] ? { image: shareImage(images[0].url) } : {}),
    ...(artwork.description || artwork.story ? { description: plainText(artwork.description || artwork.story, 300) } : {}),
    ...(artwork.medium ? { artMedium: artwork.medium } : {}),
    ...(artwork.year ? { dateCreated: String(artwork.year) } : {}),
    ...(artwork.width_cm ? { width: dimensionValue(artwork.width_cm) } : {}),
    ...(artwork.height_cm ? { height: dimensionValue(artwork.height_cm) } : {}),
    ...(artwork.depth_cm ? { depth: dimensionValue(artwork.depth_cm) } : {}),
  };

  const metaLine = [artwork.medium, dimensions, artwork.year].filter(Boolean).join(" · ");

  return (
    <main className="container pb-20 pt-10 md:pb-28 md:pt-14">
      <JsonLd data={artworkSchema} />

      <Link
        href="/artwork"
        className="inline-flex text-[11px] tracking-wide text-[#8a857c] transition hover:text-[#242320]"
      >
        ← Artwork
      </Link>

      <div className="mt-8 grid gap-12 md:grid-cols-[1.2fr_.8fr] md:gap-16 lg:gap-20">
        <div className="min-w-0">
          <ArtworkImageGallery images={images} title={artwork.title} />
        </div>

        <aside className="md:sticky md:top-24 md:self-start">
          <h1 className="display text-4xl leading-[1.05] md:text-5xl lg:text-6xl">
            {artwork.title}
          </h1>

          {metaLine && (
            <p className="mt-4 text-[13px] text-[#8a857c]">{metaLine}</p>
          )}

          {status.toLowerCase() !== "available" && (
            <p className="mt-3 text-[11px] uppercase tracking-[.12em] text-[#8a857c]">
              {status}
            </p>
          )}

          {artwork.description && (
            <p className="mt-8 whitespace-pre-line text-sm leading-7 text-[#68645e]">
              {artwork.description}
            </p>
          )}

          {artwork.story && (
            <p className="mt-6 whitespace-pre-line text-sm leading-7 text-[#68645e]">
              {artwork.story}
            </p>
          )}

          <div className="mt-10">
            <Link
              href={`/contact?subject=${enquirySubject}`}
              className="inline-flex bg-[#242320] px-6 py-4 text-[11px] uppercase tracking-[.14em] !text-[#f7f6f2] transition hover:bg-[#9c8062]"
            >
              {isAvailable ? "Enquire" : "Ask about this work"}
            </Link>
          </div>

          <div className="mt-12 border-t border-[#e8e5de] pt-6">
            <p className="serif text-xl">Okecha Willy</p>
            <Link
              href="/about"
              className="mt-3 inline-block text-[11px] tracking-wide text-[#8a857c] transition hover:text-[#242320]"
            >
              About the artist
            </Link>
          </div>
        </aside>
      </div>

      {linkedProducts.length > 0 && (
        <section className="mt-20 border-t border-[#e8e5de] pt-12">
          <h2 className="display text-3xl md:text-4xl">
            {onlyPrints ? "Prints" : "Related works"}
          </h2>
          <div className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {linkedProducts.map((product) => (
              <Link key={product.id} href={`/shop/${product.slug}`} className="group block">
                <div className="relative aspect-[4/5] overflow-hidden bg-[#e7e2d9]">
                  {product.image ? (
                    <Image src={product.image} alt={product.imageAlt} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-contain p-6 transition duration-500 group-hover:scale-[1.02]" />
                  ) : images[0]?.url ? (
                    <Image src={images[0].url} alt={images[0].alt} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-contain p-6 transition duration-500 group-hover:scale-[1.02]" />
                  ) : null}
                </div>
                <p className="mt-4 text-[11px] tracking-wide text-[#8a857c]">
                  {PRODUCT_TYPE_LABELS[product.product_type] || "Studio product"}
                </p>
                <div className="mt-1 flex items-baseline justify-between gap-3">
                  <h3 className="serif text-xl">{product.title}</h3>
                  <span className="text-[12px] text-[#77736d]">{product.priceLabel}</span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <div className="mt-16 border-t border-[#e8e5de] pt-6">
        <Link
          href="/artwork"
          className="text-[11px] tracking-wide text-[#8a857c] transition hover:text-[#242320]"
        >
          ← Back to artwork
        </Link>
      </div>
    </main>
  );
}
