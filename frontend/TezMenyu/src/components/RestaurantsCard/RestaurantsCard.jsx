import aroma from "../../assets/images/aroma.jpg";
import { useNavigate } from "react-router-dom";
import { FaRegEdit } from "react-icons/fa";
import { RiDeleteBin6Line } from "react-icons/ri";

import "./RestaurantsCard.scss";

export default function RestaurantsCard({
  setEditModal,
  setDeleteModal,
  data,
}) {
  const navigate = useNavigate();
  const imageSrc = data?.logo || aroma;

  const handleOpen = () => {
    if (data?.id) {
      sessionStorage.setItem("id", data.id);
      navigate(`/restaurants/${data.id}`);
    }
  };

  return (
    <div className="res-card" onClick={handleOpen} style={{ cursor: "pointer" }}>
      <div className="edit" onClick={(e) => { e.stopPropagation(); setEditModal(true); }}>
        <FaRegEdit />
      </div>
      <div className="delete" onClick={(e) => { e.stopPropagation(); setDeleteModal(true); }}>
        <RiDeleteBin6Line />
      </div>
      <img src={imageSrc} alt={data?.name || "Restaurant"} />
      <div className="title">{data?.name}</div>
      {data?.address && <div className="subtitle">{data.address}</div>}
    </div>
  );
}
