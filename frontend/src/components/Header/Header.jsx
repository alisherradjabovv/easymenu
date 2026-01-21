import { Link, useNavigate, useLocation, useParams } from "react-router-dom";
import { CiUser } from "react-icons/ci";
import { FaArrowLeft } from "react-icons/fa6";
import { useStore } from "../../store/index.store";
import bgGuest from "../../assets/images/premium-food.png";
import bgAdmin from "../../assets/images/admin-bg.png";
import easymenuBg from "../../assets/images/easymenu-bg.png";
import "./Header.scss";
import { getRoleByPath } from "../../utils/enum/router";
import { useEffect, useState } from "react";
import { getRestaurant, getImageUrl } from "../../services/queries";

export default function Header() {
  const { logout, role } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const { id } = useParams();
  const [restaurantData, setRestaurantData] = useState(null);

  const dynamicRole = getRoleByPath(location.pathname);

  useEffect(() => {
    const fetchRestaurantData = async () => {
      const storedId = sessionStorage.getItem("id");
      const currentId = id || storedId;

      const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(currentId);

      if ((dynamicRole === 'guest' || dynamicRole === 'admin') && currentId && isUUID) {
        try {
          const data = await getRestaurant(currentId);
          setRestaurantData(data);
        } catch (e) {
          console.error("Restoran ma'lumotlarini olishda xatolik:", e);
        }
      }
    };
    fetchRestaurantData();
  }, [id, dynamicRole]);

  useEffect(() => {
    // Safety check: specific clear for admin routes to prevent leaked state
    if (dynamicRole !== 'guest') {
      sessionStorage.removeItem("fromLanding");
    }
  }, [dynamicRole]);

  const handleLogout = () => {
    const currentRestaurantId = sessionStorage.getItem("id") || id;
    logout();
    if (currentRestaurantId && currentRestaurantId !== 'undefined' && currentRestaurantId !== 'null') {
      navigate(`/restaurants/${currentRestaurantId}`);
    } else {
      navigate("/");
    }
  };

  let headerBg = null;
  if (dynamicRole === "superAdmin") {
    headerBg = bgAdmin;
  } else {
    headerBg = getImageUrl(restaurantData?.header_image) || easymenuBg;
  }

  return (
    <div className="head-container">
      {headerBg && (
        <img
          src={headerBg}
          alt={restaurantData?.name || "Restoran sahifasi muqovasi"}
          className="head-img"
          fetchpriority="high"
          decoding="async"
          width="1920"
          height="400"
        />
      )}
      <div className="overlay"></div>

      {/* Auth buttons (Login only, usually top-right) */}
      <div className="auth-buttons">
        {dynamicRole === "guest" && (
          <Link to={"/auth/login"} aria-label="Kirish">
            <div className="login">
              <CiUser size={30} aria-hidden="true" />
            </div>
          </Link>
        )}
      </div>

      <div className="head-item">
        <div className="item-child">
          {/* Exit Button - Moved left of title (like a Back button) */}
          {dynamicRole === "guest" && sessionStorage.getItem("fromLanding") === "true" && (
            <button className="exit-icon-btn" onClick={() => navigate("/")} aria-label="Chiqish">
              <FaArrowLeft size={24} />
            </button>
          )}

          <h2>
            {dynamicRole === "guest"
              ? (restaurantData?.name || "EasyMenu")
              : dynamicRole === "superAdmin"
                ? "EasyMenu (SuperAdmin)"
                : `${restaurantData?.name || "EasyMenu"} (Admin)`}
          </h2>
        </div>
      </div>
    </div>
  );
}
