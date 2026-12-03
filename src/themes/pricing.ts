import themesData from '@/data/themes.json';

export interface ThemePricing {
  priceUsd: number;
  priceInr: number;
}

export function getThemePricing(slug: string, fallback: ThemePricing): ThemePricing {
  const configured = (themesData as unknown as Array<ThemePricing & { slug: string }>).find((theme) => theme.slug === slug);

  if (!configured) return fallback;

  return {
    priceUsd: Number.isFinite(configured.priceUsd) ? configured.priceUsd : fallback.priceUsd,
    priceInr: Number.isFinite(configured.priceInr) ? configured.priceInr : fallback.priceInr,
  };
}
