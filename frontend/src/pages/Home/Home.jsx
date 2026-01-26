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
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const handleIdentify = async () => {
      // 1. Agar code bo'lsa (Universal QR), unga tegishli restaurant_id ni olamiz
      if (code) {
        setLoading(true);
        try {
          const data = await resolveQR(code);
          sessionStorage.setItem("id", data.id);
          if (data.table_num) {
            sessionStorage.setItem("table", data.table_num);
          }
          setError(null);
        } catch (err) {
          console.error("QR Resolve failed:", err);
          setError("Ushbu QR kod faol emas yoki ulanmagan.");
        } finally {
          setLoading(false);
        }
        return;
      }

      // 2. Agar id bo'lsa (Direct UUID Link), uni saqlaymiz
      const validParamId = id && id !== "null" ? id : null;
      if (validParamId) {
        const currentStoredId = sessionStorage.getItem("id");
        if (currentStoredId !== validParamId) {
          sessionStorage.setItem("id", validParamId);
          sessionStorage.removeItem("categoryId");
        }
      }
    };

    handleIdentify();
  }, [id, code]);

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

  const currentId = sessionStorage.getItem("id");
  if (!currentId || currentId === "null") {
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
