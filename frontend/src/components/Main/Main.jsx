import { useEffect, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import { getItems, getAllRestaurantItems } from "../../services/queries";

import ProductModal from "../ProductModal/ProductModal";
import ProductCard from "../ProductCard/ProductCard";
import DeleteCardModal from "../DeleteCardModal/DeleteCardModal";

import { FaPlus } from "react-icons/fa";

import "./Main.scss";

export default function Main() {
  const { id } = useParams();
  const location = useLocation();
  const [modalType, setModalType] = useState(null);
  const [delProduct, setDelProduct] = useState(false);
  const [items, setItems] = useState([]);

  // URL'dan ma'lumotlarni olish
  const paramId = id && id !== "null" ? id : null;
  const storedId = sessionStorage.getItem("id");
  const restaurantId = paramId || (storedId !== "null" ? storedId : null);

  const [selectedCategoryId, setSelectedCategoryId] = useState(() => {
    const sp = new URLSearchParams(window.location.search);
    const q = sp.get('category');
    return q && q !== 'null' ? q : null;
  });

  // Kategoriya tanlanganda event orqali yangilaymiz
  useEffect(() => {
    const handler = (e) => {
      setSelectedCategoryId(e?.detail || null);
    };
    window.addEventListener('categorySelected', handler);
    return () => window.removeEventListener('categorySelected', handler);
  }, []);

  // Refreshda URL query (?category) dan tiklash
  useEffect(() => {
    const sp = new URLSearchParams(location.search);
    const q = sp.get('category');
    setSelectedCategoryId(q || null);
  }, [location.search]);
  useEffect(() => {
    const fetchItems = async () => {
      console.log("Fetching items for restaurant:", restaurantId, "Category:", selectedCategoryId);
      if (!restaurantId || restaurantId === 'null') {
        setItems([]);
        return;
      }
      try {
        let data;
        if (selectedCategoryId && selectedCategoryId !== 'null') {
          data = await getItems(restaurantId, selectedCategoryId);
        } else {
          data = await getAllRestaurantItems(restaurantId);
        }
        console.log("Fetched data:", data);
        setItems(Array.isArray(data) ? data : (data?.results || []));
      } catch (e) {
        console.error("Taomlarni yuklashda xatolik:", e);
        setItems([]);
      }
    };
    fetchItems();
  }, [restaurantId, selectedCategoryId, id]);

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
            <div>Bu yerda hali mahsulot qo‘shilmagan.</div>
            {/* Debug info - only if needed */}
            {/* <div style={{ fontSize: '10px' }}>ID: {restaurantId}</div> */}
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
