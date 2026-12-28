export const getTotalPages = (totalItems: number, pageSize: number): number => {
  if (pageSize <= 0) return 1;

  return Math.max(1, Math.ceil(totalItems / pageSize));
};

export const paginateItems = <T>(
  items: T[],
  currentPage: number,
  pageSize: number,
): T[] => {
  if (pageSize <= 0) return [];

  const startIndex = (currentPage - 1) * pageSize;
  const endIndex = startIndex + pageSize;

  return items.slice(startIndex, endIndex);
};


// - getTotalPages() calculates how many pages are required.
// - paginateItems() extracts products belonging to the selected page.
// - Generic TypeScript <T> allows you to reuse these functions for products, orders, users, etc.