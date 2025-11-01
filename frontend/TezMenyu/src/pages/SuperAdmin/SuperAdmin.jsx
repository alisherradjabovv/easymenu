import { useEffect, useState } from "react";
import Footer from "../../components/Footer/Footer";
import Header from "../../components/Header/Header";
import RestaurantsCard from "../../components/RestaurantsCard/RestaurantsCard";
import ProductModal from "../../components/ProductModal/ProductModal";
import "./SuperAdmin.scss";
import { RestaurantAdd, RestaurantEdit } from "../../constans/restaurants";
import { getRestaurants, createRestaurant } from "../../services/queries";

export default function SuperAdmin() {
  const [viewModal, setViewModal] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [restaurants, setRestaurants] = useState([]);

  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        const data = await getRestaurants();
        setRestaurants(data);
      } catch (error) {
        console.error("Restoranlarni olishda xatolik:", error);
      }
    };

    fetchRestaurants();
  }, []);

  const handleAddRestaurant = async (data) => {
    try {
      await createRestaurant(data);
      setViewModal(false);
      const updated = await getRestaurants();
      setRestaurants(updated);
    } catch (error) {
      alert("Restoran yaratishda xatolik: " + (error.response?.data?.detail || error.message));
    }
  };

  return (
    <>
      <Header title={"TezMenyu"} bg={"black"} />
      <div className="restaurants">
        {viewModal && (
          <ProductModal
            arr={RestaurantAdd}
            title={"Restorant Qoshish"}
            setShowModal={setViewModal}
            onSubmit={handleAddRestaurant}
          />
        )}
        {editModal && (
          <ProductModal
            arr={RestaurantEdit}
            title={"Restorantni Tahrirlash"}
            setShowModal={setEditModal}
          />
        )}
        <div className="head">
          <div className="title">Restaurants</div>
          <button className="plus" onClick={() => setViewModal(true)}>
            +
          </button>
        </div>
        <div className="cards">
          {restaurants.map((restaurant) => (
            <RestaurantsCard
              key={restaurant.id}
              data={restaurant}
              setEditModal={setEditModal}
              setDeleteModal={setDeleteModal}
            />
          ))}
        </div>
      </div>
      <Footer />
    </>
  );
}
