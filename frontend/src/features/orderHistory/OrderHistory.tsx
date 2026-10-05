import styled from "styled-components";
import ProductCard from "./components/ProductCard";
import Button from "../../shared/components/ui/Button";
import { useEffect, useState } from "react";
import type { Order } from "./types/OrderTypes";
import { useDataMode } from "@/shared/context/DataMode_Context/useDataMode";
import { getOrderHistoryService } from "./services/orderHistoryServices";
import Wishlist_HistoryNavbar from "@/shared/components/section/Wishlist_HistoryNavbar";

const OrderHistory = () => {
  const [orders, setOrders] = useState<Order[]>([]);
  const [filteredOpt, setFilteredOpt] = useState<string>("");

  const { mode } = useDataMode();

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const getService = getOrderHistoryService(mode);
        const data = await getService.getOrders();

        setOrders(data);
      } catch (error) {
        console.error("Error fetching orders:", error);
      }
    };

    fetchOrders();
  }, [mode]);

  return (
    <>
      <Wishlist_HistoryNavbar pageName="order history" />

      <hr />

      <ProductContainer>
        {/* {orders.length !== 0 && (
          <StatusContainer>
            <ButtonSidebar onClick={() => setFilteredOpt("")}>
              All <Number>3</Number>
            </ButtonSidebar>
            {orders?.map((items) => {
              return (<ButtonSidebar onClick={() => setFilteredOpt(items.status)}>
                 {items.status}<Number>2</Number>
              </ButtonSidebar>
              )
            })}
          </StatusContainer>
        )} */}
        {orders.length !== 0 && (
          <StatusContainer>
            <ButtonSidebar onClick={() => setFilteredOpt("")}>
              All <Number>{orders.length}</Number>
            </ButtonSidebar>

            {[...new Set(orders.map((item) => item.status))].map((status) => (
              <ButtonSidebar
                key={status}
                onClick={() => setFilteredOpt(status)}
              >
                {status}
                <Number>
                  {orders.filter((item) => item.status === status).length}
                </Number>
              </ButtonSidebar>
            ))}
          </StatusContainer>
        )}

        <ProductCard orders={orders} filteredOpt={filteredOpt} />
      </ProductContainer>
    </>
  );
};

export default OrderHistory;

const StatusContainer = styled.div`
  /* border: 2px dotted gray; */
  display: flex;
  flex-direction: column;
  gap: 15px;
  flex: 1;
  align-items: start;
`;

const Number = styled.div`
  background-color: #e0e0e0;
  color: black;
  border-radius: 100px;
  display: inline-block;
  width: 15px;
  height: 15px;
  padding: 15px;

  display: flex;
  align-items: center;
  justify-content: center;
`;

const ProductContainer = styled.div`
  /* border: 2px dashed red; */
  display: flex;
`;

const ButtonSidebar = styled(Button)`
  width: fit-content;
  margin-left: 20px;
`;
