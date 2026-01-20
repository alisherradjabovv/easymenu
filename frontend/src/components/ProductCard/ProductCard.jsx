import { FaRegEdit, FaStar } from "react-icons/fa";
import { RiDeleteBin6Line } from "react-icons/ri";
import { IoTimeOutline } from "react-icons/io5";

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
        <>
          <div className="edit" onClick={() => setShowModal({
            name: title,
            description,
            price: price ? String(price) : "",
            time: time ? String(time) : "",
            rating: rating ? String(rating) : "",
            image: image,
            id: image // Store original image path for comparison if needed
          })}>
            <FaRegEdit />
          </div>
          <div className="delete" onClick={() => setDelProduct(true)}>
            <RiDeleteBin6Line />
          </div>
        </>
      )}

      <div className="img-container">
        <img
          src={getImageUrl(image) || burger}
          alt={title}
          loading="lazy"
          decoding="async"
        />
      </div>

      <div className="box">
        <div className="item">
          <div className="stars">
            <FaStar />
            <span>{rating || 0}</span>
          </div>
          <div className="delivery-time">
            <IoTimeOutline />
            <span>{time || 0} min</span>
          </div>
        </div>
        <div className="title">{title}</div>
        <div className="description">{description}</div>
        <div className="line">
          <span className="price">
            {price ? Number(price).toLocaleString("fr-FR") : 0} sum
          </span>
        </div>
      </div>
    </div>
  );
}
