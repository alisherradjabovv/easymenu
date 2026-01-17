import "./CustomInput.scss";

export default function CustomInput({
  type = "text",
  placeholder,
  register,
  name,
  rules,
  error,
  label,
  ...rest
}) {
  return (
    <div className="custom-input">
      {label && <label className="input-label">{label}</label>}
      <input
        type={type}
        placeholder={placeholder}
        {...register(name, rules)}
        {...rest}
      />
      {error && <p className="error">{error.message}</p>}
    </div>
  );
}
