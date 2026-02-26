import React, {useState} from "react";
import {useNavigate} from "react-router-dom";
import apiClient from "../utils/apiClient";

const Register = () => {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        first_name: "",
        last_name: "",
        phone: "",
        username: "",
        password: "",
        email: "",
        national_id: ""
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        try {
            const response = await apiClient("/accounts/register/", {
                method: "POST",
                data: formData
            });
            if (response.username) {
                console.log(response);
            }
            navigate("/login");
        } catch (error) {
            console.error(error);
            alert("خطا در ایجاد حساب: " + error);
        }
    };

    const formStyle: React.CSSProperties = {
        backgroundColor: "#222",
        padding: "32px",
        borderRadius: "8px",
        maxWidth: "500px",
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
                <h2 style={{color: "#fff", marginBottom: "24px"}}>ثبت نام</h2>
                <form onSubmit={handleRegister}>
                    <input
                        name="first_name"
                        value={formData.first_name}
                        onChange={handleChange}
                        placeholder="نام"
                        style={inputStyle}
                    />
                    <input
                        name="last_name"
                        value={formData.last_name}
                        onChange={handleChange}
                        placeholder="نام خانوادگی"
                        style={inputStyle}
                    />
                    <input
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        placeholder="تلفن"
                        style={inputStyle}
                    />
                    <input
                        name="username"
                        value={formData.username}
                        onChange={handleChange}
                        placeholder="نام کاربری"
                        style={inputStyle}
                    />
                    <input
                        name="password"
                        type="password"
                        value={formData.password}
                        onChange={handleChange}
                        placeholder="رمز عبور"
                        style={inputStyle}
                    />
                    <input
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        placeholder="پست الکترونیک"
                        style={inputStyle}
                    />
                    <input
                        name="national_id"
                        value={formData.national_id}
                        onChange={handleChange}
                        placeholder="کد ملی"
                        style={inputStyle}
                    />
                    <button
                        type="submit"
                        style={buttonStyle}
                    >
                        ایجاد حساب
                    </button>
                </form>
                <div style={{marginTop: "16px"}}>
                    <button
                        onClick={() => {
                            navigate("/login");
                        }}
                        style={buttonStyle}
                    >
                        حساب کاربری دارید؟ ورود
                    </button>
                </div>
            </div>
        </div>
    );
};

export default Register;