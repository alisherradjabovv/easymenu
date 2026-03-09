import { useEffect, useState, useRef } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { resolveQR, incrementRestaurantView } from "../../services/queries";
import { useStore } from "../../store/index.store";
import Category from "../../components/Category/Category";
import Main from "../../components/Main/Main";
import Footer from "../../components/Footer/Footer";
import Header from "../../components/Header/Header";
import Landing from "../../components/Landing/Landing";
import Loader from "../../components/Loader/Loader";

export default function Home() {
  const location = useLocation();
  const navigate = useNavigate();
  const { id, code } = useParams();
  const setSearchQuery = useStore((state) => state.setSearchQuery);
  const [loading, setLoading] = useState(!!code);
  const [error, setError] = useState(null);
  const [restaurantId, setRestaurantId] = useState(sessionStorage.getItem("id") || null);
  const hasCountedView = useRef(false);

  // Sync id param to sessionStorage and state
  useEffect(() => {
    const validParamId = id && id !== "null" ? id : null;
    if (validParamId) {
      const currentStoredId = sessionStorage.getItem("id");
      const sp = new URLSearchParams(location.search);
      const categoryInUrl = sp.get("category");

      if (currentStoredId !== validParamId) {
        sessionStorage.setItem("id", validParamId);
        sessionStorage.removeItem("categoryId");
        setSearchQuery("");
        setRestaurantId(validParamId);
      } else if (!categoryInUrl) {
        sessionStorage.removeItem("categoryId");
      }
    }
  }, [id, location.search, setSearchQuery]);

  // QR Code Resolution (Universal QR)
  useEffect(() => {
    const handleIdentify = async () => {
      if (code) {
        setLoading(true);
        try {
          const data = await resolveQR(code);
          sessionStorage.setItem("id", data.id);
          if (data.table_num) {
            sessionStorage.setItem("table", data.table_num);
          }
          setRestaurantId(data.id);
          setError(null);
        } catch (err) {
          console.error("QR Resolve failed:", err);
          setError("Ushbu QR kod faol emas yoki ulanmagan.");
        } finally {
          setLoading(false);
        }
      }
    };

    handleIdentify();
  }, [code]);

  // View Counter Logic
  useEffect(() => {
    if (restaurantId && restaurantId !== "null" && !hasCountedView.current) {
      const storageKey = `viewed_${restaurantId}`;
      const hasViewedBefore = localStorage.getItem(storageKey);

      if (!hasViewedBefore) {
        incrementRestaurantView(restaurantId);
        localStorage.setItem(storageKey, "true");
      }

      hasCountedView.current = true;
    }
  }, [restaurantId]);

  if (loading) return <Loader />;

  if (error) {
    return (
      <div style={{ height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column' }}>
        <h2 style={{ color: '#ff4d4d' }}>❌ Xatolik</h2>
        <p>{error}</p>
        <button onClick={() => navigate('/')} style={{ marginTop: '20px', padding: '10px 20px', background: '#333', color: '#fff', border: 'none', borderRadius: '8px' }}>
          Bosh sahifaga qaytish
        </button>
      </div>
    );
  }

  if (!restaurantId || restaurantId === "null") {
    return <Landing />;
  }

  return (
    <>
      <Header />
      <Category />
      <Main />
      <Footer />
    </>
  );
}
