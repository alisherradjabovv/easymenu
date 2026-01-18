import React from 'react';
import { Link } from 'react-router-dom';
import "./Landing.scss";

export default function Landing() {
    return (
        <div className="landing-container">
            {/* Top Right Logo */}
            <div className="top-logo">EasyMenu</div>

            {/* Hero Section */}
            <div className="hero">
                <div className="content">

                    {/* 
                We use marginTop to position the button roughly below the image text.
                Since background-size is cover, exact positioning is hard, but user agreed 
                to "looks nice" over "perfect visibility".
            */}
                    <div style={{ marginTop: '30vh' }}>
                        <Link to="/auth/login" className="cta-button">
                            Boshlash 🚀
                        </Link>
                    </div>
                </div>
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
                <p>Aloqa uchun: <a href="tel:+998991980747">+998 99 198 07 47</a></p>
                <p>&copy; {new Date().getFullYear()} EasyMenu. Barcha huquqlar himoyalangan.</p>
            </div>
        </div>
    );
}
