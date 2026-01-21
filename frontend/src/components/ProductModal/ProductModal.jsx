import { useForm } from "react-hook-form";
import "./ProductModal.scss";
import CustomInput from "../CustomInput/CustomInput";

export default function ProductModal({ title, setShowModal, arr, onSubmit, initialData, loading }) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    defaultValues: initialData || {},
  });

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h2>{title}</h2>

        <form onSubmit={handleSubmit(onSubmit)}>
          {arr?.map((item) => (
            <CustomInput
              key={item.name}
              register={register}
              error={errors[item.name]}
              {...item}
            />
          ))}

          <div className="actions">
            <button type="submit" className="save-btn" disabled={loading}>
              {loading ? "Saqlanmoqda..." : "Saqlash"}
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
