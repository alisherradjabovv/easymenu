import { useState, useEffect } from "react";
import toast from "react-hot-toast";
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
import { createItem, updateItem, deleteItem } from "../../../services/queries";

export default function CategoryPage({ products }) {
  const { category } = useParams();
  const navigate = useNavigate();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [delProduct, setDelProduct] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState(null);
  const [items, setItems] = useState(products || []);

  useEffect(() => {
    if (products && products.length > 0) {
      setItems(products);
    } else {
      // Agar products props yo'q bo'lsa (masalan refresh bo'lganda), API dan olamiz
      const fetchData = async () => {
        const restaurantId = sessionStorage.getItem("id");
        const categoryId = sessionStorage.getItem("categoryId");
        if (restaurantId && categoryId) {
          try {
            const { getItems } = await import("../../../services/queries");
            const data = await getItems(restaurantId, categoryId);
            setItems(data || []);
          } catch (e) {
            console.error("Fetch items failed:", e);
          }
        }
      };
      fetchData();
    }
  }, [products]);



  const onSubmit = async (data) => {
    try {
      const restaurantId = sessionStorage.getItem("id");
      const storedCategoryId = sessionStorage.getItem("categoryId");
      if (!storedCategoryId) return;
      const categoryId = Number(storedCategoryId);

      const payload = {
        name: data.name,
        description: data.description,
        price: data.price ? Number(data.price) : 0,
        preparation_time: data.time ? Number(data.time) : 15,
        rating: data.rating ? Number(data.rating) : null,
        image: data.image?.[0],
      };

      if (editingItem && editingItem.id_orig) {
        const updated = await updateItem(restaurantId, categoryId, editingItem.id_orig, payload);
        toast.success("Mahsulot muvaffaqiyatli tahrirlandi!");

        setItems((prev) =>
          prev.map((item) => item.id === editingItem.id_orig ? {
            ...item,
            ...updated,
            name: updated?.name ?? payload.name,
            description: updated?.description ?? payload.description,
            price: updated?.price ?? payload.price,
            preparation_time: updated?.preparation_time ?? payload.preparation_time,
            rating: updated?.rating ?? payload.rating,
            image: updated?.image ?? item.image
          } : item)
        );
      } else {
        const created = await createItem(restaurantId, categoryId, payload);
        toast.success("Mahsulot muvaffaqiyatli qo'shildi!");
        setItems((prev) => [
          {
            id: created?.id,
            name: created?.name ?? payload.name,
            description: created?.description ?? payload.description,
            price: created?.price ?? payload.price,
            preparation_time: created?.preparation_time ?? payload.preparation_time,
            rating: created?.rating ?? payload.rating,
            image: created?.image,
          },
          ...prev,
        ]);
      }

      setModalOpen(false);
      setEditingItem(null);
    } catch (e) {
      console.error("Mahsulot bilan ishlashda xato:", e.response?.data || e.message);
      toast.error("Xatolik yuz berdi");
    }
  };

  const confirmDelete = async () => {
    try {
      const restaurantId = sessionStorage.getItem("id");
      const storedCategoryId = sessionStorage.getItem("categoryId");
      if (!storedCategoryId || !selectedItemId) return;
      const categoryId = Number(storedCategoryId);
      await deleteItem(restaurantId, categoryId, selectedItemId);
      setDelProduct(false);
      setItems((prev) => prev.filter((i) => i.id !== selectedItemId));
      setSelectedItemId(null);
      toast.success("Mahsulot o'chirildi");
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
            title={editingItem ? "Mahsulotni tahrirlash" : "Yangi mahsulot qo‘shish"}
            setShowModal={(val) => {
              setModalOpen(val);
              if (!val) setEditingItem(null);
            }}
            onSubmit={onSubmit}
            initialData={editingItem}
          />
        )}

        <div className="head">
          <h2>{category}</h2>
          <div className="item">
            <button className="add" onClick={() => {
              setEditingItem(null);
              setModalOpen(true);
            }}>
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
                rating={p.rating}
                image={p.image}
                isAdmin={true}
                setShowModal={(data) => {
                  if (data === true) {
                    setEditingItem({
                      name: p.name,
                      description: p.description,
                      price: String(p.price),
                      time: String(p.preparation_time),
                      rating: String(p.rating),
                      id_orig: p.id
                    });
                  } else {
                    setEditingItem({ ...data, id_orig: p.id });
                  }
                  setModalOpen(true);
                }}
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
