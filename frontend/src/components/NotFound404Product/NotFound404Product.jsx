import "./NotFound404Product.scss";
import { FiAlertCircle } from "react-icons/fi";

export default function NotFound404Product() {
  return (
    <div className="notfound-container">
      <FiAlertCircle size={60} className="notfound-icon" />
      <h2>Mahsulot topilmadi</h2>
      <p>Siz tanlagan kategoriyada hozircha mahsulotlar yo‘q.</p>
    </div>
  );
}
