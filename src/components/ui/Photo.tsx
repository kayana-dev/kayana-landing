import Image from "next/image";
import SanityImage from "@/components/ui/SanityImage";
import type { DummyPhoto } from "@/lib/dummy-photos";
import type { SanityImageValue } from "@/sanity/content";

export type PhotoItem = { key: string; image?: SanityImageValue; dummy?: DummyPhoto };

/**
 * A photo slot: the real photo, or a dummy labelled with what belongs there.
 * `className` styles the frame and `imageClassName` the photo.
 */
export default function Photo({
  photo: { image, dummy },
  sizes,
  fill,
  aspect,
  className = "",
  imageClassName = "",
}: {
  photo: PhotoItem;
  sizes: string;
  /** Crop to the frame. `aspect` is its height ÷ width. */
  fill?: boolean;
  aspect?: number;
  className?: string;
  imageClassName?: string;
}) {
  const fitted = `${fill ? "object-cover" : ""} ${imageClassName}`;

  return (
    <div className={`relative overflow-hidden ${className}`}>
      {dummy ? (
        <>
          <Image
            src={dummy.src}
            alt=""
            sizes={sizes}
            className={fitted}
            {...(fill ? { fill: true } : { width: dummy.width, height: dummy.height })}
          />
          <span className="type-meta absolute bottom-0 left-0 bg-paper px-2 py-1 text-ink">
            {dummy.hint}
          </span>
        </>
      ) : fill ? (
        <SanityImage image={image} sizes={sizes} fill aspect={aspect} className={fitted} />
      ) : (
        <SanityImage image={image} sizes={sizes} className={fitted} />
      )}
    </div>
  );
}
