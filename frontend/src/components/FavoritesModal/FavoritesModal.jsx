import React, { useEffect } from 'react';
import { HiX } from 'react-icons/hi';
import ProductCard from '../ProductCard/ProductCard';
import { useStore } from '../../store/index.store';
import './FavoritesModal.scss';

export default function FavoritesModal({ allItems, favorites, setModalType, setDelProduct }) {
    const { setActiveView } = useStore();

    const favoriteItems = allItems.filter(it => {
        if (!it.id) return false;
        return favorites.some(favId => String(favId) === String(it.id));
    });

    // Modal ochiqligida orqa fon skroll bo'lmasligi uchun
    useEffect(() => {
        document.body.style.overflow = 'hidden';
        return () => {
            document.body.style.overflow = 'auto';
        };
    }, []);

    const handleClose = () => {
        setActiveView('home'); // modalni yopib, home view ga qaytish
    };

    return (
        <div className="favorites-modal-overlay" onClick={handleClose}>
            <div className="favorites-modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h2>Sevimli Taomlar</h2>
                    <button className="close-btn" onClick={handleClose}>
                        <HiX size={24} />
                    </button>
                </div>

                <div className="modal-body">
                    {favoriteItems.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-icon">❤️</div>
                            <h3>Sevimlilar bo‘sh</h3>
                            <p>Hali hech qanday taomni yoqtirmagansiz.</p>
                        </div>
                    ) : (
                        <div className="favorites-list">
                            {favoriteItems.map(it => (
                                <ProductCard
                                    key={it.id}
                                    setShowModal={() => setModalType("edit")}
                                    setDelProduct={setDelProduct}
                                    item={it}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
