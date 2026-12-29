// Pagination controls how many products belong to the current page.

import { useMemo, useState } from "react";
import { getTotalPages, paginateItems } from "../utils/paginationUtils";

type UseClientPaginationProps<T> = {
  items: T[];
  initialPageSize?: number;
  resetKey?: string;
};

const useClientPagination = <T>({
  items,
  initialPageSize = 12,
  //   resetKey,
}: UseClientPaginationProps<T>) => {
  const [currentPage, setCurrentPage] = useState(1);
  // const [pageSize, setPageSize] = useState(initialPageSize);
  const [manualPageSize, setManualPageSize] = useState<number | null>(null);
  const pageSize = manualPageSize ?? initialPageSize;

  const totalItems = items.length;

  const totalPages = useMemo(
    () => getTotalPages(totalItems, pageSize),
    [totalItems, pageSize],
  );

  // Derive a valid page without updating state in an effect
  const validCurrentPage = Math.min(currentPage, totalPages);

  const paginatedItems = useMemo(
    () => paginateItems(items, validCurrentPage, pageSize),
    [items, validCurrentPage, pageSize],
  );

  //   // Reset pagination when the search/filter changes
  //   useEffect(() => {
  //     setCurrentPage(1);
  //   }, [resetKey]);

  //   // Handle cases where the dataset becomes smaller
  //   useEffect(() => {
  //     if (currentPage > totalPages) {
  //       setCurrentPage(totalPages);
  //     }
  //   }, [currentPage, totalPages]);

  const handlePageChange = (page: number) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const handlePageSizeChange = (size: number) => {
    if (size > 0) {
      // setPageSize(size);
      setManualPageSize(size);
      setCurrentPage(1);
    }
  };

  return {
    currentPage: validCurrentPage,
    pageSize,
    totalItems,
    totalPages,
    paginatedItems,
    handlePageChange,
    handlePageSizeChange,
  };
};

export default useClientPagination;

// A few important concepts:
// - useState maintains the current page and page size.
// - useMemo avoids recalculating page data unless its dependencies change.
// - resetKey lets us reset pagination when the search query changes.
// - The second useEffect prevents the current page from becoming invalid when the dataset shrinks.
// We use unknown[] for the input because the hook is only concerned with array length and slicing, not product-specific properties.
