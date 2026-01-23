import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getNearestMenu, getRestaurants, getImageUrl } from "../../services/queries";
import Header from "../../components/Header/Header";
import Footer from "../../components/Footer/Footer";
import Loader from "../../components/Loader/Loader";
import "./MenuPage.scss";

export default function MenuPage() {
    const [data, setData] = useState(null);
    const [restaurants, setRestaurants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [showFallback, setShowFallback] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        // GPS mavjud bo'lmasa yoki ruxsat berilmasa, fallback ko'rsatamiz
        const loadFallback = async () => {
            try {
                const res = await getRestaurants();
                setRestaurants(res || []);
                setShowFallback(true);
            } catch (err) {
                console.error("Restoranlarni yuklashda xato:", err);
            } finally {
                setLoading(false);
            }
        };

        if (!navigator.geolocation) {
            loadFallback();
            return;
        }

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                try {
                    const { latitude, longitude } = position.coords;
                    const res = await getNearestMenu(latitude, longitude);
                    setData(res);
                } catch (err) {
                    console.error("Menyuni yuklashda xato:", err);
                    loadFallback();
                } finally {
                    setLoading(false);
                }
            },
            () => {
                // GPS rad etildi - fallback ko'rsatamiz
                loadFallback();
            },
            { timeout: 10000, maximumAge: 60000 }
        );
    }, []);

    const handleRestaurantClick = (id) => {
        sessionStorage.setItem("id", id);
        navigate(`/restaurants/${id}`);
    };

    if (loading) return <Loader />;

    // Fallback: Restoranlar ro'yxati
    if (showFallback) {
        return (
            <div className="menu-fallback">
                <Header title="EasyMenu" />
                <div className="fallback-content">
                    <div className="fallback-hero">
                        <div className="hero-text">
                            <h1>🍽️ Restoranlarni Tanlang</h1>
                            <p>GPS aniqlanmadi. Quyidagi ro'yxatdan kerakli restoranni tanlang.</p>
                        </div>
                    </div>
                    <div className="restaurants-grid">
                        {restaurants.map((res) => (
                            <div
                                key={res.id}
                                className="restaurant-card"
                                onClick={() => handleRestaurantClick(res.id)}
                            >
                                <div className="card-img">
                                    <img
                                        src={getImageUrl(res.logo) || getImageUrl(res.header_image)}
                                        alt={res.name}
                                    />
                                </div>
                                <div className="card-info">
                                    <h3>{res.name}</h3>
                                    {res.address && <p>{res.address}</p>}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
                <Footer />
            </div>
        );
    }

    // GPS bilan topilgan restoran menyusi
    const { restaurant, categories, menu_items } = data;

    return (
        <div className="menu-page">
            <Header title={restaurant.name} />
            <div className="restaurant-hero">
                <img
                    src={getImageUrl(restaurant.header_image) || getImageUrl(restaurant.logo)}
                    alt={restaurant.name}
                    className="hero-img"
                />
                <div className="hero-overlay">
                    <h1>{restaurant.name}</h1>
                    <p className="distance">📍 Sizdan {restaurant.distance} uzoqlikda</p>
                    {restaurant.address && <p className="address">{restaurant.address}</p>}
                </div>
            </div>

            <div className="menu-content">
                {categories.map((category) => (
                    <section key={category.id} className="category-section">
                        <h2 className="category-title">{category.name}</h2>
                        <div className="items-grid">
                            {menu_items
                                .filter((item) => item.categories.includes(category.id))
                                .map((item) => (
                                    <div key={item.id} className="menu-item-card">
                                        <div className="item-img">
                                            <img src={getImageUrl(item.image)} alt={item.name} />
                                        </div>
                                        <div className="item-details">
                                            <h3>{item.name}</h3>
                                            <p className="desc">{item.description}</p>
                                            <div className="price-tag">{item.price} so'm</div>
                                        </div>
                                    </div>
                                ))}
                        </div>
                    </section>
                ))}
            </div>
            <Footer />
        </div>
    );
}
