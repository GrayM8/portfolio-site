import Image, { type ImageProps } from "next/image";

/** `next/image` for files in `public/`. SVG is served as it is: the optimizer refuses it. */
export function AssetImage({
  src,
  alt,
  ...rest
}: Omit<ImageProps, "src"> & { src: string }) {
  return <Image src={src} alt={alt} unoptimized={src.endsWith(".svg")} {...rest} />;
}
