import React, {useState} from "react";
import {useNavigate} from "react-router-dom";
import apiClient from "../utils/apiClient";

const Register = () => {
    const navigate = useNavigate();
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");
    const [email, setEmail] = useState("");
    const [phone, setPhone] = useState("");
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [nationalId, setNationalId] = useState("");

    const handleRegister = async (e: React.SubmitEvent) => {
        e.preventDefault();
        try {
            const response = await apiClient("/accounts/register/", {
                method: "PUT",
                data: {username, password, email, phone, "first_name": firstName, "last_name": lastName, "national_id": nationalId}
            });
            if (response.username) {
                console.log(response);
            }
            navigate("/login");
        } catch (error) {
            console.error(error);
            alert("Error creating account!");
        }
    };

    return (
        <>
            <form
                onSubmit={handleRegister}
                className="form-group"
            >
                <input
                    name="firstName"
                    value={firstName}
                    onChange={(event) => setFirstName(event.target.value)}
                    placeholder="First Name"
                    className="form-control"
                />
                <input
                    name="lastName"
                    value={lastName}
                    onChange={(event) => setLastName(event.target.value)}
                    placeholder="Last Name"
                    className="form-control"
                />
                <input
                    name="phone"
                    value={phone}
                    onChange={(event) => setPhone(event.target.value)}
                    placeholder="Phone Number"
                    className="form-control"
                />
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
                <input
                    name="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    placeholder="Email"
                    className="form-control"
                />
                <input
                    name="nationalId"
                    value={nationalId}
                    onChange={(event) => setNationalId(event.target.value)}
                    placeholder="National ID Code"
                    className="form-control"
                />
                <input type="submit" value="Register" className="btn btn-primary"/>
            </form>
            <div style={{marginTop: "16px"}}>
                <button
                    type="button"
                    onClick={() => navigate("/login")}
                    className="btn btn-secondary"
                >
                    Login
                </button>
            </div>
        </>
    );
};

export default Register;