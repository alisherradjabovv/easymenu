import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import CategoryCard from "../../components/CategoryCard/CategoryCard";
import Header from "../../components/Header/Header";
import Footer from "../../components/Footer/Footer";
import ProductModal from "../../components/ProductModal/ProductModal";
import DeleteCardModal from "../../components/DeleteCardModal/DeleteCardModal";
import { CategoryAdd, CategoryEdit } from "../../constans/categories";
import { getCategories, createCategory, deleteCategory } from "../../services/queries";
import "./Admin.scss";

export default function Admin({ setProducts }) {
  const [categories, setCategories] = useState([]);
  const [showAddCategory, setShowCategory] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);

  const navigate = useNavigate();

  const restaurantId = Number(sessionStorage.getItem("id"));
  const handleAddCategory = async (formData) => {
    try {
      const name = formData?.add;
      if (!name) return;
      await createCategory(restaurantId, { name });
      setShowCategory(false);
      const updated = await getCategories(restaurantId);
      setCategories(updated || []);
    } catch (error) {
      console.error("Kategoriya qo'shishda xato:", error.response?.data || error.message);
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
    fetchCategories();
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
            setShowModal={setEditModal}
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
                console.error("Kategoriyani o'chirishda xato:", e.response?.data || e.message);
              }
            }}
          />
        )}

        <div className="head">
          <h2>Categories</h2>
          <button className="plus" onClick={() => setShowCategory(true)}>
            + Qo‘shish
          </button>
        </div>

        <div className="cards">
          {categories.length > 0 &&
            categories.map((cat) => (
              <CategoryCard
                key={cat.id}
                image={cat.image}
                title={cat.name}
                onEdit={() => setEditModal(true)}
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
            ))}
        </div>
      </div>
      <Footer />
    </>
  );
}
