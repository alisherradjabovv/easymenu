import { useEffect, useState } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { getCategories, getImageUrl } from "../../services/queries";
import { FaPlus } from "react-icons/fa";

import "./Category.scss";

import food from "../../assets/images/food-demo.png";

export default function Category() {
  const [active, setActive] = useState(null);
  const [categories, setCategories] = useState([]);
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const paramId = id && id !== "null" ? id : null;
  const stored = sessionStorage.getItem("id");
  const storedId = stored && stored !== "null" ? stored : null;
  const restaurantId = paramId || storedId;

  useEffect(() => {
    const fetchData = async () => {
      try {
        const data = await getCategories(restaurantId);
        setCategories(data || []);
      } catch (e) {
        setCategories([]);
      }
    };
    if (restaurantId) fetchData();
  }, [restaurantId]);

  const handleSelect = (categoryId) => {
    setActive(categoryId);
    sessionStorage.setItem("categoryId", String(categoryId));
    // URL query param'ni yangilaymiz (?category=<id>)
    const sp = new URLSearchParams(location.search);
    sp.set("category", String(categoryId));
    navigate({ pathname: location.pathname, search: `?${sp.toString()}` }, { replace: true });
    // UIdagi boshqa komponentlarga xabar beramiz
    try {
      window.dispatchEvent(
        new CustomEvent("categorySelected", { detail: String(categoryId) })
      );
    } catch (_) { }
  };

  // Refreshdan keyin URL'dagi ?category= dan active ni qayta tiklaymiz
  useEffect(() => {
    const sp = new URLSearchParams(location.search);
    const q = sp.get("category");
    if (q) {
      setActive(q);
      sessionStorage.setItem("categoryId", String(q));
    }
  }, [location.search]);

  return (
    <div className="category-container">
      {categories.map((cat) => (
        <div
          key={cat.id}
          className={`item ${active === String(cat.id) || active === cat.id ? "active" : ""}`}
          onClick={() => handleSelect(cat.id)}
        >
          <img
            src={getImageUrl(cat.image) || food}
            alt={`Kategoriya: ${cat.name}`}
            loading="lazy"
            decoding="async"
            width="64"
            height="64"
          />
          <div className="title">{cat.name}</div>
        </div>
      ))}
    </div>
  );
}
