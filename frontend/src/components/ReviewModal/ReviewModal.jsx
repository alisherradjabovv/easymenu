import React, { useState, useEffect } from "react";
import axios from "axios";
import { FaStar } from "react-icons/fa";
import "./ReviewModal.scss";
import { toast } from "react-hot-toast";
import { API_URL } from "../../services/queries";

export default function ReviewModal({ item, setShowReviewModal }) {
    const [reviews, setReviews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [newReview, setNewReview] = useState({ user_name: "", rating: 5, comment: "" });
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchReviews();
    }, [item.id]);

    const fetchReviews = async () => {
        try {
            const { data } = await axios.get(`${API_URL}/items/${item.id}/reviews/`);
            setReviews(data);
        } catch (error) {
            toast.error("Sharhlarni yuklashda xatolik yuz berdi");
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!newReview.user_name) {
            toast.error("Iltimos, ismingizni kiriting");
            return;
        }
        setSubmitting(true);
        try {
            await axios.post(`${API_URL}/items/${item.id}/reviews/`, newReview);
            toast.success("Sharh muvaffaqiyatli qo'shildi!");
            setNewReview({ user_name: "", rating: 5, comment: "" });
            fetchReviews();
        } catch (error) {
            toast.error("Sharh qoldirishda xatolik yuz berdi");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="review-modal-overlay">
            <div className="review-modal-content">
                <div className="review-modal-header">
                    <h2>{item.title} uchun sharhlar</h2>
                    <button className="close-btn" onClick={() => setShowReviewModal(false)}>
                        &times;
                    </button>
                </div>

                <div className="review-section">
                    <div className="reviews-list">
                        {loading ? (
                            <p>Yuklanmoqda...</p>
                        ) : reviews.length > 0 ? (
                            reviews.map((rev) => (
                                <div key={rev.id} className="review-item">
                                    <div className="review-meta">
                                        <strong>{rev.user_name}</strong>
                                        <span className="review-rating">
                                            {[...Array(5)].map((_, i) => (
                                                <FaStar key={i} color={i < rev.rating ? "#ffc107" : "#e4e5e9"} size={14} />
                                            ))}
                                        </span>
                                    </div>
                                    <p className="review-comment">{rev.comment}</p>
                                </div>
                            ))
                        ) : (
                            <p className="no-reviews">Hali sharhlar yo'q. Birinchi bo'lib sharh qoldiring!</p>
                        )}
                    </div>

                    <div className="add-review-form">
                        <h3>Sharh qoldirish</h3>
                        <form onSubmit={handleSubmit}>
                            <div className="form-group">
                                <input
                                    type="text"
                                    placeholder="Ismingiz"
                                    value={newReview.user_name}
                                    onChange={(e) => setNewReview({ ...newReview, user_name: e.target.value })}
                                    required
                                />
                            </div>
                            <div className="form-group rating-group">
                                <span>Baho:</span>
                                <div className="stars-input">
                                    {[...Array(5)].map((_, index) => {
                                        const ratingValue = index + 1;
                                        return (
                                            <FaStar
                                                key={ratingValue}
                                                className="star"
                                                color={ratingValue <= newReview.rating ? "#ffc107" : "#e4e5e9"}
                                                size={24}
                                                onClick={() => setNewReview({ ...newReview, rating: ratingValue })}
                                                style={{ cursor: "pointer", marginRight: "5px" }}
                                            />
                                        );
                                    })}
                                </div>
                            </div>
                            <div className="form-group">
                                <textarea
                                    placeholder="Fikringizni yozib qoldiring..."
                                    value={newReview.comment}
                                    onChange={(e) => setNewReview({ ...newReview, comment: e.target.value })}
                                    rows="3"
                                />
                            </div>
                            <button type="submit" className="submit-review-btn" disabled={submitting}>
                                {submitting ? "Yuborilmoqda..." : "Yuborish"}
                            </button>
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
