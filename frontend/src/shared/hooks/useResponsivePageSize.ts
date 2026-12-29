import { useEffect, useState } from "react";

const CARD_WIDTH = 250;
const GRID_GAP = 24;
const ROWS_PER_PAGE = 3;

const useResponsivePageSize = () => {
  const [columns, setColumns] = useState(1);

  useEffect(() => {
    const calculateColumns = () => {
      const availableWidth = window.innerWidth - 40;

      const calculatedColumns = Math.max(
        1,
        Math.floor((availableWidth + GRID_GAP) / (CARD_WIDTH + GRID_GAP)),
      );

      setColumns(calculatedColumns);
    };

    calculateColumns();

    window.addEventListener("resize", calculateColumns);

    return () => {
      window.removeEventListener("resize", calculateColumns);
    };
  }, []);

  return columns * ROWS_PER_PAGE;
};

export default useResponsivePageSize;
