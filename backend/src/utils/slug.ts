export function makeSlug(input: string, fallbackPrefix = 'item'): string {
  const cleaned = input
    .toString()
    .trim()
    .toLowerCase()
    .replace(/[\u064B-\u065F]/g, '') // strip Arabic diacritics
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '');

  if (!cleaned) {
    return `${fallbackPrefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  }
  return cleaned;
}

export function uniqueSlug(base: string, existing: Set<string>): string {
  let candidate = makeSlug(base);
  if (!existing.has(candidate)) {
    existing.add(candidate);
    return candidate;
  }
  let i = 2;
  while (existing.has(`${candidate}-${i}`)) {
    i++;
  }
  const finalSlug = `${candidate}-${i}`;
  existing.add(finalSlug);
  return finalSlug;
}
