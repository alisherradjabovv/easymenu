import { useForm } from "react-hook-form";
import "./ProductModal.scss";
import CustomInput from "../CustomInput/CustomInput";

export default function ProductModal({ title, setShowModal, arr, onSubmit }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>{title}</h2>

        <form onSubmit={handleSubmit(onSubmit)}>
          {arr?.map((item) => (
            <CustomInput
              key={item.name}
              placeholder={item.placeholder}
              name={item.name}
              register={register}
              rules={item.rules}
              error={errors[item.name]}
              type={item.type}
            />
          ))}

          <div className="actions">
            <button type="submit" className="save-btn">
              Saqlash
            </button>
            <button
              type="button"
              className="cancel-btn"
              onClick={() => setShowModal(false)}
            >
              Bekor qilish
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
