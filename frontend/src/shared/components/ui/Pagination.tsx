// This component will only display pagination controls. It won't fetch data or maintain its own page state.

import styled from "styled-components";

type PaginationProps = {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  pageSize: number;
  basePageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange: (size: number) => void;
};

const Pagination = ({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  basePageSize,
  onPageChange,
  onPageSizeChange,
}: PaginationProps) => {
  const startPage = Math.max(1, Math.min(currentPage - 2, totalPages - 4));

  const endPage = Math.min(totalPages, startPage + 4);

  const pages = Array.from(
    { length: endPage - startPage + 1 },
    (_, index) => startPage + index,
  );

  return (
    <PaginationContainer>
      <PageInfo>
        Showing{" "}
        {totalItems === 0
          ? 0
          : Math.min((currentPage - 1) * pageSize + 1, totalItems)}
        {" - "}
        {Math.min(currentPage * pageSize, totalItems)}
        {" of "}
        {totalItems} products
      </PageInfo>

      <Controls>
        <PageButton
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
        >
          Previous
        </PageButton>

        {pages.map((page) => (
          <PageButton
            key={page}
            $active={currentPage === page}
            onClick={() => onPageChange(page)}
            aria-current={currentPage === page ? "page" : undefined}
          >
            {page}
          </PageButton>
        ))}

        <PageButton
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
        >
          Next
        </PageButton>
      </Controls>

      <PageSize>
        <label htmlFor="page-size">Products per page:</label>

        <select
          id="page-size"
          value={pageSize}
          onChange={(e) => onPageSizeChange(Number(e.target.value))}
        >
          {[1, 2, 3].map((multiplier) => {
            const size = basePageSize * multiplier;

            return (
              <option key={size} value={size}>
                {size}
              </option>
            );
          })}
        </select>
      </PageSize>
    </PaginationContainer>
  );
};

export default Pagination;

const PaginationContainer = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  padding: 20px;
`;

const PageInfo = styled.p`
  font-size: 14px;
  color: gray;
`;

const Controls = styled.div`
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 6px;
`;

const PageButton = styled.button<{ $active?: boolean }>`
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 6px;
  background: ${({ $active }) => ($active ? "#111827" : "white")};
  color: ${({ $active }) => ($active ? "white" : "#111827")};
  cursor: pointer;

  &:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
`;

const PageSize = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;

  select {
    padding: 7px;
    border-radius: 6px;
    border: 1px solid #ddd;
  }
`;
