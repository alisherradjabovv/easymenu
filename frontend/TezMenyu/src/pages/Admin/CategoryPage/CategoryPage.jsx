import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { FaPlus } from "react-icons/fa";

import ProductCard from "../../../components/ProductCard/ProductCard";
import NotFound404Product from "../../../components/NotFound404Product/NotFound404Product";
import Header from "../../../components/Header/Header";
import Footer from "../../../components/Footer/Footer";
import ProductModal from "../../../components/ProductModal/ProductModal";

import "./CategoryPage.scss";

import { arr } from "../../../constans/products";

export default function CategoryPage({ products }) {
  const { category } = useParams();
  const navigate = useNavigate();

  const [modalOpen, setModalOpen] = useState(false);

  console.log(products);

  const onSubmit = (data) => {
    console.log({ data });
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

        {products && products.length > 0 ? (
          <div className="cards">
            {products.map((p) => (
              <ProductCard
                key={p.id}
                image={p.image}
                title={p.name}
                description={p.description}
                price={p.price}
                time={p.preparation_time}
                isAdmin={true}
                setShowModal={() => setModalOpen(true)}
                setDelProduct={() => {}}
              />
            ))}
          </div>
        ) : (
          <NotFound404Product />
        )}
      </div>
      <Footer />
    </>
  );
}
