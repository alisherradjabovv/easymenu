import "./Loader.scss";

export default function Loader() {
    return (
        <div className="loader-overlay">
            <div className="loader-content">
                <div className="spinner"></div>
                <p>Yuklanmoqda...</p>
            </div>
        </div>
    );
}
