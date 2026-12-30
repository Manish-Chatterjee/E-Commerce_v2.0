import { useEffect, useRef, useState } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import styled from "styled-components";
import ProductsCard from "./ProductsCard";
import type { Product } from "../types/product";

type VirtualizedProductsGridProps = {
  products: Product[];
  onAddToCart: () => void;
};

const VirtualizedProductsGrid = ({
  products,
  onAddToCart,
}: VirtualizedProductsGridProps) => {
  const parentRef = useRef<HTMLDivElement>(null);
  const [columns, setColumns] = useState(1);

  // Calculate columns based on available container width
  useEffect(() => {
    const container = parentRef.current;
    if (!container) return;

    const observer = new ResizeObserver(([entry]) => {
      const width = entry.contentRect.width;
      const calculatedColumns = Math.max(
        1,
        Math.floor((width + 24) / (250 + 24)),
      );

      setColumns(calculatedColumns);
    });

    observer.observe(container);

    return () => observer.disconnect();
  }, []);

  // Group products into rows
  const rows = Math.ceil(products.length / columns);

  const rowVirtualizer = useVirtualizer({
    count: rows,
    getScrollElement: () => parentRef.current,
    estimateSize: () => 420,
    overscan: 2,
  });

  console.log("Products:", products.length);
console.log("Columns:", columns);
console.log("Rows:", rows);
console.log("Virtual items:", rowVirtualizer.getVirtualItems());
console.log("Total virtual height:", rowVirtualizer.getTotalSize());

  return (
    <VirtualizedContainer ref={parentRef}>
      <VirtualizedContent
        style={{
          height: `${rowVirtualizer.getTotalSize()}px`,
        }}
      >
        {rowVirtualizer.getVirtualItems().map((virtualRow) => {
          const startIndex = virtualRow.index * columns;
          const rowProducts = products.slice(startIndex, startIndex + columns);

          return (
            <ProductRow
              key={virtualRow.key}
              data-index={virtualRow.index}
              ref={rowVirtualizer.measureElement}
              style={{
                transform: `translateY(${virtualRow.start}px)`,
                gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
              }}
            >
              {rowProducts.map((item) => (
                <ProductsCard
                  key={item.id}
                  items={item}
                  onAddToCart={onAddToCart}
                  disabled={!item.stockAvailability}
                />
              ))}
            </ProductRow>
          );
        })}
      </VirtualizedContent>
    </VirtualizedContainer>
  );
};

export default VirtualizedProductsGrid;

const VirtualizedContainer = styled.div`
  height: 75vh;
  overflow-y: auto;
  overflow-x: hidden;
  padding: 20px;
`;

const VirtualizedContent = styled.div`
  position: relative;
  width: 100%;
`;

const ProductRow = styled.div`
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  display: grid;
  gap: 24px;
  padding-bottom: 24px;
`;
