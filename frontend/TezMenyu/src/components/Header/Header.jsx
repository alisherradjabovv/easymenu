import { Link, useNavigate, useLocation } from "react-router-dom";
import { CiUser } from "react-icons/ci";
import { useStore } from "../../store/index.store";
import bg from "../../assets/images/bg-img.jpg";
import bgUser from "../../assets/images/hero-food.jpg";
import "./Header.scss";
import { getRoleByPath } from "../../utils/enum/router";

export default function Header() {
  const { logout } = useStore();
  const navigate = useNavigate();
  const location = useLocation();

  const dynamicRole = getRoleByPath(location.pathname);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const headerBg = dynamicRole === "superAdmin" ? bg : bgUser;

  return (
    <div
      className="head-container"
      style={{
        backgroundImage: `url(${headerBg})`,
      }}
    >
      <div className="head-item">
        <div className="item-child">
          <h2>
            {dynamicRole === "guest"
              ? "Ganga"
              : dynamicRole === "superAdmin"
              ? "TezMenyu"
              : "Ganga"}
          </h2>
        </div>

        {dynamicRole === "guest" ? (
          <Link to={"/auth/login"}>
            <div className="login">
              <CiUser size={30} />
            </div>
          </Link>
        ) : (
          <button className="logout-btn" onClick={handleLogout}>
            Chiqish
          </button>
        )}
      </div>
    </div>
  );
}
