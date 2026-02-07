import React, { useEffect, useState } from "react";
import { QRCodeCanvas } from "qrcode.react";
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
                const resData = await getRestaurants();
                setRestaurants(resData || []);
                // QRs fetching removed as the section is hidden and api returns 403
                setQrs([]);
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

    const downloadQR = (id, name) => {
        const canvas = document.getElementById(`qr-gen-${id}`);
        if (canvas) {
            const pngUrl = canvas.toDataURL("image/png");
            const downloadLink = document.createElement("a");
            downloadLink.href = pngUrl;
            downloadLink.download = `${name}_QR.png`;
            document.body.appendChild(downloadLink);
            downloadLink.click();
            document.body.removeChild(downloadLink);
        }
    };

    return (
        <div className="qr-mgmt-container">
            <Header title="QR Management" bg="black" />

            <main className="qr-content">
                <section className="restaurant-qr-section" style={{ marginBottom: "40px", padding: "20px", background: "#f9f9f9", borderRadius: "10px" }}>
                    <h2>Restoran QR Kodlari (Doimiy)</h2>
                    <p>Ushbu QR kodlar har bir restoran uchun doimiy bo'lib, to'g'ridan-to'g'ri menyuga (<code>https://easymenu.uz/restaurants/ID</code>) olib boradi.</p>

                    <div className="restaurant-qr-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: "20px", marginTop: "20px" }}>
                        {restaurants.map(restaurant => {
                            const identifier = restaurant.short_id || restaurant.id;
                            return (
                                <div key={restaurant.id} className="restaurant-qr-card" style={{ background: "white", padding: "15px", borderRadius: "8px", boxShadow: "0 2px 5px rgba(0,0,0,0.1)", textAlign: "center" }}>
                                    <h3>{restaurant.name}</h3>
                                    <div style={{ display: "flex", justifyContent: "center", margin: "15px 0" }}>
                                        <QRCodeCanvas
                                            id={`qr-gen-${restaurant.id}`}
                                            value={`https://easymenu.uz/restaurants/${identifier}`}
                                            size={200}
                                            level={"H"}
                                            includeMargin={true}
                                        />
                                    </div>
                                    <button
                                        onClick={() => downloadQR(restaurant.id, restaurant.name)}
                                        style={{ padding: "8px 16px", background: "#28a745", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}
                                    >
                                        Yuklab olish (PNG)
                                    </button>
                                    <p style={{ fontSize: "12px", color: "#666", marginTop: "10px", wordBreak: "break-all" }}>
                                        easymenu.uz/restaurants/{identifier}
                                    </p>
                                </div>
                            )
                        })}
                    </div>
                </section>

                {/* 
                <section className="add-qr-section">
                    <h2>Stol QR kodlari (Dinamik)</h2>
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
                    <h2>Mavjud Stol QR kodlar ({qrs.length})</h2>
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
*/}
            </main>

            <Footer />
        </div>
    );
}
