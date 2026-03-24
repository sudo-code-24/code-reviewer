/**
 * Returns paths whose full relative path matches the query (substring, case-insensitive).
 * Sorts by earlier match position, then shorter path.
 */
export function matchPathsForQuery(
  paths: readonly string[],
  query: string,
  limit = 80
): string[] {
  const q = query.trim().toLowerCase();
  if (!q) return [];

  const matches = paths.filter((p) => p.toLowerCase().includes(q));
  matches.sort((a, b) => {
    const ai = a.toLowerCase().indexOf(q);
    const bi = b.toLowerCase().indexOf(q);
    if (ai !== bi) return ai - bi;
    return a.length - b.length;
  });
  return matches.slice(0, limit);
}
