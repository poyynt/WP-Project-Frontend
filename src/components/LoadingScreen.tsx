// LoadingScreen.tsx
import React from "react";

const overlayStyle: React.CSSProperties = {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100vw",
    height: "100vh",
    backgroundColor: "rgba(255, 255, 255, 0.8)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 2000,
};

const spinnerStyle: React.CSSProperties = {
    border: "8px solid #f3f3f3",
    borderTop: "8px solid #3498db",
    borderRadius: "50%",
    width: 60,
    height: 60,
    animation: "spin 1s linear infinite",
};

const LoadingScreen: React.FC = () => (
    <div style={overlayStyle}>
        <div style={spinnerStyle} />
        <style>{`
      @keyframes spin {
        0% { transform: rotate(0deg); }
        100% { transform: rotate(360deg); }
      }
    `}</style>
    </div>
);

export default LoadingScreen;