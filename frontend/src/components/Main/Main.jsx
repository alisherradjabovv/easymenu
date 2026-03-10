import { useEffect, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import { getItems, getAllRestaurantItems } from "../../services/queries";

import ProductModal from "../ProductModal/ProductModal";
import ProductCard from "../ProductCard/ProductCard";
import DeleteCardModal from "../DeleteCardModal/DeleteCardModal";
import FavoritesModal from "../FavoritesModal/FavoritesModal";
import { useStore } from "../../store/index.store";
import { FaPlus } from "react-icons/fa";
import { FaHeart, FaRegHeart } from "react-icons/fa6";

import "./Main.scss";

export default function Main() {
  const { id } = useParams();
  const location = useLocation();
  const [modalType, setModalType] = useState(null);
  const [delProduct, setDelProduct] = useState(false);
  const [items, setItems] = useState([]);

  // Pagination state
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loading, setLoading] = useState(false);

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

  const { searchQuery, activeView, favorites, setActiveView } = useStore();
  const [allRestaurantItems, setAllRestaurantItems] = useState([]);

  // Barcha ovqatlarni faqat sevimlilar uchun bir marta yuklab olamiz (kichik hajm bo'lishi kutiladi)
  useEffect(() => {
    if (restaurantId && restaurantId !== 'null') {
      // Sevimlilar uchun barcha ovqatlarni yuklab olamiz (max 1000 ta)
      getAllRestaurantItems(restaurantId, 1, "", 1000).then(data => {
        setAllRestaurantItems(Array.isArray(data) ? data : (data?.results || []));
      });
    }
  }, [restaurantId]);

  // Reset pagination when category, restaurant or search changes
  useEffect(() => {
    setItems([]);
    setPage(1);
    setHasMore(true);
  }, [restaurantId, selectedCategoryId, searchQuery]);

  useEffect(() => {
    const fetchItems = async () => {
      if (!restaurantId || restaurantId === 'null' || loading) return;

      setLoading(true);
      try {
        let response;
        if (searchQuery) {
          response = await getAllRestaurantItems(restaurantId, page, searchQuery);
        } else if (selectedCategoryId && selectedCategoryId !== 'null') {
          response = await getItems(restaurantId, selectedCategoryId, page);
        } else {
          response = await getAllRestaurantItems(restaurantId, page);
        }

        const newItems = Array.isArray(response) ? response : (response.results || []);
        setItems(prev => page === 1 ? newItems : [...prev, ...newItems]);
        // next field indicates more pages
        const hasNext = response?.next !== undefined ? !!response.next : false;
        setHasMore(hasNext);
      } catch (e) {
        console.error("Taomlarni yuklashda xatolik:", e);
        setHasMore(false);
      } finally {
        setLoading(false);
      }
    };

    fetchItems();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [restaurantId, selectedCategoryId, searchQuery, page]);

  // Infinite Scroll Intersection Observer
  useEffect(() => {
    if (!hasMore) return;

    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting && !loading) {
          setPage(prev => prev + 1);
        }
      },
      { rootMargin: '200px' }
    );

    const target = document.querySelector("#scroll-trigger");
    if (target) observer.observe(target);

    return () => {
      if (target) observer.unobserve(target);
    };
  }, [hasMore, loading]);

  return (
    <div className="wrapper">
      {modalType && (
        <ProductModal
          title={modalType === "edit" ? "Taomni tahrirlash" : "Taomni qo‘shish"}
          setShowModal={() => setModalType(null)}
        />
      )}

      {delProduct && <DeleteCardModal onClose={() => setDelProduct(false)} />}

      {activeView === 'favorites' && (
        <FavoritesModal
          allItems={allRestaurantItems}
          favorites={favorites}
          setModalType={setModalType}
          setDelProduct={setDelProduct}
        />
      )}

      <div className={`cards ${activeView === 'favorites' ? 'hidden' : ''}`}>
        {items.length === 0 && !loading ? (
          <div style={{
            width: '100%',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '10px',
            padding: '40px 0',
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
            }}>🔍</div>
            <div style={{ fontWeight: 700, color: '#111827' }}>
              Taom topilmadi
            </div>
            <div>
              Qidiruvingiz bo‘yicha natijalar yo‘q.
            </div>
          </div>
        ) : (
          <>
            {items.map((it) => (
              <ProductCard
                key={it.id}
                setShowModal={() => setModalType("edit")}
                setDelProduct={setDelProduct}
                item={it}
              />
            ))}
            <div id="scroll-trigger" style={{ height: '20px', width: '100%' }}></div>
          </>
        )}

        {loading && (
          <div style={{ width: '100%', textAlign: 'center', padding: '20px' }}>
            Yuklanmoqda...
          </div>
        )}
      </div>

      {/* Favorites Heart Icon in Header */}
      <div
        className="header-favorite-btn"
        onClick={() => setActiveView('favorites')}
        title="Sevimlilar"
      >
        {activeView === 'favorites' ? <FaHeart color="#ef4444" size={24} /> : <FaRegHeart size={24} />}
      </div>
    </div>
  );
}
