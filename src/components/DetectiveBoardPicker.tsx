import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import apiClient from "../utils/apiClient";
import Skeleton from "./SkeletonLayout"; // make sure this import matches your file structure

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
    const pageSize = 10;

    const fetchCases = async (pageNumber: number) => {
        setLoading(true);
        try {
            const data: PaginatedResponse = await apiClient(`/cases/?page=${pageNumber}`, { method: "GET" });
            setCases(data.results);
            setPageCount(Math.ceil(data.count / pageSize));
        } catch (err) {
            console.error(err);
            setError("خطا در بارگذاری پرونده‌ها.");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchCases(page);
    }, [page]);

    if (error) return <div>{error}</div>;
    if (cases.length === 0 && !loading) return <div>پرونده‌ای یافت نشد.</div>;

    return (
        <div>
            <h2>پرونده‌ای را برای دیدن تخته‌ی کارآگاه انتخاب کنید.</h2>
            <ul style={{ listStyle: "none", padding: 0 }}>
                {loading
                    ? Array.from({ length: pageSize }).map((_, i) => (
                        <li
                            key={i}
                            style={{
                                padding: "8px 12px",
                                marginBottom: 6,
                                border: "1px solid #ccc",
                                borderRadius: 4,
                                background: "#f0f0f0",
                            }}
                        >
                            <Skeleton width="80%" height={20} />
                        </li>
                    ))
                    : cases.map((c) => (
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

            <div style={{ marginTop: 16 }}>
                <button
                    onClick={() => setPage((p) => Math.max(p - 1, 1))}
                    disabled={page === 1}
                    style={{ marginRight: 8 }}
                >
                    صفحه قبل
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
                    صفحه بعد
                </button>
            </div>
        </div>
    );
};

export default DetectiveBoardPicker;