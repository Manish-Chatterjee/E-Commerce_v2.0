// import ProductsCard from "./ProductsCard";
import styled from "styled-components";
import { useOutletContext } from "react-router-dom";
import { useEffect, useMemo, useState } from "react";
import type { Product } from "../types/product";
import Loading from "@/features/loading/Loading";
import { useDataMode } from "@/shared/context/DataMode_Context/useDataMode";
import { getShopService } from "../services/shopService";

import useClientPagination from "@/shared/hooks/useClientPagination";
import Pagination from "@/shared/components/ui/Pagination";
import VirtualizedProductsGrid from "./VirtualizedProductsGrid";
import useResponsivePageSize from "@/shared/hooks/useResponsivePageSize";

type ProductsGridProps = {
  onAddToCart: () => void;
};

type ContextType = {
  searchQuery: string;
};

const ProductsGrid = ({ onAddToCart }: ProductsGridProps) => {
  const { searchQuery } = useOutletContext<ContextType>();

  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const { mode } = useDataMode();

  // getting from db through sb (or) local storage
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);

      try {
        const shopService = getShopService(mode);
        const products = await shopService.getAllProducts();

        setProducts(products);
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [mode]);

  // Filter products based on search query
  const filteredData = useMemo(
    () =>
      products.filter((item) =>
        item.productName.toLowerCase().includes(searchQuery.toLowerCase()),
      ),
    [products, searchQuery],
  );

  const responsivePageSize = useResponsivePageSize();

  // Client-side pagination
  const {
    currentPage,
    pageSize,
    totalItems,
    totalPages,
    paginatedItems,
    handlePageChange,
    handlePageSizeChange,
  } = useClientPagination<Product>({
    items: filteredData,
    initialPageSize: responsivePageSize,
    resetKey: searchQuery,
  });

  if (loading) {
    return <Loading />;
  }

  return (
    <>
      {filteredData.length > 0 ? (
        <>
          {/* <ProductCardsContainer>
            {paginatedItems.map((items) => (
              <ProductsCard
                key={items.id}
                items={items}
                onAddToCart={onAddToCart}
                disabled={!items.stockAvailability}
              />
            ))}
          </ProductCardsContainer> */}
          {/* the data is passed to the VirtualizedProductsGrid and displayed based on the paginated page's item */}
          <VirtualizedProductsGrid
            products={paginatedItems}
            onAddToCart={onAddToCart}
          />

          <Pagination
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            pageSize={pageSize}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
            basePageSize={responsivePageSize}
          />
        </>
      ) : (
        <NoProducts>No item found</NoProducts>
      )}
    </>
  );
};

export default ProductsGrid;

// const ProductCardsContainer = styled.div`
//   display: grid;
//   grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
//   gap: 24px;
//   padding: 20px;

//   justify-content: center;
//   align-items: center;
//   place-items: center;
// `;

const NoProducts = styled.p`
  padding: 30px;
  text-align: center;
`;
