import aroma from "../../assets/images/aroma.jpg";
import { useNavigate } from "react-router-dom";
import { FaRegEdit, FaRegEye } from "react-icons/fa";
import { RiDeleteBin6Line } from "react-icons/ri";

import { getImageUrl } from "../../services/queries";
import "./RestaurantsCard.scss";

export default function RestaurantsCard({
  setEditModal,
  setDeleteModal,
  data,
}) {
  const navigate = useNavigate();
  // Prefer header_image for the card background, fallback to logo, then default
  const imageSrc = getImageUrl(data?.header_image) || getImageUrl(data?.logo) || aroma;

  const handleOpen = () => {
    if (data?.id) {
      sessionStorage.setItem("id", data.id);
      navigate(`/restaurants/${data.id}`);
    }
  };

  return (
    <div className="res-card" onClick={handleOpen} style={{ cursor: "pointer" }}>
      <div className="edit" onClick={(e) => { e.stopPropagation(); setEditModal(); }}>
        <FaRegEdit />
      </div>
      <div className="delete" onClick={(e) => { e.stopPropagation(); setDeleteModal(); }}>
        <RiDeleteBin6Line />
      </div>
      <div className="img-wrapper">
        <img src={imageSrc} alt={data?.name || "Restaurant"} loading="lazy" />
      </div>
      <div className="title">{data?.name}</div>
      {data?.address && <div className="subtitle">{data.address}</div>}
      <div className="views" style={{ display: "flex", alignItems: "center", gap: "5px", color: "#6b7280", fontSize: "14px", marginTop: "8px", fontWeight: "500" }}>
        <FaRegEye /> {data?.menu_views || 0} marta ko'rilgan
      </div>
    </div>
  );
}
