import { useEffect, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import { getItems } from "../../services/queries";

import ProductModal from "../ProductModal/ProductModal";
import ProductCard from "../ProductCard/ProductCard";
import DeleteCardModal from "../DeleteCardModal/DeleteCardModal";

import { FaPlus } from "react-icons/fa";

import "./Main.scss";

export default function Main() {
  const [modalType, setModalType] = useState(null);
  const [delProduct, setDelProduct] = useState(false);
  const [items, setItems] = useState([]);
  const [selectedCategoryId, setSelectedCategoryId] = useState(() => {
    const cid = sessionStorage.getItem('categoryId');
    return cid && cid !== 'null' ? cid : null;
  });
  const location = useLocation();
  const { id } = useParams();
  const paramId = id && id !== "null" ? id : null;
  const stored = sessionStorage.getItem("id");
  const storedId = stored && stored !== "null" ? stored : null;
  const restaurantId = paramId || storedId;

  // Kategoriya tanlanganda event orqali yangilaymiz
  useEffect(() => {
    const handler = (e) => {
      setSelectedCategoryId(e?.detail || sessionStorage.getItem('categoryId'));
    };
    window.addEventListener('categorySelected', handler);
    return () => window.removeEventListener('categorySelected', handler);
  }, []);

  // Refreshda URL query (?category) dan tiklash
  useEffect(() => {
    const sp = new URLSearchParams(location.search);
    const q = sp.get('category');
    if (q) {
      setSelectedCategoryId(q);
      sessionStorage.setItem('categoryId', String(q));
    }
  }, [location.search]);

  useEffect(() => {
    const fetchItems = async () => {
      if (!restaurantId || !selectedCategoryId) {
        setItems([]);
        return;
      }
      try {
        const data = await getItems(restaurantId, selectedCategoryId);
        setItems(data || []);
      } catch (e) {
        setItems([]);
      }
    };
    fetchItems();
  }, [restaurantId, selectedCategoryId]);

  return (
    <div className="wrapper">
      {modalType && (
        <ProductModal
          title={modalType === "edit" ? "Taomni tahrirlash" : "Taomni qo‘shish"}
          setShowModal={() => setModalType(null)}
        />
      )}

      {delProduct && <DeleteCardModal onClose={() => setDelProduct(false)} />}

      {/* <div className="item">
          <div className="box">
            <h2>Taomlar</h2>
            <p>Sevimli taomlaringizni eng mashhur joylardan toping</p>
          </div>
          <button onClick={() => setModalType("add")}>
            <FaPlus />
          </button>
        </div> */}

      <div className="cards">
        {items.length === 0 ? (
          <div style={{
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
            padding: '30px 0',
            color: '#6b7280'
          }}>
            <div style={{
              width: 80,
              height: 80,
              borderRadius: '50%',
              background: '#f3f4f6',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 28,
            }}>🍽️</div>
            <div style={{ fontWeight: 700, color: '#111827' }}>Hozircha taomlar yo‘q</div>
            <div>Bu kategoriyada hali mahsulot qo‘shilmagan.</div>
          </div>
        ) : (
          items.map((it) => (
            <ProductCard
              key={it.id}
              setShowModal={() => setModalType("edit")}
              setDelProduct={setDelProduct}
              title={it.name}
              description={it.description}
              price={it.price}
              time={it.preparation_time}
              rating={it.rating}
              image={it.image}
            />
          ))
        )}
      </div>
    </div>
  );
}
