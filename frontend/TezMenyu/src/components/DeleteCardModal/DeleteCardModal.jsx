import "./DeleteCardModal.scss";

export default function DeleteCardModal({ onClose }) {
  return (
    <div className="output-container">
      <div className="output-item">
        <h2>Mahsulotni o‘chirish</h2>
        <p>Siz mahsulotni rostdan ham o‘chirmoqchimisiz?</p>
        <div className="btns">
          <button className="void" onClick={onClose}>
            Bekor qilish
          </button>
          <button className="out">O‘chirish</button>
        </div>
      </div>
    </div>
  );
}
