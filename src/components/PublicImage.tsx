import type { ImgHTMLAttributes } from 'react';

const dimensions: Record<string, [number, number]> = {
  'demenagement-paris': [1672, 941],
  'demenagement-entreprises': [1672, 941],
  'demenagement-monte-meubles': [1672, 941],
  'garde-meubles': [1672, 941],
  'esprit-wemove': [1086, 1448],
  'we-move-demenagement-paris-hero': [1916, 821],
};

/** Responsive variants of public editorial photos; no remote image service. */
export function PublicImage({ src, sizes = '(min-width: 1280px) 1280px, calc(100vw - 40px)', ...props }: ImgHTMLAttributes<HTMLImageElement>) {
  const name = src?.match(/^\/images\/([a-z0-9-]+)\.webp$/)?.[1];
  const size = name && dimensions[name];
  if (!size) return <img src={src} {...props} />;
  const srcSet = [...[640, 960, 1280].filter(width => width < size[0]).map(width => `/images/${name}-${width}.webp ${width}w`), `${src} ${size[0]}w`].join(', ');
  return <img src={src} srcSet={srcSet} sizes={sizes} decoding="async" {...props} width={size[0]} height={size[1]} />;
}
