import { FaRegEdit } from "react-icons/fa";
import { RiDeleteBin6Line } from "react-icons/ri";
import "./CategoryCard.scss";
import { getImageUrl } from "../../services/queries";
import defaultFood from "../../assets/images/food-demo.png";

export default function CategoryCard({
  image,
  title,
  onEdit,
  onDelete,
  onOpen,
}) {
  return (
    <div className="category-card">
      <div
        className="edit"
        onClick={(e) => {
          e.stopPropagation();
          onEdit();
        }}
      >
        <FaRegEdit />
      </div>
      <div
        className="delete"
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
      >
        <RiDeleteBin6Line />
      </div>
      <div className="category-image" onClick={onOpen}>
        <img
          src={getImageUrl(image) || defaultFood}
          alt={title}
          loading="lazy"
          decoding="async"
        />
      </div>
      <h3 className="category-title" onClick={onOpen}>
        {title}
      </h3>
    </div>
  );
}
