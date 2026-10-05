import styled from "styled-components";
import { FaHome } from "react-icons/fa";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import Button from "../ui/Button";

type Prop = {
  pageName: string;
};

const Wishlist_HistoryNavbar = ({ pageName }: Prop) => {
  const { user } = useAuth();

  const navigate = useNavigate();

  const getGreeting = () => {
    const hours = new Date().getHours();

    if (hours < 12) {
      return "Morning";
    } else if (hours < 17) {
      return "Afternoon";
    } else {
      return "Evening";
    }
  };

  return (
    <Container>
      <Greetings>
        <Greet>Good {getGreeting()}</Greet>
        <Name>{user?.username ?? "Guest"}</Name>
      </Greetings>
      <Header>{pageName}</Header>
      <Button title="Go Home" onClick={() => navigate("/products/shop")}>
        <FaHomeStyled />
      </Button>
    </Container>
  );
};

export default Wishlist_HistoryNavbar;

const Container = styled.div`
  /* background-color: white; */
  backdrop-filter: blur(30px);
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 10px 30px;

  position: sticky;
  top: 0;
`;

const Greetings = styled.span``;

const Greet = styled.p`
  color: gray;
  font-size: 14px;
  margin: 0;
  padding: 0;
`;

const Name = styled.p`
  font-size: 28px;
  font-weight: 600;
  margin: 0;
  padding: 0;

  &::first-letter {
    text-transform: uppercase;
  }
`;

const Header = styled.p`
  font-weight: 800;
  font-size: 30px;
  text-transform: uppercase;
  margin: auto;
`;

const FaHomeStyled = styled(FaHome)`
  font-size: 22px;
`;
