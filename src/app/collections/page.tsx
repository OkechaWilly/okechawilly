import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import Image from "next/image";
import { pageMetadata } from "@/lib/site";

export const metadata = pageMetadata({
  title: "Collections",
  description: "Selected bodies of work gathered around ideas, observations and recurring themes.",
  path: "/collections",
});

export default async function Collections() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("collections")
    .select("*, collection_artworks(artwork:artworks(is_published))")
    .eq("is_published", true)
    .order("sort_order", { ascending: true })
    .order("created_at", { ascending: false });

  const collections = (data ?? []).map((collection) => ({
    ...collection,
    image: collection.cover_image
      ? collection.cover_image.startsWith("http")
        ? collection.cover_image
        : supabase.storage.from("artwork-images").getPublicUrl(collection.cover_image).data.publicUrl
      : "",
    artworkCount: (collection.collection_artworks ?? []).filter(
      (entry: { artwork: { is_published?: boolean } | null }) => entry.artwork?.is_published === true,
    ).length,
  }));

  return (
    <main className="container pb-20 pt-14 md:pb-28 md:pt-20">
      <header className="max-w-2xl">
        <h1 className="display text-5xl md:text-6xl lg:text-7xl">Collections</h1>
        <p className="mt-5 text-sm leading-7 text-[#77736d]">
          Selected bodies of work gathered around ideas, observations and recurring themes.
        </p>
      </header>

      {collections.length ? (
        <div className="mt-14 grid gap-x-8 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          {collections.map((collection) => (
            <Link key={collection.id} href={"/collections/" + collection.slug} className="group block">
              <div className="image-hover relative aspect-[4/5] overflow-hidden bg-[#e7e2d9]">
                {collection.image ? (
                  <Image
                    src={collection.image}
                    alt={collection.title}
                    fill
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center p-8 text-center">
                    <span className="serif text-3xl text-[#77736d]">{collection.title}</span>
                  </div>
                )}
              </div>
              <div className="mt-4">
                <h2 className="serif text-2xl transition-colors group-hover:text-[#9c8062]">
                  {collection.title}
                </h2>
                {collection.artworkCount > 0 && (
                  <p className="mt-1.5 text-[12px] text-[#8a857c]">
                    {collection.artworkCount} {collection.artworkCount === 1 ? "work" : "works"}
                  </p>
                )}
                {collection.description && (
                  <p className="mt-2 max-w-md text-sm leading-6 text-[#77736d]">
                    {collection.description}
                  </p>
                )}
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="mt-16 py-16 text-center">
          <p className="serif text-2xl text-[#77736d]">Collections will appear here as they are published.</p>
          <Link
            href="/artwork"
            className="mt-6 inline-block text-[11px] tracking-wide text-[#8a857c] transition hover:text-[#242320]"
          >
            Explore artwork
          </Link>
        </div>
      )}
    </main>
  );
}
