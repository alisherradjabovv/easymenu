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
    const validParamId = id && id !== "null" ? id : null;
    if (validParamId) {
      sessionStorage.setItem("id", validParamId);
    }
  }, []);

  useEffect(() => {
    const rawStoredId = sessionStorage.getItem("id");
    const storedId = rawStoredId && rawStoredId !== "null" ? rawStoredId : null;
    const homePath = `/restaurants/${storedId}`;

    if (
      storedId && (!location.pathname.startsWith("/restaurants") ||
      location.pathname !== homePath)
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
