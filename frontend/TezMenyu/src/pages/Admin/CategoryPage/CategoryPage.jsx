import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { FaPlus } from "react-icons/fa";

import ProductCard from "../../../components/ProductCard/ProductCard";
import NotFound404Product from "../../../components/NotFound404Product/NotFound404Product";
import Header from "../../../components/Header/Header";
import Footer from "../../../components/Footer/Footer";
import ProductModal from "../../../components/ProductModal/ProductModal";
import DeleteCardModal from "../../../components/DeleteCardModal/DeleteCardModal";

import "./CategoryPage.scss";

import { arr } from "../../../constans/products";
import { createItem, deleteItem } from "../../../services/queries";

export default function CategoryPage({ products }) {
  const { category } = useParams();
  const navigate = useNavigate();

  const [modalOpen, setModalOpen] = useState(false);
  const [delProduct, setDelProduct] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [items, setItems] = useState(products || []);

  useEffect(() => {
    setItems(products || []);
  }, [products]);

  console.log(products);

  const onSubmit = async (data) => {
    try {
      const restaurantId = Number(sessionStorage.getItem("id"));
      const storedCategoryId = sessionStorage.getItem("categoryId");
      if (!storedCategoryId) return;
      const categoryId = Number(storedCategoryId);

      const payload = {
        name: data.name,
        description: data.description,
        price: Number(data.price),
        preparation_time: Number(data.time),
      };
      const created = await createItem(restaurantId, categoryId, payload);
      setModalOpen(false);
      // UI ni yangilash
      setItems((prev) => [{ id: created?.id, name: payload.name, description: payload.description, price: payload.price, preparation_time: payload.preparation_time }, ...prev]);
    } catch (e) {
      console.error("Mahsulot qo'shishda xato:", e.response?.data || e.message);
    }
  };

  const confirmDelete = async () => {
    try {
      const restaurantId = Number(sessionStorage.getItem("id"));
      const storedCategoryId = sessionStorage.getItem("categoryId");
      if (!storedCategoryId || !selectedItemId) return;
      const categoryId = Number(storedCategoryId);
      await deleteItem(restaurantId, categoryId, selectedItemId);
      setDelProduct(false);
      setItems((prev) => prev.filter((i) => i.id !== selectedItemId));
      setSelectedItemId(null);
    } catch (e) {
      console.error("Mahsulotni o'chirishda xato:", e.response?.data || e.message);
    }
  };
  return (
    <>
      <Header />
      <div className="category-item-container">
        {modalOpen && (
          <ProductModal
            arr={arr}
            title="Yangi mahsulot qo‘shish"
            setShowModal={setModalOpen}
            onSubmit={onSubmit}
          />
        )}

        <div className="head">
          <h2>{category}</h2>
          <div className="item">
            <button className="add" onClick={() => setModalOpen(true)}>
              <FaPlus /> Qo‘shish
            </button>
            <button className="back" onClick={() => navigate("/min/admin")}>
              ← Back
            </button>
          </div>
        </div>

        {items && items.length > 0 ? (
          <div className="cards">
            {items.map((p) => (
              <ProductCard
                key={p.id}
                title={p.name}
                description={p.description}
                price={p.price}
                time={p.preparation_time}
                isAdmin={true}
                setShowModal={() => setModalOpen(true)}
                setDelProduct={() => {
                  setSelectedItemId(p.id);
                  setDelProduct(true);
                }}
              />
            ))}
          </div>
        ) : (
          <NotFound404Product />
        )}
        {delProduct && (
          <DeleteCardModal
            onClose={() => setDelProduct(false)}
            onConfirm={confirmDelete}
            title={"Mahsulotni o‘chirish"}
          />
        )}
      </div>
      <Footer />
    </>
  );
}
