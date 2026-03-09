import { FaRegEdit, FaStar, FaHeart, FaRegHeart } from "react-icons/fa";
import { RiDeleteBin6Line } from "react-icons/ri";

import burger from "../../assets/images/hero-food.jpg";
import "./ProductCard.scss";
import { getImageUrl } from "../../services/queries";
import ProductDetailModal from "../ProductDetailModal/ProductDetailModal";
import { useState } from "react";
import { useStore } from "../../store/index.store";

export default function ProductCard({
  setShowModal,
  setDelProduct,
  isAdmin,
  item
}) {
  const [showDetail, setShowDetail] = useState(false);
  const { favorites, toggleFavorite } = useStore();
  const isFavorite = favorites.some(favId => String(favId) === String(item?.id));

  return (
    <>
      <div className="card" onClick={() => !isAdmin && setShowDetail(true)}>
        {isAdmin && (
          <div className="admin-controls">
            <div className="edit" onClick={() => setShowModal({
              name: item.name,
              description: item.description,
              price: item.price ? String(item.price) : "",
              time: item.preparation_time ? String(item.preparation_time) : "",
              rating: item.rating ? String(item.rating) : "",
              image: item.image,
              id: item.image
            })}>
              <FaRegEdit />
            </div>
            <div className="delete" onClick={() => setDelProduct(true)}>
              <RiDeleteBin6Line />
            </div>
          </div>
        )}

        <div className="img-container">
          <img
            src={getImageUrl(item.image) || burger}
            alt={`Taom: ${item.name}`}
            loading="lazy"
            decoding="async"
            width="300"
            height="180"
          />
          {!isAdmin && (
            <div
              className={`favorite-btn ${isFavorite ? 'active' : ''}`}
              onClick={(e) => {
                e.stopPropagation();
                toggleFavorite(item.id);
              }}
            >
              {isFavorite ? <FaHeart color="#ef4444" /> : <FaRegHeart />}
            </div>
          )}
        </div>

        <div className="info">
          <div className="price">
            {item.price ? Number(item.price).toLocaleString("fr-FR") : 0} sum
          </div>
          <div className="title">{item.name}</div>
          <div className="description">{item.description}</div>

          <div className="rating-section">
            <div className="stars">
              {[...Array(5)].map((_, i) => (
                <FaStar
                  key={i}
                  color={i < Math.round(item.average_rating || item.rating || 0) ? "#ffc107" : "#e4e5e9"}
                  size={14}
                />
              ))}
              <span className="rating-value">
                {Number(item.average_rating || item.rating || 0).toFixed(1)}
              </span>
            </div>
          </div>
        </div>

      </div>

      {showDetail && (
        <ProductDetailModal item={item} onClose={() => setShowDetail(false)} />
      )}
    </>
  );
}
