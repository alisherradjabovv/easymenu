import { useState, useEffect } from "react";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import CategoryCard from "../../components/CategoryCard/CategoryCard";
import Header from "../../components/Header/Header";
import Footer from "../../components/Footer/Footer";
import ProductModal from "../../components/ProductModal/ProductModal";
import DeleteCardModal from "../../components/DeleteCardModal/DeleteCardModal";
import { CategoryAdd, CategoryEdit } from "../../constans/categories";
import { getCategories, createCategory, deleteCategory, updateCategory, getRestaurant } from "../../services/queries";
import { FaRegEye } from "react-icons/fa";
import "./Admin.scss";

export default function Admin({ setProducts }) {
  const [categories, setCategories] = useState([]);
  const [restaurant, setRestaurant] = useState(null);
  const [showAddCategory, setShowCategory] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);

  const navigate = useNavigate();

  const restaurantId = sessionStorage.getItem("id");
  const handleAddCategory = async (formData) => {
    try {
      const name = formData?.add;
      const image = formData?.image?.[0];
      if (!name) return;
      await createCategory(restaurantId, { name, image });
      setShowCategory(false);
      const updated = await getCategories(restaurantId);
      setCategories(updated || []);
    } catch (error) {
      toast.error("Kategoriya qo'shishda xato: " + (error.response?.data?.detail || error.message));
    }
  };

  const handleEditCategory = async (formData) => {
    try {
      if (!selectedCategoryId) return;
      const name = formData?.edit;
      const image = formData?.image?.[0];
      await updateCategory(restaurantId, selectedCategoryId, { name, image });
      setEditModal(false);
      setSelectedCategoryId(null);
      const updated = await getCategories(restaurantId);
      setCategories(updated || []);
    } catch (error) {
      toast.error("Kategoriyani tahrirlashda xato: " + (error.response?.data?.detail || error.message));
    }
  };

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const data = await getCategories(restaurantId);
        setCategories(data);
      } catch (error) {
        console.error(
          "Kategoriya olishda xato:",
          error.response?.data || error.message
        );
      }
    };

    const fetchRestaurantInfo = async () => {
      try {
        if (restaurantId) {
          const resData = await getRestaurant(restaurantId);
          setRestaurant(resData);
        }
      } catch (error) {
        console.error("Restoran ma'lumotlarini olishda xato:", error);
      }
    };

    fetchCategories();
    fetchRestaurantInfo();
  }, [restaurantId]);

  return (
    <>
      <Header />
      <div className="admin-container">
        {showAddCategory && (
          <ProductModal
            arr={CategoryAdd}
            title={"Categoriya Qo‘shish"}
            setShowModal={setShowCategory}
            onSubmit={handleAddCategory}
          />
        )}
        {editModal && (
          <ProductModal
            arr={CategoryEdit}
            title={"Categoriyani Tahrirlash"}
            setShowModal={() => {
              setEditModal(false);
              setSelectedCategoryId(null);
            }}
            onSubmit={handleEditCategory}
          />
        )}
        {deleteModal && (
          <DeleteCardModal
            title={"Kategoriyani o‘chirish"}
            onClose={() => setDeleteModal(false)}
            onConfirm={async () => {
              try {
                if (!selectedCategoryId) return;
                await deleteCategory(restaurantId, selectedCategoryId);
                setDeleteModal(false);
                const updated = await getCategories(restaurantId);
                setCategories(updated || []);
              } catch (e) {
                toast.error("Kategoriyani o'chirishda xato: " + (e.response?.data?.detail || e.message));
              }
            }}
          />
        )}

        <div className="head" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <h2>Categories</h2>
            {restaurant && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#6b7280', fontSize: '14px', marginTop: '5px' }}>
                <FaRegEye /> Restoran menyusi {restaurant.menu_views || 0} marta ko'rilgan
              </div>
            )}
          </div>
          <button className="plus" onClick={() => setShowCategory(true)}>
            + Qo‘shish
          </button>
        </div>

        <div className="cards">
          {categories.length > 0 ? (
            categories.map((cat) => (
              <CategoryCard
                key={cat.id}
                image={cat.image}
                title={cat.name}
                onEdit={() => {
                  setSelectedCategoryId(cat.id);
                  setEditModal(true);
                }}
                onDelete={() => {
                  setSelectedCategoryId(cat.id);
                  setDeleteModal(true);
                }}
                onOpen={() => {
                  sessionStorage.setItem("categoryId", String(cat.id));
                  navigate(`/min/admin/${cat.name}`);
                  setProducts(cat.items);
                }}
              />
            ))
          ) : (
            <div className="no-categories">
              <div className="icon">📂</div>
              <h3>Hozircha kategoriyalar yo‘q</h3>
              <p>Yangi kategoriya qo‘shish uchun tepadagi tugmani bosing</p>
            </div>
          )}
        </div>
      </div>
      <Footer />
    </>
  );
}
