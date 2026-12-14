export interface SearchableSport {
  slug: string;
  name: string;
  category: string;
  isActive: boolean;
}

/** Keep active-sport filtering and search semantics identical on web and Android. */
export function filterActiveSports<T extends SearchableSport>(
  sports: readonly T[],
  query: string,
): T[] {
  const normalizedQuery = query.trim().toLowerCase();
  return sports.filter((sport) => {
    if (!sport.isActive) return false;
    if (!normalizedQuery) return true;

    const searchableText = `${sport.name} ${sport.slug} ${sport.category}`.toLowerCase();
    return searchableText.includes(normalizedQuery);
  });
}
