import "./CustomInput.scss";

export default function CustomInput({
  type = "text",
  placeholder,
  register,
  name,
  rules,
  error,
}) {
  return (
    <div className="custom-input">
      <input type={type} placeholder={placeholder} {...register(name, rules)} />
      {error && <p className="error">{error.message}</p>}
    </div>
  );
}
