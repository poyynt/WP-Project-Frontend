import React from "react";
import {Link, Outlet, useNavigate} from "react-router-dom";
import {useAuth} from "../authContext";

const sidebarStyle: React.CSSProperties = {
    width: 200,
    backgroundColor: "#222",
    color: "#fff",
    height: "100vh",
    padding: "16px",
    boxSizing: "border-box",
    display: "flex",
    flexDirection: "column",
};

const linkStyle: React.CSSProperties = {
    color: "#fff",
    textDecoration: "none",
    marginBottom: 12,
};

const activeLinkStyle: React.CSSProperties = {
    fontWeight: "bold",
    textDecoration: "underline",
};

const topbarStyle: React.CSSProperties = {
    height: 60,
    backgroundColor: "#444",
    color: "#fff",
    display: "flex",
    justifyContent: "flex-end",
    alignItems: "center",
    padding: "0 24px",
    boxSizing: "border-box",
};

const contentStyle: React.CSSProperties = {
    padding: 24,
    flex: 1,
    overflowY: "auto",
};

const containerStyle: React.CSSProperties = {
    display: "flex",
    height: "100vh",
};

const Layout: React.FC = () => {
    const auth = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        auth.logout();
        navigate("/login");
    };

    return (
        <div style={containerStyle}>
            <div style={sidebarStyle}>
                <h2>Menu</h2>
                <Link style={linkStyle} to="/">Home</Link>
                <Link style={linkStyle} to="/most_wanted">Most Wanted</Link>
                <Link style={linkStyle} to="/cases">Cases</Link>
                <Link style={linkStyle} to="/board">Detective Board</Link>
                <Link style={linkStyle} to="/admin">Admin Panel</Link>
                <Link style={linkStyle} to="/stub">Stub</Link>
            </div>

            <div style={{flex: 1, display: "flex", flexDirection: "column"}}>
                <div style={topbarStyle}>
                    {auth.token ? (
                        <>
                            {/*<span style={{marginRight: 16}}>Hi, {auth.user?.first_name}</span>*/}
                            <button onClick={handleLogout}>Logout</button>
                        </>
                    ) : (
                        <Link to="/login" style={{color: "#fff"}}>Login</Link>
                    )}
                </div>

                <div style={contentStyle}>
                    <Outlet />
                </div>
            </div>
        </div>
    );
};

export default Layout;