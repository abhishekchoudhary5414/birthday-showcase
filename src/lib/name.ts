export function toCapitalizedName(value: unknown, fallback = 'Birthday Star'): string {
  const source = String(value ?? '').trim().replace(/\s+/g, ' ');
  if (!source) return fallback;

  return source
    .toLocaleLowerCase()
    .replace(/(^|[\s'’-])([a-z])/g, (_match, separator: string, letter: string) => `${separator}${letter.toUpperCase()}`);
}
