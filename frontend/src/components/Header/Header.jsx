import { Link, useNavigate, useLocation, useParams } from "react-router-dom";
import { CiUser } from "react-icons/ci";
import { useStore } from "../../store/index.store";
import bgGuest from "../../assets/images/premium-food.png";
import bgAdmin from "../../assets/images/admin-bg.png";
import easymenuBg from "../../assets/images/easymenu-bg.png";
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
    // Capture ID before it gets cleared by logout()
    const currentRestaurantId = sessionStorage.getItem("id") || id;

    logout();

    // If we have a restaurant ID, go to that restaurant's public page
    // so the admin can see the changes they just made.
    if (currentRestaurantId && currentRestaurantId !== 'undefined' && currentRestaurantId !== 'null') {
      navigate(`/restaurants/${currentRestaurantId}`);
    } else {
      // Otherwise (e.g. SuperAdmin), go to Landing ID
      navigate("/");
    }
  };

  // Determine background image
  // SuperAdmin gets `bgAdmin`.
  // Others get their uploaded `header_image` or the creative `easymenuBg`.
  let headerBg = null;

  if (dynamicRole === "superAdmin") {
    headerBg = bgAdmin;
  } else {
    // Falls back to easymenuBg (creative default) if specific header_image is missing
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
      <div className="auth-buttons">
        {dynamicRole === "guest" ? (
          <Link to={"/auth/login"} aria-label="Kirish">
            <div className="login">
              <CiUser size={30} aria-hidden="true" />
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
