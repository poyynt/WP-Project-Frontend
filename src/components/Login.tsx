import React, {useState} from "react";
import {useNavigate} from "react-router-dom";
import apiClient from "../utils/apiClient";
import {useAuth} from "../authContext";

const Login = () => {
    const navigate = useNavigate();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const {login} = useAuth();

    const handleLogin = async (e: React.SubmitEvent) => {
        e.preventDefault();
        try {
            const response = await apiClient("/auth/login/", {
                method: "POST",
                data: {username, password}
            });
            if (response.key) {
                login(response.key);
            }
            navigate("/");
        } catch (error) {
            console.error(error);
            alert("خطا در ورود به حساب: " + error);
        }
    };

    const formStyle: React.CSSProperties = {
        backgroundColor: "#222",
        padding: "32px",
        borderRadius: "8px",
        maxWidth: "400px",
        margin: "40px auto",
        border: "1px solid #444"
    };

    const inputStyle: React.CSSProperties = {
        backgroundColor: "#333",
        color: "#fff",
        border: "1px solid #444",
        borderRadius: "4px",
        padding: "12px",
        marginBottom: "16px",
        width: "100%",
        boxSizing: "border-box"
    };


    const buttonStyle: React.CSSProperties = {
        backgroundColor: "#444",
        color: "#fff",
        border: "none",
        borderRadius: "4px",
        padding: "12px 24px",
        cursor: "pointer",
        width: "100%",
        marginTop: "8px",
        fontWeight: "bold"
    };

    return (
        <div style={{backgroundColor: "#111", minHeight: "100vh", padding: "20px"}}>
            <div style={formStyle}>
                <h2 style={{color: "#fff", marginBottom: "24px"}}>ورود</h2>
                <form onSubmit={handleLogin}>
                    <input
                        name="username"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        placeholder="نام کاربری"
                        style={inputStyle}
                    />
                    <input
                        name="password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="رمز عبور"
                        style={inputStyle}
                    />
                    <button
                        type="submit"
                        style={buttonStyle}
                    >
                        ورود
                    </button>
                </form>
                <div style={{marginTop: "16px"}}>
                    <button
                        style={buttonStyle}
                        onClick={() => {
                            navigate("/register");
                        }}
                    >
                        حساب کاربری ندارید؟ ثبت نام
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Login;