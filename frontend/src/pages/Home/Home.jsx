import Category from "../../components/Category/Category";
import Main from "../../components/Main/Main";
import Footer from "../../components/Footer/Footer";
import Header from "../../components/Header/Header";
import Landing from "../../components/Landing/Landing";
import Loader from "../../components/Loader/Loader";
import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { resolveQR } from "../../services/queries";

export default function Home() {
  const location = useLocation();
  const navigate = useNavigate();
  const { id, code } = useParams();
  const [loading, setLoading] = useState(!!code); // Only loading if code needs resolution
  const [error, setError] = useState(null);
  const [restaurantId, setRestaurantId] = useState(() => {
    // Initialize with URL param or sessionStorage
    const validParamId = id && id !== "null" ? id : null;
    if (validParamId) {
      sessionStorage.setItem("id", validParamId);
      sessionStorage.removeItem("categoryId");
      return validParamId;
    }
    return sessionStorage.getItem("id");
  });

  useEffect(() => {
    const handleIdentify = async () => {
      // Only needed for code (Universal QR) resolution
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
