import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import Footer from "../../components/Footer/Footer";
import Header from "../../components/Header/Header";
import RestaurantsCard from "../../components/RestaurantsCard/RestaurantsCard";
import ProductModal from "../../components/ProductModal/ProductModal";
import DeleteCardModal from "../../components/DeleteCardModal/DeleteCardModal";
import "./SuperAdmin.scss";
import { RestaurantAdd, RestaurantEdit } from "../../constans/restaurants";
import { getRestaurants, createRestaurant, updateRestaurant, deleteRestaurant } from "../../services/queries";
import { FaRegEye } from "react-icons/fa";

export default function SuperAdmin() {
  const [viewModal, setViewModal] = useState(false);
  const [editModal, setEditModal] = useState(false);
  const [deleteModal, setDeleteModal] = useState(false);
  const [loading, setLoading] = useState(false);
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
    setLoading(true);
    try {
      await createRestaurant(data);
      setViewModal(false);
      const updated = await getRestaurants();
      setRestaurants(updated);
      toast.success("Restoran muvaffaqiyatli yaratildi!");
    } catch (error) {
      console.error(error);
      const data = error.response?.data || {};
      // Agar backend { detail: "..." } qaytarsa
      if (data.detail) {
        toast.error(data.detail);
      } else {
        // Barcha field errorlarini birlashtirib korsatish
        const messages = Object.values(data).flat().join(", ");
        toast.error(`Xatolik: ${messages || error.message}`);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleEditRestaurant = async (data) => {
    setLoading(true);
    try {
      if (!selectedRestaurant?.id) return;
      if (data.username) {
        data.owner_username = data.username;
      }
      await updateRestaurant(selectedRestaurant.id, data);
      setEditModal(false);
      const updated = await getRestaurants();
      setRestaurants(updated);
      toast.success("Restoran muvaffaqiyatli yangilandi!");
    } catch (error) {
      console.error(error);
      const data = error.response?.data || {};
      if (data.detail) {
        toast.error(data.detail);
      } else {
        const messages = Object.values(data).flat().join(", ");
        toast.error(`Xatolik: ${messages || error.message}`);
      }
    } finally {
      setLoading(false);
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
            loading={loading}
          />
        )}
        {editModal && (
          <ProductModal
            arr={RestaurantEdit}
            title={"Restorantni Tahrirlash"}
            setShowModal={setEditModal}
            onSubmit={handleEditRestaurant}
            loading={loading}
            initialData={selectedRestaurant}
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
          <div>
            <div className="title">Restaurants</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#6b7280', fontSize: '14px', marginTop: '5px' }}>
              <FaRegEye /> Umumiy ko'rishlar: <strong style={{ color: '#111' }}>{restaurants.reduce((sum, r) => sum + (r.menu_views || 0), 0)}</strong>
            </div>
          </div>
          <div className="actions" style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
            <Link to="/super-admin/qrs" className="qr-link" style={{
              background: '#333',
              color: 'white',
              padding: '8px 15px',
              borderRadius: '8px',
              textDecoration: 'none',
              fontSize: '0.9rem',
              fontWeight: '600'
            }}>
              QR Boshqaruvi
            </Link>
            <button className="plus" onClick={() => setViewModal(true)}>
              +
            </button>
          </div>
        </div>
        <div className="cards">
          {restaurants.map((restaurant) => (
            <RestaurantsCard
              key={restaurant.id}
              data={restaurant}
              setEditModal={() => {
                setSelectedRestaurant({
                  ...restaurant,
                  newName: restaurant.name,
                  username: restaurant.owner?.username,
                  tables_count: restaurant.tables_count
                });
                setEditModal(true);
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
