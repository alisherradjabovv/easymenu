import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import CategoryCard from "../../components/CategoryCard/CategoryCard";
import Header from "../../components/Header/Header";
import Footer from "../../components/Footer/Footer";
import ProductModal from "../../components/ProductModal/ProductModal";
import DeleteCardModal from "../../components/DeleteCardModal/DeleteCardModal";
import { CategoryAdd, CategoryEdit } from "../../constans/categories";
import { getCategories } from "../../services/queries";
import "./Admin.scss";

export default function Admin({ setProducts }) {
  const [categories, setCategories] = useState([]);
  const [showAddCategory, setShowCategory] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);

  const navigate = useNavigate();

  const restaurantId = 3;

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
          <DeleteCardModal onClose={() => setDeleteModal(false)} />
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
                onDelete={() => setDeleteModal(true)}
                onOpen={() => {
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
