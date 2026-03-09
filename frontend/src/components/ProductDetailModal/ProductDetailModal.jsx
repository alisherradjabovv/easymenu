import React from 'react';
import { HiX, HiStar } from 'react-icons/hi';
import { getImageUrl } from '../../services/queries';
import burger from '../../assets/images/hero-food.jpg';
import './ProductDetailModal.scss';

export default function ProductDetailModal({ item, onClose }) {
    if (!item) return null;

    return (
        <div className="product-detail-modal" onClick={onClose}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="close-btn" onClick={onClose}>
                    <HiX size={24} />
                </div>

                <div className="image-wrapper">
                    <img
                        src={getImageUrl(item.image) || burger}
                        alt={item.name}
                    />
                </div>

                <div className="details">
                    <div className="price-row">
                        <div className="price">
                            {item.price ? Number(item.price).toLocaleString("fr-FR") : 0} sum
                        </div>
                        <div className="rating">
                            <HiStar size={16} />
                            <span>{Number(item.average_rating || item.rating || 0).toFixed(1)} Rating</span>
                        </div>
                    </div>

                    <h2 className="title">{item.name}</h2>
                    <p className="description">{item.description}</p>
                </div>
            </div>
        </div>
    );
}
