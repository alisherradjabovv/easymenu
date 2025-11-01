import { FaStar } from "react-icons/fa6";
import { IoTimeOutline } from "react-icons/io5";
import { FaRegEdit } from "react-icons/fa";
import { RiDeleteBin6Line } from "react-icons/ri";

import burger from "../../assets/images/hero-food.jpg";
import "./ProductCard.scss";

export default function ProductCard({
  setShowModal,
  setDelProduct,
  isAdmin,
  title,
  description,
  price,
  time,
}) {
  return (
    <div className="card">
      {isAdmin && (
        <>
          <div className="edit" onClick={() => setShowModal(true)}>
            <FaRegEdit />
          </div>
          <div className="delete" onClick={() => setDelProduct(true)}>
            <RiDeleteBin6Line />
          </div>
        </>
      )}

      <img src={burger} alt="Product" />
      <div className="box">
        <div className="item">
          <div className="stars">
            <FaStar color="yellow" />5
          </div>
          <div className="delivery-time">
            <IoTimeOutline color="#ccc" />
            {time} daq
          </div>
        </div>
        <div className="title">{title}</div>
        <div className="description">{description}</div>
        <div className="line">
          <div className="item">
            <div className="price">{price} UZD</div>
          </div>
        </div>
      </div>
    </div>
  );
}
