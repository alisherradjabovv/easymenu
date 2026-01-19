import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getRestaurants, getImageUrl } from '../../services/queries';
import "./Landing.scss";

export default function Landing() {
    const [restaurants, setRestaurants] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchRestaurants = async () => {
            try {
                const data = await getRestaurants();
                setRestaurants(data || []);
            } catch (error) {
                console.error("Restoranlarni yuklashda xato:", error);
            } finally {
                setLoading(false);
            }
        };
        fetchRestaurants();
    }, []);

    const handleRestaurantClick = (id) => {
        sessionStorage.setItem("id", id);
        navigate(`/restaurants/${id}`);
    };

    return (
        <div className="landing-container">
            {/* Top Right Logo - Clickable to Login */}
            <Link to="/auth/login" className="top-logo">EasyMenu</Link>

            {/* Hero Section */}
            <div className="hero">
                <div className="content">
                </div>
            </div>

            {/* Restaurants Section */}
            <div className="restaurants-section">
                <h2 className="section-title">Bizning Hamkor Restoranlar</h2>
                {loading ? (
                    <div className="loader-container">Yuklanmoqda...</div>
                ) : (
                    <div className="restaurant-grid">
                        {restaurants.map((res) => (
                            <div
                                key={res.id}
                                className="restaurant-card"
                                onClick={() => handleRestaurantClick(res.id)}
                            >
                                <div className="card-img-wrapper">
                                    <img
                                        src={getImageUrl(res.logo) || getImageUrl(res.header_image)}
                                        alt={res.name}
                                    />
                                    <div className="card-overlay">
                                        <span>Menyuni ko'rish</span>
                                    </div>
                                </div>
                                <div className="card-info">
                                    <h3>{res.name}</h3>
                                    {res.address && <p>{res.address}</p>}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Features Section */}
            <div className="features">
                <div className="features-grid">
                    <div className="feature-card">
                        <div className="icon">⚡️</div>
                        <h3>Tezkor Ishlash</h3>
                        <p>Sahifalar soniyalar ichida yuklanadi. Mijozlaringiz menyuni kutib qolmaydi.</p>
                    </div>
                    <div className="feature-card">
                        <div className="icon">📱</div>
                        <h3>Qulay QR Menyu</h3>
                        <p>Mijozlaringiz smartfonlarida restoran menyusini jonlantiring. Zamonaviy va interaktiv usulda taomlaringizni taqdim eting.</p>
                    </div>
                    <div className="feature-card">
                        <div className="icon">🎨</div>
                        <h3>Premium Dizayn</h3>
                        <p>Restoraningiz brendiga mos keluvchi zamonaviy va chiroyli interfeys.</p>
                    </div>
                </div>
            </div>

            {/* Simple Footer */}
            <div className="footer-simple">
                <p>Aloqa uchun: <a href="tel:+998991980747">+998 99 198 07 47</a> | <a href="tel:+998505005084">+998 50 500 50 84</a></p>
                <p>&copy; {new Date().getFullYear()} EasyMenu. Barcha huquqlar himoyalangan.</p>
            </div>
        </div>
    );
}
