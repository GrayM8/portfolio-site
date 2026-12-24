import Image, { type ImageProps } from "next/image";

/**
 * `next/image` for files in `public/`. The default quality of 75 smears small text in
 * screenshots. SVG is served as it is: the optimizer refuses it.
 */
export function AssetImage({
  src,
  alt,
  ...rest
}: Omit<ImageProps, "src"> & { src: string }) {
  return <Image src={src} alt={alt} quality={90} unoptimized={src.endsWith(".svg")} {...rest} />;
}
