import Category from "../../components/Category/Category";
import Main from "../../components/Main/Main";
import Footer from "../../components/Footer/Footer";
import Header from "../../components/Header/Header";
import { useEffect } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

export default function Home() {
  const location = useLocation();
  const navigate = useNavigate();
  const { id } = useParams();

  useEffect(() => {
    if (!sessionStorage.getItem("id")) {
      sessionStorage.setItem("id", id);
    }
  }, []);

  useEffect(() => {
    const storedId = sessionStorage.getItem("id");
    const homePath = `/restaurants/${storedId}`;

    if (
      !location.pathname.startsWith("/restaurants") ||
      location.pathname !== homePath
    ) {
      navigate(homePath, { replace: true });
    }
  }, [location.pathname, navigate]);

  return (
    <>
      <Header />
      <Category />
      <Main />
      <Footer />
    </>
  );
}
