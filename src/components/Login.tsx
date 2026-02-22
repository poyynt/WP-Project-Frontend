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
            const response = await apiClient("/auth/login", {
                method: "POST",
                data: {username, password}
            });
            if (response.key) {
                login(response.key);
            }
            navigate("/");
        } catch (error) {
            console.error(error);
            alert("Error logging in!");
        }
    };

    return (
        <>
            <form
                onSubmit={handleLogin}
                className="form-group"
            >
                <input
                    name="username"
                    value={username}
                    onChange={(event) => setUsername(event.target.value)}
                    placeholder="Username"
                    className="form-control"
                />
                <input
                    name="password"
                    type="password"
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="Password"
                    className="form-control"
                />
                <input type="submit" value="login" className="btn btn-primary"/>
            </form>

            <div style={{marginTop: "16px"}}>
                <button
                    type="button"
                    onClick={() => navigate("/register")}
                    className="btn btn-secondary"
                >
                    Register
                </button>
            </div>
        </>
    );
};

export default Login;