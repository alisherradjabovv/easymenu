import { Link, useNavigate, useLocation, useParams } from "react-router-dom";
import { CiUser } from "react-icons/ci";
import { useStore } from "../../store/index.store";
import bgGuest from "../../assets/images/premium-food.png";
import bgAdmin from "../../assets/images/admin-bg.png";
import "./Header.scss";
import { getRoleByPath } from "../../utils/enum/router";
import { useEffect, useState } from "react";
import { getRestaurant, getImageUrl } from "../../services/queries";

export default function Header() {
  const { logout } = useStore();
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

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  // Determine background image
  // User requested to remove the "burger" image (bgGuest).
  // We use bgAdmin (more neutral) or the specific header_image.
  // Determine background image
  // SuperAdmin gets a default image.
  // Others get their uploaded header_image or a plain background.
  let headerBg = null;

  if (dynamicRole === "superAdmin") {
    headerBg = bgAdmin;
  } else {
    // Falls back to logo if specific header_image is missing, matches RestaurantsCard behavior
    headerBg = getImageUrl(restaurantData?.header_image) || getImageUrl(restaurantData?.logo);
  }

  return (
    <div
      className="head-container"
      style={{
        backgroundImage: headerBg ? `url("${headerBg}")` : 'none',
        backgroundColor: '#111827', // Fallback color (dark gray/black)
      }}
    >
      <div className="overlay"></div>
      <div className="auth-buttons">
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

      <div className="head-item">
        <div className="item-child">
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
