import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getRestaurants, getImageUrl } from '../../services/queries';
import { PiTelegramLogoLight } from "react-icons/pi";
import { FaInstagram } from "react-icons/fa6";
import heroImg from '../../assets/images/user-landing-final.jpg';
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
        sessionStorage.setItem("fromLanding", "true");
        navigate(`/restaurants/${id}`);
    };

    const RestaurantSkeleton = () => (
        <div className="restaurant-grid">
            {[1, 2, 3, 4, 5, 6].map(n => (
                <div key={n} className="restaurant-card skeleton">
                    <div className="card-img-wrapper skeleton-box"></div>
                    <div className="card-info">
                        <div className="skeleton-line title"></div>
                        <div className="skeleton-line text"></div>
                    </div>
                </div>
            ))}
        </div>
    );

    return (
        <main className="landing-container">
            {/* Top Right Logo - Clickable to Login */}
            <Link to="/auth/login" className="top-logo" aria-label="Tizimga kirish yoki bosh sahifa">EasyMenu</Link>

            {/* Hero Section */}
            <header className="hero">
                <h1 style={{ position: 'absolute', opacity: 0, pointerEvents: 'none' }}>EasyMenu - O'zbekistondagi eng yaxshi QR Menyu va Onlayn Menyu yaratish platformasi</h1>
                <img
                    src={heroImg}
                    alt="EasyMenu - QR menyu va onlayn menyu O'zbekiston"
                    className="hero-bg-img"
                    fetchPriority="high"
                    decoding="async"
                    width="1920"
                    height="1080"
                />
                <div className="content">
                </div>
            </header>

            {/* Restaurants Section */}
            <section className="restaurants-section">
                <h2 className="section-title">EasyMenu Hamkor Restoranlari</h2>
                {loading ? (
                    <RestaurantSkeleton />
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
                                        alt={`${res.name} restorani logotipi`}
                                        loading="lazy"
                                        decoding="async"
                                        width="400"
                                        height="250"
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
            </section>


            {/* Simple Footer */}
            <footer className="footer-simple">
                <p>Aloqa uchun: <a href="tel:+998991980747">+998 99 198 07 47</a> | <a href="tel:+998505005084">+998 50 500 50 84</a></p>
                <p style={{ margin: '10px 0', fontSize: '14px', color: '#555' }}>Sizga ham shunaqa xizmatlar kerak bo'lsa:</p>
                <div style={{ display: 'flex', justifyContent: 'center', gap: '20px', margin: '10px 0' }}>
                    <a href="https://t.me/diyor_sanjarovich" target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#0088cc', fontSize: '22px', textDecoration: 'none' }} title="Telegram">
                        <PiTelegramLogoLight />
                    </a>
                    <a href="https://instagram.com/easymenu.uz" target="_blank" rel="noreferrer" style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#E1306C', fontSize: '22px', textDecoration: 'none' }} title="Instagram">
                        <FaInstagram />
                    </a>
                </div>
                <p>&copy; {new Date().getFullYear()} EasyMenu. Barcha huquqlar himoyalangan.</p>
            </footer>
        </main>
    );
}
