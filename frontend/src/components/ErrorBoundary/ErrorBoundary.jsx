import React from 'react';

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false, error: null, errorInfo: null };
    }

    static getDerivedStateFromError(error) {
        return { hasError: true };
    }

    componentDidCatch(error, errorInfo) {
        this.setState({ error, errorInfo });
        console.error("Uncaught error:", error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div style={{ padding: '40px', color: '#ef4444', fontFamily: 'sans-serif', textAlign: 'center' }}>
                    <h1 style={{ fontSize: '24px', marginBottom: '20px' }}>Tizimda xatolik yuz berdi ⚠️</h1>
                    <p style={{ color: '#374151', marginBottom: '20px' }}>Iltimos, ushbu xatoni dasturchiga yuboring:</p>
                    <div style={{
                        background: '#f3f4f6',
                        padding: '20px',
                        borderRadius: '8px',
                        overflow: 'auto',
                        textAlign: 'left',
                        fontFamily: 'monospace',
                        whiteSpace: 'pre-wrap',
                        maxHeight: '400px',
                        border: '1px solid #e5e7eb'
                    }}>
                        <strong style={{ display: 'block', marginBottom: '10px' }}>{this.state.error && this.state.error.toString()}</strong>
                        <span style={{ fontSize: '12px', color: '#6b7280' }}>
                            {this.state.errorInfo && this.state.errorInfo.componentStack}
                        </span>
                    </div>
                    <button
                        onClick={() => window.location.reload()}
                        style={{
                            marginTop: '40px',
                            padding: '12px 24px',
                            background: '#111827',
                            color: 'white',
                            border: 'none',
                            borderRadius: '8px',
                            cursor: 'pointer',
                            fontWeight: 600
                        }}
                    >
                        Sahifani yangilash
                    </button>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
