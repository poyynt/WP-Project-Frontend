import React, { useEffect, useState } from "react";
import { Link, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../authContext";
import { MENU_ITEMS, ROLE_MENU_MAPPING } from "../utils/roleMapping";
import apiClient from "../utils/apiClient";

interface Role {
    id: number;
    name: string;
}

const Layout: React.FC = () => {
    const auth = useAuth();
    const navigate = useNavigate();
    const [allowedMenuKeys, setAllowedMenuKeys] = useState<string[]>([]);
    const [drawerOpen, setDrawerOpen] = useState(false);

    const handleLogout = () => {
        auth.logout();
        navigate("/login");
    };

    useEffect(() => {
        const fetchData = async () => {
            const userData = await apiClient("/accounts/profile/", {});
            const userRoles = userData.roles;

            const allowedMenuKeysSet = new Set<string>();

            userRoles.forEach((role: Role) => {
                const allowed = ROLE_MENU_MAPPING[role.name];
                if (allowed) {
                    allowed.forEach((key) => allowedMenuKeysSet.add(key));
                }
            });
            const allowedMenuKeysArray = Array.from(allowedMenuKeysSet);
            allowedMenuKeysArray.sort((a, b) => {
                const ma = MENU_ITEMS[a]
                const mb = MENU_ITEMS[b]
                return (ma.order - mb.order);
            })
            setAllowedMenuKeys(allowedMenuKeysArray);
        }
        fetchData();
    }, [auth]);



    return (
        <div style={{display: "flex", height: "100vh", position: "relative"}}>
            <style>
                {`
                @media (max-width: 767px) {
                .desktop-drawer {
                    display: none;
                }
                .mobile-drawer { display: flex, flexDirection: column }
                .nav-button { display: block }
                }
                @media (min-width: 768px) {
                .mobile-drawer {
                    display: none;
                }
                .desktop-drawer { display: flex, flexDirection: column }
                .nav-button { display: none }
                }
                `}
            </style>
            <aside
                className="desktop-drawer"
                style={{
                    width: 200,
                    backgroundColor: "#222",
                    color: "#fff",
                    height: "100vh",
                    padding: 16,
                    boxSizing: "border-box",
                    flexDirection: "column",

                }}
            >
                <NavContent allowedMenuKeys={allowedMenuKeys} onLinkClick={() => {
                }}/>
            </aside>

            <aside
                className=".mobile-drawer"
                style={{
                    position: "fixed",
                    top: 0,
                    right: drawerOpen ? 0 : "-260px",
                    width: 260,
                    height: "100vh",
                    backgroundColor: "#222",
                    color: "#fff",
                    padding: 16,
                    boxSizing: "border-box",
                    transition: "right .3s ease",
                    zIndex: 1000,

                }}
            >
                <button
                    onClick={() => setDrawerOpen(false)}
                    style={{
                        alignSelf: "flex-start",
                        background: "transparent",
                        border: "none",
                        color: "#fff",
                        fontSize: 24,
                        cursor: "pointer",
                        marginBottom: 16,
                    }}
                >
                    ×
                </button>
                <NavContent
                    allowedMenuKeys={allowedMenuKeys}
                    onLinkClick={() => setDrawerOpen(false)}
                />
            </aside>

            <div style={{flex: 1, display: "flex", flexDirection: "column", width: "100vw"}}>
                <header
                    style={{
                        height: 60,
                        backgroundColor: "#444",
                        color: "#fff",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                        padding: "0 24px",
                        boxSizing: "border-box",
                    }}
                >
                    <button
                        className="nav-button"
                        onClick={() => setDrawerOpen(true)}
                        style={{
                            background: "transparent",
                            border: "none",
                            color: "#fff",
                            fontSize: 24,
                            cursor: "pointer",
                        }}
                    >
                        ☰
                    </button>

                    <button onClick={handleLogout}>خروج</button>
                </header>

                <main style={{padding: 24, flex: 1, overflowY: "auto"}}>
                    <Outlet/>
                </main>
            </div>
        </div>
    );
};

const NavContent: React.FC<{
    allowedMenuKeys: string[];
    onLinkClick: () => void;
}> = ({allowedMenuKeys, onLinkClick}) => (
    <>
        <h2 style={{marginTop: 0}}>داشبورد</h2>
        {allowedMenuKeys.map((key) => {
            const item = MENU_ITEMS[key];
            if (!item) return null;
            return (
                <Link
                    key={key}
                    to={item.path}
                    style={{
                        color: "#fff",
                        textDecoration: "none",
                        marginBottom: 12,
                        display: "block",
                    }}
                    onClick={onLinkClick}
                >
                    {item.label}
                </Link>
            );
        })}
    </>
);

export default Layout;