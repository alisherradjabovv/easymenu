import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import Footer from "../../components/Footer/Footer";
import Header from "../../components/Header/Header";
import RestaurantsCard from "../../components/RestaurantsCard/RestaurantsCard";
import ProductModal from "../../components/ProductModal/ProductModal";
import DeleteCardModal from "../../components/DeleteCardModal/DeleteCardModal";
import "./SuperAdmin.scss";
import { RestaurantAdd, RestaurantEdit } from "../../constans/restaurants";
import { getRestaurants, createRestaurant, updateRestaurant, deleteRestaurant } from "../../services/queries";

export default function SuperAdmin() {
  const [viewModal, setViewModal] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [restaurants, setRestaurants] = useState([]);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);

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
      const data = error.response?.data;
      const detail = typeof data === 'string' ? data : JSON.stringify(data);
      toast.error("Restoran yaratishda xatolik: " + (data?.owner_username?.[0] || data?.name?.[0] || data?.logo?.[0] || data?.header_image?.[0] || data?.detail || detail || error.message));
    }
  };

  const handleEditRestaurant = async (data) => {
    try {
      if (!selectedRestaurant?.id) return;
      await updateRestaurant(selectedRestaurant.id, data);
      setEditModal(false);
      const updated = await getRestaurants();
      setRestaurants(updated);
    } catch (error) {
      const data = error.response?.data;
      const detail = typeof data === 'string' ? data : JSON.stringify(data);
      toast.error("Restoranni tahrirlashda xatolik: " + (data?.name?.[0] || data?.logo?.[0] || data?.header_image?.[0] || data?.detail || detail || error.message));
    }
  };

  const handleDeleteRestaurant = async () => {
    try {
      if (!selectedRestaurant?.id) return;
      await deleteRestaurant(selectedRestaurant.id);
      setDeleteModal(false);
      const updated = await getRestaurants();
      setRestaurants(updated);
    } catch (error) {
      const data = error.response?.data;
      const detail = typeof data === 'string' ? data : JSON.stringify(data);
      toast.error("Restoranni o'chirishda xatolik: " + (data?.detail || detail || error.message));
    }
  };

  return (
    <>
      <Header title={"EasyMenu"} bg={"black"} />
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
            onSubmit={handleEditRestaurant}
          />
        )}
        {deleteModal && (
          <DeleteCardModal
            title={"Restorantni o'chirish"}
            onClose={() => setDeleteModal(false)}
            onConfirm={handleDeleteRestaurant}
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
              setEditModal={() => {
                setSelectedRestaurant(restaurant);
                setEditModal(true);
                setValue("name", restaurant.name);
                // owner is now { user: 1, username: "...", role: "..." }
                setValue("username", restaurant.owner?.username);
              }}
              setDeleteModal={() => { setSelectedRestaurant(restaurant); setDeleteModal(true); }}
            />
          ))}
        </div>
      </div>
      <Footer />
    </>
  );
}
