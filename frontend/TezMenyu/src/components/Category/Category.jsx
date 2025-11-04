import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getCategories } from "../../services/queries";
import { FaPlus } from "react-icons/fa";

import "./Category.scss";

import food from "../../assets/images/food-demo.png";

export default function Category() {
  const [active, setActive] = useState(null);
  const [categories, setCategories] = useState([]);
  const { id } = useParams();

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
  };

  return (
    <div className="category-container">
      {categories.map((cat) => (
        <div
          key={cat.id}
          className="item"
          onClick={() => handleSelect(cat.id)}
          style={{
            border: active === cat.id ? "2px solid #000" : "1px solid #eee",
            cursor: "pointer",
          }}
        >
          <img src={cat.image || food} alt={cat.name} />
          <div className="title">{cat.name}</div>
        </div>
      ))}
    </div>
  );
}
