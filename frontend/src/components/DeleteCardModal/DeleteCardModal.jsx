import "./DeleteCardModal.scss";

export default function DeleteCardModal({ onClose, onConfirm, title = "Mahsulotni o‘chirish" }) {
  return (
    <div className="output-container">
      <div className="output-item">
        <h2>{title}</h2>
        <p>Siz mahsulotni rostdan ham o‘chirmoqchimisiz?</p>
        <div className="btns">
          <button className="void" onClick={onClose}>
            Bekor qilish
          </button>
          <button className="out" onClick={onConfirm}>O‘chirish</button>
        </div>
      </div>
    </div>
  );
}