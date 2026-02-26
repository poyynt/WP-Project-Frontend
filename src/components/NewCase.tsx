import React, { useState } from "react";
import apiClient from "../utils/apiClient";
import { useNavigate } from "react-router-dom";

const NewCase: React.FC = () => {
    const navigate = useNavigate();
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [level, setLevel] = useState("3");
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!title || !description || !level) {
            alert("عنوان و توضیحات باید نوشته شده باشند.");
            return;
        }

        setLoading(true);

        try {
            const response = await apiClient("/cases/", {
                method: "POST",
                data: {
                    title,
                    description,
                    level: parseInt(level),
                    status: "open",
                    "evidences": [],
                },
            });

            navigate(`/cases/`);
        } catch (err) {
            console.error(err);
            alert("خطا در ایجاد پرونده: " + err);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ padding: 24 }}>
            <h1>ایجاد پرونده جدید</h1>

            <form onSubmit={handleSubmit}>
                <div style={{ marginBottom: 16 }}>
                    <label htmlFor="title" style={{ display: "block" }}>
                        عنوان
                    </label>
                    <input
                        type="text"
                        id="title"
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        required
                        style={{
                            width: "100%",
                            padding: "8px",
                            marginTop: 4,
                            fontSize: "16px",
                            borderRadius: "4px",
                            border: "1px solid #ddd",
                        }}
                    />
                </div>

                <div style={{ marginBottom: 16 }}>
                    <label htmlFor="description" style={{ display: "block" }}>
                        توضیحات
                    </label>
                    <textarea
                        id="description"
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        required
                        style={{
                            width: "100%",
                            padding: "8px",
                            marginTop: 4,
                            fontSize: "16px",
                            borderRadius: "4px",
                            border: "1px solid #ddd",
                            minHeight: "100px",
                        }}
                    />
                </div>

                <div style={{ marginBottom: 16 }}>
                    <label htmlFor="level" style={{ display: "block" }}>
                        سطح
                    </label>
                    <select
                        id="level"
                        value={level}
                        onChange={(e) => setLevel(e.target.value)}
                        required
                        style={{
                            width: "100%",
                            padding: "8px",
                            marginTop: 4,
                            fontSize: "16px",
                            borderRadius: "4px",
                            border: "1px solid #ddd",
                        }}
                    >
                        <option value="3">سطح ۳ (جرائم خرد)</option>
                        <option value="2">سطح (جرائم غیرخرد مانند سرقت اتومبیل)</option>
                        <option value="1">سطح ۱ (جرائم کلان مانند قتل)</option>
                        <option value="0">سطح بحرانی (جرائم کلان مانند قتل سریالی یا ترور)</option>
                    </select>
                </div>

                <button
                    type="submit"
                    disabled={loading}
                    style={{
                        padding: "10px 20px",
                        backgroundColor: "#4CAF50",
                        color: "white",
                        border: "none",
                        borderRadius: "4px",
                        cursor: "pointer",
                    }}
                >
                    ایجاد پرونده
                </button>
            </form>
        </div>
    );
};

export default NewCase;