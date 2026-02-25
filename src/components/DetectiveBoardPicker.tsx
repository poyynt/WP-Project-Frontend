import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import apiClient from "../utils/apiClient";

interface Case {
    id: number;
    title: string;
}

interface PaginatedResponse {
    results: Case[];
    count: number;
    next: string | null;
    previous: string | null;
}

const DetectiveBoardPicker: React.FC = () => {
    const [cases, setCases] = useState<Case[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [page, setPage] = useState(1);
    const [pageCount, setPageCount] = useState(1);

    const navigate = useNavigate();
    const pageSize = 10; // adjust if DRF pagination is different

    const fetchCases = async (pageNumber: number) => {
        setLoading(true);
        try {
            const data: PaginatedResponse = await apiClient(`/cases/?page=${pageNumber}`, { method: "GET" });
            setCases(data.results);
            setPageCount(Math.ceil(data.count / pageSize));
        } catch (err) {
            console.error(err);
            setError("Failed to load cases.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCases(page);
    }, [page]);

    if (loading) return <div>Loading cases...</div>;
    if (error) return <div>{error}</div>;
    if (cases.length === 0) return <div>No cases found.</div>;

    return (
        <div>
            <h2>Select a Case to View Board</h2>
            <ul style={{ listStyle: "none", padding: 0 }}>
                {cases.map((c) => (
                    <li
                        key={c.id}
                        style={{
                            padding: "8px 12px",
                            marginBottom: 6,
                            border: "1px solid #ccc",
                            borderRadius: 4,
                            cursor: "pointer",
                            background: "#f0f0f0",
                        }}
                        onClick={() => navigate(`/board/${c.id}`)}
                    >
                        {c.title}
                    </li>
                ))}
            </ul>

            {/* Page Picker */}
            <div style={{ marginTop: 16 }}>
                <button
                    onClick={() => setPage((p) => Math.max(p - 1, 1))}
                    disabled={page === 1}
                    style={{ marginRight: 8 }}
                >
                    Previous
                </button>

                {[...Array(pageCount)].map((_, i) => {
                    const pageNumber = i + 1;
                    return (
                        <button
                            key={pageNumber}
                            onClick={() => setPage(pageNumber)}
                            style={{
                                marginRight: 4,
                                fontWeight: page === pageNumber ? "bold" : "normal",
                            }}
                        >
                            {pageNumber}
                        </button>
                    );
                })}

                <button
                    onClick={() => setPage((p) => Math.min(p + 1, pageCount))}
                    disabled={page === pageCount}
                    style={{ marginLeft: 8 }}
                >
                    Next
                </button>
            </div>
        </div>
    );
};

export default DetectiveBoardPicker;