/**
 * A picture served as a plain file at a few fixed widths, named `<src>-<width>.webp`.
 * It does not pass through the image optimiser, so nothing has to run before it can be seen.
 */
export function Picture({ src, widths, sizes, width, height, alt, eager = false }: {
  src: string; widths: number[]; sizes: string; width: number; height: number; alt: string; eager?: boolean;
}) {
  const set = widths.map((w) => `${src}-${w}.webp ${w}w`).join(", ");
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={`${src}-${widths[widths.length - 1]}.webp`} srcSet={set} sizes={sizes} width={width} height={height} alt={alt} loading={eager ? "eager" : "lazy"} decoding="async" />;
}
