import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import Header from "../../components/Header/Header";
import Footer from "../../components/Footer/Footer";
import { getQRs, updateQR, createQR, deleteQR, getRestaurants } from "../../services/queries";
import "./QRManagement.scss";

export default function QRManagement() {
    const [qrs, setQrs] = useState([]);
    const [restaurants, setRestaurants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [newCode, setNewCode] = useState("");

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [qrsData, resData] = await Promise.all([getQRs(), getRestaurants()]);
                setQrs(qrsData || []);
                setRestaurants(resData || []);
            } catch (error) {
                console.error("Ma'lumotlarni yuklashda xato:", error);
                toast.error("Ma'lumotlarni yuklab bo'lmadi.");
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const handleAddQR = async () => {
        if (!newCode) return;
        try {
            const res = await createQR({ code: newCode });
            setQrs([...qrs, res]);
            setNewCode("");
            toast.success("Yangi QR kod qo'shildi!");
        } catch (error) {
            toast.error(error.response?.data?.code || "Xatolik yuz berdi.");
        }
    };

    const handleUpdateMapping = async (id, restaurantId, tableNum) => {
        try {
            const res = await updateQR(id, {
                restaurant: restaurantId || null,
                table_num: tableNum || null
            });
            setQrs(qrs.map(q => q.id === id ? res : q));
            toast.success("Bog'lanish yangilandi!");
        } catch (error) {
            toast.error("Saqlashda xatolik.");
        }
    };

    const handleDelete = async (id) => {
        if (!window.confirm("Haqiqatan ham ushbu QR kodni o'chirmoqchimisiz?")) return;
        try {
            await deleteQR(id);
            setQrs(qrs.filter(q => q.id !== id));
            toast.success("O'chirildi.");
        } catch (error) {
            toast.error("O'chirishda xatolik.");
        }
    };

    if (loading) return <div className="qr-loader">Yuklanmoqda...</div>;

    return (
        <div className="qr-mgmt-container">
            <Header title="QR Management" bg="black" />

            <main className="qr-content">
                <section className="add-qr-section">
                    <h2>Yangi QR kod qo'shish</h2>
                    <div className="add-form">
                        <input
                            type="text"
                            placeholder="Kod (masalan: 001)"
                            value={newCode}
                            onChange={(e) => setNewCode(e.target.value)}
                        />
                        <button onClick={handleAddQR}>Qo'shish</button>
                    </div>
                    <p className="hint">Mijoz skaner qiladigan URL: <code>https://easymenu.uz/qr/{newCode || 'XXX'}</code></p>
                </section>

                <section className="qr-list-section">
                    <h2>Mavjud QR kodlar ({qrs.length})</h2>
                    <div className="qr-table-wrapper">
                        <table className="qr-table">
                            <thead>
                                <tr>
                                    <th>Kod</th>
                                    <th>Restoran</th>
                                    <th>Stol</th>
                                    <th>Amallar</th>
                                </tr>
                            </thead>
                            <tbody>
                                {qrs.map(qr => (
                                    <tr key={qr.id}>
                                        <td className="code-cell">{qr.code}</td>
                                        <td>
                                            <select
                                                value={qr.restaurant || ""}
                                                onChange={(e) => handleUpdateMapping(qr.id, e.target.value, qr.table_num)}
                                            >
                                                <option value="">Ulanmagan</option>
                                                {restaurants.map(r => (
                                                    <option key={r.id} value={r.id}>{r.name}</option>
                                                ))}
                                            </select>
                                        </td>
                                        <td>
                                            <input
                                                type="number"
                                                className="table-input"
                                                value={qr.table_num || ""}
                                                placeholder="N/A"
                                                onChange={(e) => handleUpdateMapping(qr.id, qr.restaurant, e.target.value)}
                                            />
                                        </td>
                                        <td>
                                            <button className="del-btn" onClick={() => handleDelete(qr.id)}>O'chirish</button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </section>
            </main>

            <Footer />
        </div>
    );
}
