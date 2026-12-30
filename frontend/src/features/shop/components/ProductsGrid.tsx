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
import { getProductsPage } from "../api/shopApi";
import type { PageResponse } from "../types/pageResponse";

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

  const [serverData, setServerData] = useState<PageResponse<Product> | null>(
    null,
  );

  // const [serverPage, setServerPage] = useState(0);
  const [serverPagination, setServerPagination] = useState({
    page: 0,
    searchQuery: "",
  });

  const serverPage =
    serverPagination.searchQuery === searchQuery ? serverPagination.page : 0;

  const [manualServerPageSize, setManualServerPageSize] = useState<
    number | null
  >(null);

  const { mode } = useDataMode();

  const responsivePageSize = useResponsivePageSize();
  const serverPageSize = manualServerPageSize ?? responsivePageSize;

  // getting from db through sb (or) local storage
  // useEffect(() => {
  //   const fetchProducts = async () => {
  //     setLoading(true);

  //     try {
  //       const shopService = getShopService(mode);
  //       const products = await shopService.getAllProducts();

  //       setProducts(products);
  //     } catch (error) {
  //       console.log(error);
  //     } finally {
  //       setLoading(false);
  //     }
  //   };

  //   fetchProducts();
  // }, [mode]);

  // useEffect(() => {
  //   const fetchProducts = async () => {
  //     setLoading(true);

  //     try {
  //       if (mode === "fullstack") {
  //         const response = await getProductsPage(serverPage, serverPageSize);

  //         console.log("API response:", response);
  //         console.log("Product content:", response.content);

  //         setServerData(response);
  //       } else {
  //         const shopService = getShopService(mode);
  //         const response = await shopService.getAllProducts();

  //         setProducts(response);
  //       }
  //     } catch (error) {
  //       console.error("Failed to fetch products:", error);
  //     } finally {
  //       setLoading(false);
  //     }
  //   };

  //   fetchProducts();
  // }, [mode, serverPage, serverPageSize]);

  // fetching data from backend using pagination
  useEffect(() => {
    if (mode !== "fullstack") return;

    const fetchProducts = async () => {
      setLoading(true);

      try {
        const response = await getProductsPage(
          serverPage,
          serverPageSize,
          searchQuery,
        );

        setServerData(response);
      } catch (error) {
        console.error("Failed to fetch products:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [mode, serverPage, serverPageSize, searchQuery]);

  // local json fetching
  useEffect(() => {
    if (mode !== "frontend") return;

    const fetchProducts = async () => {
      setLoading(true);

      try {
        const shopService = getShopService(mode);
        const response = await shopService.getAllProducts();

        setProducts(response);
      } catch (error) {
        console.error("Failed to fetch local products:", error);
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

  const displayedProducts =
    mode === "fullstack" ? (serverData?.content ?? []) : paginatedItems;

  const displayedTotalItems =
    mode === "fullstack" ? (serverData?.totalElements ?? 0) : totalItems;

  const displayedCurrentPage =
    mode === "fullstack" ? (serverData?.number ?? 0) + 1 : currentPage;

  const displayedTotalPages =
    mode === "fullstack" ? (serverData?.totalPages ?? 0) : totalPages;

  const displayedPageSize = mode === "fullstack" ? serverPageSize : pageSize;

  const handleServerPageChange = (page: number) => {
    setServerPagination({
      page: page - 1,
      searchQuery,
    });
  };

  const handleServerPageSizeChange = (size: number) => {
    setManualServerPageSize(size);
    setServerPagination({
      page: 0,
      searchQuery,
    });
  };

  console.log("Server data:", serverData);
  console.log("Displayed products:", displayedProducts);

  if (loading) {
    return <Loading />;
  }

  return (
    <>
      {displayedProducts.length > 0 ? (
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
            products={displayedProducts}
            onAddToCart={onAddToCart}
          />

          <Pagination
            currentPage={displayedCurrentPage}
            totalPages={displayedTotalPages}
            totalItems={displayedTotalItems}
            pageSize={displayedPageSize}
            onPageChange={
              mode === "fullstack" ? handleServerPageChange : handlePageChange
            }
            onPageSizeChange={
              mode === "fullstack"
                ? handleServerPageSizeChange
                : handlePageSizeChange
            }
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
