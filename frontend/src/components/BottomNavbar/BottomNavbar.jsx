import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { HiOutlineHome, HiHome, HiOutlineSearch, HiSearch, HiOutlineHeart, HiHeart, HiOutlineUser, HiUser } from 'react-icons/hi';
import { CiUser } from 'react-icons/ci';
import { useStore } from '../../store/index.store';
import './BottomNavbar.scss';

export default function BottomNavbar() {
    const { searchQuery, setSearchQuery, activeView, setActiveView, role } = useStore();
    const [isSearchExpanded, setIsSearchExpanded] = useState(false);
    const navigate = useNavigate();
    const location = useLocation();

    // Faqat mijoz sahifalarida va qidiruv/sevimlilar kerak bo'lgan joylarda ko'rsatamiz
    const isExcludedPath = location.pathname.startsWith('/auth') || location.pathname.startsWith('/min');
    if (isExcludedPath) return null;

    const handleHomeClick = () => {
        setActiveView('home');
        setIsSearchExpanded(false);
        setSearchQuery('');
    };

    const handleSearchClick = () => {
        setIsSearchExpanded(!isSearchExpanded);
        if (!isSearchExpanded) {
            setActiveView('home');
        } else {
            setSearchQuery('');
        }
    };

    const handleFavoritesClick = () => {
        setActiveView('favorites');
        setIsSearchExpanded(false);
        setSearchQuery('');
    };

    return (
        <nav className="bottom-navbar">
            <div
                className={`nav-item ${activeView === 'home' && !isSearchExpanded ? 'active' : ''}`}
                onClick={handleHomeClick}
            >
                {activeView === 'home' && !isSearchExpanded ? <HiHome size={26} /> : <HiOutlineHome size={26} />}
            </div>

            <div className={`search-container ${isSearchExpanded ? 'expanded' : ''}`}>
                <div className="nav-item" onClick={handleSearchClick}>
                    {isSearchExpanded ? <HiSearch size={24} /> : <HiOutlineSearch size={24} />}
                </div>
                <input
                    type="text"
                    placeholder="Qidirish..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onFocus={() => setIsSearchExpanded(true)}
                />
            </div>

            <div
                className={`nav-item ${activeView === 'favorites' ? 'active' : ''}`}
                onClick={handleFavoritesClick}
            >
                {activeView === 'favorites' ? <HiHeart size={26} color="#ef4444" /> : <HiOutlineHeart size={26} />}
            </div>

            <div
                className="nav-item"
                onClick={() => {
                    if (role && role !== 'guest') {
                        navigate(role === 'SUPERADMIN' ? '/min/super-admin' : '/min/admin');
                    } else {
                        navigate('/auth/login');
                    }
                }}
            >
                {role && role !== 'guest' ? <HiSearch size={26} /> : <CiUser size={26} />} {/* Reuse HiSearch or another icon if CiUser is not imported */}
            </div>
        </nav>
    );
}
