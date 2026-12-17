import Link from "next/link";
import Image from "next/image";

type ArtworkCardItem = {
  slug: string;
  title: string;
  year: string;
  medium: string;
  image: string;
  imageAlt?: string;
  status: string;
  category?: string | null;
};

export function ArtworkCard({ item }: { item: ArtworkCardItem }) {
  const status = item.status.trim().toLowerCase().replaceAll("_", " ");
  const showStatus = status && status !== "available";

  return (
    <Link href={"/artwork/" + item.slug} className="group block">
      <div className="image-hover relative aspect-[4/5] overflow-hidden bg-[#e8e4dc]">
        {item.image ? (
          <Image
            src={item.image}
            alt={item.imageAlt || item.title}
            fill
            unoptimized
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="object-cover"
          />
        ) : (
          <div className="flex h-full items-center justify-center p-8 text-center">
            <span className="serif text-2xl text-[#9c8062]">{item.title}</span>
          </div>
        )}
        {showStatus && (
          <span className="absolute left-3 top-3 border border-[#e8e5de]/80 bg-[#f7f6f2]/96 px-2.5 py-1.5 text-[9px] font-medium uppercase tracking-[.14em] text-[#514b43] backdrop-blur-[2px]">
            {status}
          </span>
        )}
        <div className="pointer-events-none absolute inset-0 bg-[#171613]/0 transition-colors duration-500 group-hover:bg-[#171613]/08" />
      </div>
      <div className="pt-4">
        {item.category && (
          <p className="eyebrow mb-1.5">{item.category}</p>
        )}
        <h3 className="serif text-[21px] leading-snug transition-colors duration-300 group-hover:text-[#9c8062]">
          {item.title}
        </h3>
        <p className="mt-1.5 text-[11px] tracking-wide text-[#77736d]">
          {item.medium}
          <span className="mx-1.5 text-[#c9c5bc]">·</span>
          {item.year}
        </p>
      </div>
    </Link>
  );
}
