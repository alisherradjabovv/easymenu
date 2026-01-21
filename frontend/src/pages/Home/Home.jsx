import Category from "../../components/Category/Category";
import Main from "../../components/Main/Main";
import Footer from "../../components/Footer/Footer";
import Header from "../../components/Header/Header";
import Landing from "../../components/Landing/Landing";
import { useEffect } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";

export default function Home() {
  const location = useLocation();
  const navigate = useNavigate();
  const { id } = useParams();

  useEffect(() => {
    const validParamId = id && id !== "null" ? id : null;
    if (validParamId) {
      const currentStoredId = sessionStorage.getItem("id");
      const sp = new URLSearchParams(location.search);
      const categoryInUrl = sp.get("category");

      if (currentStoredId !== validParamId) {
        sessionStorage.setItem("id", validParamId);
        sessionStorage.removeItem("categoryId");
      } else if (!categoryInUrl) {
        // Agar bir xil restoran bo'lsa ham, lekin URLda kategoriya bo'lmasa - hamma narsani ko'rsatish
        sessionStorage.removeItem("categoryId");
      }
    }
  }, [id, location.search]);

  useEffect(() => {
    const rawStoredId = sessionStorage.getItem("id");
    const storedId = rawStoredId && rawStoredId !== "null" ? rawStoredId : null;

    // Only redirect if we are specifically wanting to go to a restaurant 
    // but the URL is incomplete/missing the ID, OR if we are on a different restaurant page
    if (location.pathname.startsWith("/restaurants")) {
      const homePath = `/restaurants/${storedId}`;
      if (storedId && location.pathname !== homePath) {
        navigate(homePath, { replace: true });
      }
    }
  }, [location.pathname, navigate]);

  // Determine effective ID
  const paramId = id && id !== "null" ? id : null;
  const storedId = sessionStorage.getItem("id");
  const effectiveId = paramId || (storedId && storedId !== "null" ? storedId : null);

  // Validate UUID format
  const isUUID = (str) => /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(str);

  // If no ID is found OR the ID is not a valid UUID (e.g. "2"), show Landing Page
  if (!effectiveId || !isUUID(effectiveId)) {
    return <Landing />;
  }

  // Otherwise show Restaurant Menu View
  return (
    <>
      <Header />
      <Category />
      <Main />
      <Footer />
    </>
  );
}
