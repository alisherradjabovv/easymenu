import { FaRegEdit, FaStar } from "react-icons/fa";
import { RiDeleteBin6Line } from "react-icons/ri";

import burger from "../../assets/images/hero-food.jpg";
import "./ProductCard.scss";
import { getImageUrl } from "../../services/queries";

export default function ProductCard({
  setShowModal,
  setDelProduct,
  isAdmin,
  title,
  description,
  price,
  time,
  rating,
  image,
}) {
  return (
    <div className="card">
      {isAdmin && (
        <div className="admin-controls">
          <div className="edit" onClick={() => setShowModal({
            name: title,
            description,
            price: price ? String(price) : "",
            time: time ? String(time) : "",
            rating: rating ? String(rating) : "",
            image: image,
            id: image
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
          src={getImageUrl(image) || burger}
          alt={`Taom: ${title}`}
          loading="lazy"
          decoding="async"
          width="300"
          height="180"
        />
      </div>

      <div className="info">
        <div className="price">
          {price ? Number(price).toLocaleString("fr-FR") : 0} sum
        </div>
        <div className="title">{title}</div>
        <div className="description">{description}</div>
      </div>
    </div>
  );
}
