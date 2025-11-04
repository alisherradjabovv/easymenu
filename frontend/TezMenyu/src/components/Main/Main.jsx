import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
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
  const { id } = useParams();
  const paramId = id && id !== "null" ? id : null;
  const stored = sessionStorage.getItem("id");
  const storedId = stored && stored !== "null" ? stored : null;
  const restaurantId = paramId || storedId;
  const categoryId = sessionStorage.getItem("categoryId");

  useEffect(() => {
    const fetchItems = async () => {
      if (!restaurantId || !categoryId) {
        setItems([]);
        return;
      }
      try {
        const data = await getItems(restaurantId, categoryId);
        setItems(data || []);
      } catch (e) {
        setItems([]);
      }
    };
    fetchItems();
  }, [restaurantId, categoryId]);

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
        {items.map((it) => (
          <ProductCard
            key={it.id}
            setShowModal={() => setModalType("edit")}
            setDelProduct={setDelProduct}
            title={it.name}
            description={it.description}
            price={it.price}
            time={it.preparation_time}
          />
        ))}
      </div>
    </div>
  );
}
