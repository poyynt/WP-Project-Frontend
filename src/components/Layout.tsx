import React, {useEffect} from "react";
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
    const [allowedMenuKeys, setAllowedMenuKeys] = React.useState<string[]>([]);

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
        <div style={{ display: "flex", height: "100vh" }}>
            <div
                style={{
                    width: 200,
                    backgroundColor: "#222",
                    color: "#fff",
                    height: "100vh",
                    padding: "16px",
                    boxSizing: "border-box",
                    display: "flex",
                    flexDirection: "column",
                }}
            >
                <h2>Menu</h2>

                {[...allowedMenuKeys].map((key) => {
                    const item = MENU_ITEMS[key];
                    if (!item) return null;

                    return (
                        <Link
                            key={key}
                            style={{
                                color: "#fff",
                                textDecoration: "none",
                                marginBottom: 12,
                            }}
                            to={item.path}
                        >
                            {item.label}
                        </Link>
                    );
                })}
            </div>

            <div style={{ flex: 1, display: "flex", flexDirection: "column" }}>
                <div
                    style={{
                        height: 60,
                        backgroundColor: "#444",
                        color: "#fff",
                        display: "flex",
                        justifyContent: "flex-end",
                        alignItems: "center",
                        padding: "0 24px",
                        boxSizing: "border-box",
                    }}
                >
                    {auth.token ? (
                        <button onClick={handleLogout}>Logout</button>
                    ) : (
                        <Link to="/login" style={{ color: "#fff" }}>
                            Login
                        </Link>
                    )}
                </div>

                <div style={{ padding: 24, flex: 1, overflowY: "auto" }}>
                    <Outlet />
                </div>
            </div>
        </div>
    );
};

export default Layout;