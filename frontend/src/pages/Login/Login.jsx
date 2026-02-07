import { IoArrowBack } from "react-icons/io5";
import { Link, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import toast from "react-hot-toast";

import CustomInput from "../../components/CustomInput/CustomInput";
import { useStore } from "../../store/index.store";
import { adminLogin } from "../../services/queries";

import "./Login.scss";
import logo from "../../assets/images/logo_new.jpg";

export default function Login() {
  const { setUser } = useStore();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm();

  const onSubmit = async (data) => {
    try {
      const res = await adminLogin(data.username, data.password);

      localStorage.setItem("access", res.access);
      localStorage.setItem("refresh", res.refresh);
      localStorage.setItem("token", res.access);
      if (res.restaurant_id) {
        sessionStorage.setItem("id", String(res.restaurant_id));
      }

      setUser(
        {
          username: res.username,
          role: res.role,
        },
        res.role
      );

      toast.success("Tizimga muvaffaqiyatli kirdingiz ✅", { duration: 2000 });

      if (res.role === "RESTAURANTADMIN") {
        navigate("/min/admin");
      } else {
        navigate("/min/super-admin");
      }
    } catch (error) {
      console.error("Login xatosi:", error.response?.data || error.message);
      toast.error("Login yoki parol noto‘g‘ri ❌", { duration: 3000 });
    }
  };

  const restaurantId = sessionStorage.getItem("id");

  return (
    <div className="login-container">
      <Link to={`/restaurants/${restaurantId}`}>
        <div className="back">
          <IoArrowBack />
          Ortga qaytish
        </div>
      </Link>

      <div className="login-box">
        <div className="logo-section">
          <img src={logo} alt="EasyMenu Logo" className="logo" />
        </div>
        <h1 className="title">EasyMenu</h1>
        <p className="subtitle">Aqlli va raqamli menyu tizimi</p>

        <form onSubmit={handleSubmit(onSubmit)}>
          <CustomInput
            register={register}
            name="username"
            placeholder="Foydalanuvchi nomini kiriting"
            error={errors.username}
            rules={{
              required: "Foydalanuvchi nomi majburiy",
            }}
          />
          <CustomInput
            register={register}
            name="password"
            type="password"
            placeholder="Parolni kiriting"
            error={errors.password}
            rules={{ required: "Parol majburiy" }}
          />

          <button type="submit" className="login-btn">
            Kirish
          </button>
        </form>
      </div>
    </div>
  );
}
