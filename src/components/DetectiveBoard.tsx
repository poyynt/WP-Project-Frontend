import React, { useEffect, useRef, useState } from "react";
import apiClient from "../utils/apiClient";
import { Evidence } from "./EvidenceCard";
import * as htmlToImage from "html-to-image";
import { saveAs } from "file-saver";
import {localize} from "../utils/locale";
import Skeleton from "./SkeletonLayout";

interface Props {
    caseId: number;
}

interface BoardItemPosition {
    id: number;
    x: number;
    y: number;
}

interface Connection {
    id: string;
    from: number;
    to: number;
}

const containerStyle: React.CSSProperties = {
    width: "100%",
    height: "90vh",
    overflow: "hidden",
    border: "2px solid #8b5a2b",
    background: "#c9a36a",
    position: "relative",
};

const canvasStyle: React.CSSProperties = {
    position: "absolute",
    top: 0,
    left: 0,
    width: "100vw",
    height: "100vh",
    overflow: "visible",
    background: "#c9a36a",
};

const itemStyle: React.CSSProperties = {
    position: "absolute",
    background: "#fff",
    padding: 12,
    borderRadius: 6,
    boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
    width: 220,
    cursor: "grab",
};

export const DetectiveBoard: React.FC<Props> = ({ caseId }) => {
    const [items, setItems] = useState<Evidence[]>([]);
    const [itemPositions, setItemPositions] = useState<BoardItemPosition[]>([]);
    const [connections, setConnections] = useState<Connection[]>([]);
    const [selected, setSelected] = useState<number | null>(null);

    const [offset, setOffset] = useState({ x: 0, y: 0 });
    const panRef = useRef<{ x: number; y: number; startX: number; startY: number } | null>(null);
    const canvasRef = useRef<HTMLDivElement>(null);

    const [suspects, setSuspects] = useState<any[]>([]);
    const [loadingSuspects, setLoadingSuspects] = useState(false);

    const [suspectForm, setSuspectForm] = useState({
        image: null as File | null,
        first_name: "",
        last_name: "",
        national_id: "",
    });
    const [creatingSuspect, setCreatingSuspect] = useState(false);

    // Load evidence and initial positions
    useEffect(() => {
        const loadData = async () => {
            try {
                let evidenceData: Evidence[] = [];
                let nextUrl: string | null = `/evidences/?case=${caseId}`;

                while (nextUrl) {
                    const data: any = await apiClient(nextUrl, { method: "GET" });

                    if (data?.results) {
                        evidenceData = [...evidenceData, ...data.results];
                        nextUrl = data.next;
                    } else {
                        nextUrl = null;
                    }
                }

                setItems(evidenceData);

                const initialPositions = evidenceData.map((ev, index) => ({
                    id: ev.id,
                    x: index * 250,
                    y: 0,
                }));

                setItemPositions(initialPositions);

                const prefs = await apiClient("/accounts/preferences/", { method: "GET" });

                const prefKey = `detective_board_case_${caseId}`;
                const boardPref = prefs.find((p: any) => p.key === prefKey);
                if (boardPref?.value) {
                    try {
                        const savedBoard = JSON.parse(boardPref.value);
                        if (savedBoard.itemPositions) setItemPositions(savedBoard.itemPositions);
                        if (savedBoard.connections) setConnections(savedBoard.connections);
                    } catch (e) {
                        console.error("Failed to parse saved board state", e);
                    }
                }
            } catch (error) {
                console.error(error);
            }
            await loadSuspects();
        };

        loadData();
    }, [caseId]);

    const loadSuspects = async () => {
        setLoadingSuspects(true);
        try {
            let allSuspects: any[] = [];
            let nextUrl: string | null = `/suspects/?case=${caseId}`;

            while (nextUrl) {
                const data: any = await apiClient(nextUrl, { method: "GET" });

                if (data?.results) {
                    allSuspects = [...allSuspects, ...data.results];
                    nextUrl = data.next;
                } else {
                    nextUrl = null;
                }
            }

            setSuspects(allSuspects);
        } catch (error) {
            console.error("Failed to load suspects", error);
        } finally {
            setLoadingSuspects(false);
        }
    };

    const handleCreateSuspect = async (e: React.SubmitEvent) => {
        e.preventDefault();
        setCreatingSuspect(true);

        try {

            const formData = new FormData();
            formData.append("first_name", suspectForm.first_name);
            formData.append("last_name", suspectForm.last_name);
            formData.append("national_id", suspectForm.national_id);
            formData.append("case", String(caseId));

            if (suspectForm.image) {
                formData.append("image", suspectForm.image);
            }

            await apiClient("/suspects/", {
                method: "POST",
                data: formData,
                headers: {
                    "Content-Type": "multipart/form-data",
                },
            });

            setSuspectForm({
                image: null,
                first_name: "",
                last_name: "",
                national_id: "",
            });
        } catch (error) {
            console.error(error);
            alert("خطا در اعلام مظنون: " + error);
        } finally {
            setCreatingSuspect(false);
        }
        await loadSuspects();
    };

    // Save board state
    const handleSave = () => {
        apiClient("/accounts/preferences/", {
            method: "PATCH",
            data: [{key: `detective_board_case_${caseId}`, value: JSON.stringify({
                    itemPositions: itemPositions,
                    connections: connections,
                })}],
        }).catch((error) => {
            console.error(error);
            alert("خطا در ذخیره‌ی تخته: " + error);
        })
    };

    // Canvas panning
    const handlePanStart = (e: React.MouseEvent) => {
        if ((e.target as HTMLElement).dataset.type !== "board-item") {
            panRef.current = { x: offset.x, y: offset.y, startX: e.clientX, startY: e.clientY };
        }
    };

    const handlePanMove = (e: React.MouseEvent) => {
        if (!panRef.current) return;
        const dx = e.clientX - panRef.current.startX;
        const dy = e.clientY - panRef.current.startY;
        setOffset({ x: panRef.current.x + dx, y: panRef.current.y + dy });
    };

    const handlePanEnd = () => {
        panRef.current = null;
    };

    // Item dragging
    const handleItemDragStart = (id: number, e: React.MouseEvent) => {
        e.stopPropagation(); // prevent starting pan
        const startX = e.clientX;
        const startY = e.clientY;

        const pos = itemPositions.find((p) => p.id === id);
        if (!pos) return;

        const origX = pos.x;
        const origY = pos.y;

        const onMove = (moveEvent: MouseEvent) => {
            const dx = moveEvent.clientX - startX;
            const dy = moveEvent.clientY - startY;

            setItemPositions((prev) =>
                prev.map((p) =>
                    p.id === id ? { ...p, x: origX + dx, y: origY + dy } : p
                )
            );
        };

        const onUp = () => {
            document.removeEventListener("mousemove", onMove);
            document.removeEventListener("mouseup", onUp);
        };

        document.addEventListener("mousemove", onMove);
        document.addEventListener("mouseup", onUp);
    };

    const getCenter = (id: number) => {
        const pos = itemPositions.find((p) => p.id === id);
        if (!pos) return { x: 0, y: 0 };
        return { x: pos.x + 110, y: pos.y + 60 };
    };

    const renderContent = (ev: Evidence) => {
        if (ev.type === "vehicle") {
            return (
                <>
                    <div><strong>مدل:</strong> {ev.metadata.vehicleModel}</div>
                    <div><strong>رنگ:</strong> {ev.metadata.vehicleColor}</div>
                    <div>
                        <strong>شماره {ev.metadata.vehiclePlate ? "پلاک" : "سریال"}:</strong>{" "}
                        {ev.metadata.vehiclePlate || ev.metadata.vehicleSerial}
                    </div>
                </>
            );
        }

        if (ev.type === "id") {
            return (
                <>
                    {Object.entries(ev.metadata || {}).map(([k, v]) => (
                        <div key={k}><strong>{k}:</strong> {String(v)}</div>
                    ))}
                </>
            );
        }

        if (ev.type === "medical") {
            return (
                <>
                    {ev.files?.map((file) =>
                        [".png", ".jpg", ".jpeg", ".webp", ".gif"].some((ext) =>
                            file.file.toLowerCase().endsWith(ext)
                        ) ? (
                            <img key={file.id} src={file.file} style={{ width: "100%", marginTop: 6 }} alt="evidence" />
                        ) : null
                    )}
                </>
            );
        }

        if (ev.type === "testimony") {
            return (
                <>
                    {ev.files?.map((file) => {
                        const url = file.file.toLowerCase();
                        if (url.match(/\.(png|jpg|jpeg|gif|webp)$/))
                            return <img key={file.id} src={file.file} style={{ width: "100%", marginTop: 6 }} alt="evidence" />;
                        if (url.match(/\.(mp4|webm|ogg)$/))
                            return <video key={file.id} src={file.file} controls style={{ width: "100%", marginTop: 6 }} />;
                        if (url.match(/\.(mp3|wav|ogg)$/))
                            return <audio key={file.id} src={file.file} controls style={{ width: "100%", marginTop: 6 }} />;
                        return null;
                    })}
                </>
            );
        }

        return null;
    };

    const exportToImage = async () => {
        if (!canvasRef.current) return;

        try {
            const originalTransform = canvasRef.current.style.transform;
            const originalWidth = canvasRef.current.style.width;
            const originalHeight = canvasRef.current.style.height;

            canvasRef.current.style.transform = "none";

            const elements = Array.from(
                canvasRef.current.querySelectorAll('[data-type="board-item"]')
            ) as HTMLElement[];

            if (elements.length === 0) return;

            let minX = Infinity;
            let minY = Infinity;
            let maxX = -Infinity;
            let maxY = -Infinity;

            elements.forEach((el) => {
                const left = el.offsetLeft;
                const top = el.offsetTop;
                const width = el.offsetWidth;
                const height = el.offsetHeight;

                minX = Math.min(minX, left);
                minY = Math.min(minY, top);
                maxX = Math.max(maxX, left + width);
                maxY = Math.max(maxY, top + height);
            });

            const exportWidth = maxX - minX;
            const exportHeight = maxY - minY;

            elements.forEach((el) => {
                el.style.left = `${el.offsetLeft - minX}px`;
                el.style.top = `${el.offsetTop - minY}px`;
            });

            canvasRef.current.style.width = `${exportWidth}px`;
            canvasRef.current.style.height = `${exportHeight}px`;

            const dataUrl = await htmlToImage.toPng(canvasRef.current, {
                backgroundColor: "#c9a36a",
                cacheBust: true,
                width: exportWidth,
                height: exportHeight,
            });

            saveAs(dataUrl, `detective_board_case_${caseId}.png`);

            canvasRef.current.style.transform = originalTransform;
            canvasRef.current.style.width = originalWidth;
            canvasRef.current.style.height = originalHeight;

        } catch (error) {
            console.error(error);
        }
    };

    return (
        <>
            <button
                style={{ marginBottom: 12, padding: "8px 16px", cursor: "pointer" }}
                onClick={exportToImage}
            >
                خروجی به تصویر
            </button>

            <button
                style={{ marginBottom: 12, padding: "8px 16px", cursor: "pointer" }}
                onClick={handleSave}
            >
                ذخیره وضعیت تخته
            </button>

            <div
                style={containerStyle}
                onMouseDown={handlePanStart}
                onMouseMove={handlePanMove}
                onMouseUp={handlePanEnd}
                onMouseLeave={handlePanEnd}
            >
                <div
                    ref={canvasRef}
                    style={{
                        ...canvasStyle,
                        transform: `translate(${offset.x}px, ${offset.y}px)`,
                    }}
                >
                    <svg width="100%" height="100%" style={{ position: "absolute", top: 0 }}>
                        {connections.map((conn) => {
                            const from = getCenter(conn.from);
                            const to = getCenter(conn.to);

                            return (
                                <g key={conn.id} style={{ cursor: "pointer" }} onClick={() => setConnections(prev => prev.filter(c => c.id !== conn.id))}>
                                    <line
                                        x1={from.x}
                                        y1={from.y}
                                        x2={to.x}
                                        y2={to.y}
                                        stroke="transparent"
                                    />
                                    <line
                                        x1={from.x}
                                        y1={from.y}
                                        x2={to.x}
                                        y2={to.y}
                                        stroke="red"
                                        strokeWidth={2}
                                    />
                                </g>
                            );
                        })}
                    </svg>

                    {items.map((item) => {
                        const pos = itemPositions.find(p => p.id === item.id) || { x: 0, y: 0 };
                        return (
                            <div
                                key={item.id}
                                data-type="board-item"
                                style={{
                                    ...itemStyle,
                                    left: pos.x,
                                    top: pos.y,
                                    border: selected === item.id ? "2px solid red" : "1px solid #ccc",
                                }}
                                onMouseDown={(e) => handleItemDragStart(item.id, e)}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    if (!selected) setSelected(item.id);
                                    else if (selected !== item.id) {
                                        const exists = connections.some(
                                            (c) =>
                                                (c.from === selected && c.to === item.id) ||
                                                (c.from === item.id && c.to === selected)
                                        );
                                        if (!exists) {
                                            setConnections(prev => [
                                                ...prev,
                                                {id: crypto.randomUUID(), from: selected, to: item.id}
                                            ]);
                                        }
                                        setSelected(null);
                                    }
                                    else {
                                        setSelected(null);
                                    }
                                }}
                            >
                                <strong>{item.title}</strong>
                                <div style={{ fontSize: 12, marginBottom: 6 }}>نوع: {localize(item.type)}</div>
                                {renderContent(item)}
                            </div>
                        );
                    })}
                </div>
            </div>

            <div style={{
                marginTop: 24,
                padding: 16,
                background: "#efe2c6",
                border: "2px solid #8b5a2b",
                borderRadius: 6,
            }}>
                <h3>مظنونین پرونده</h3>

                {loadingSuspects && <div>در حال بارگذاری...</div>}

                {!loadingSuspects && suspects.length === 0 && (
                    <div>هنوز مظنونی وجود ندارد.</div>
                )}

                <div style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fill, minmax(220px, 1fr))",
                    gap: 12,
                    marginTop: 12,
                }}>
                    {loadingSuspects
                        ? Array.from({ length: 6 }).map((_, i) => (
                            <div
                                key={i}
                                style={{
                                    background: "#fff",
                                    padding: 12,
                                    borderRadius: 6,
                                    boxShadow: "0 2px 6px rgba(0,0,0,0.2)",
                                }}
                            >
                                <Skeleton width="100%" height={140} />
                                <div style={{ marginTop: 8 }}>
                                    <Skeleton width="60%" height={20} />
                                </div>
                                <div style={{ marginTop: 4 }}>
                                    <Skeleton width="40%" height={16} />
                                </div>
                                <div style={{ marginTop: 8 }}>
                                    <Skeleton width="50%" height={20} />
                                </div>
                            </div>
                        ))
                        : suspects.map((suspect) => (
                            <div
                                key={suspect.id}
                                style={{
                                    background: "#fff",
                                    padding: 12,
                                    borderRadius: 6,
                                    boxShadow: "0 2px 6px rgba(0,0,0,0.2)",
                                }}
                            >
                                {suspect.image && (
                                    <img
                                        src={suspect.image}
                                        alt="suspect"
                                        style={{ width: "100%", borderRadius: 4, marginBottom: 8 }}
                                    />
                                )}

                                <div>
                                    <strong>
                                        {suspect.first_name} {suspect.last_name}
                                    </strong>
                                </div>

                                <div style={{ fontSize: 12, marginTop: 4 }}>
                                    کد ملی: {suspect.national_id}
                                </div>

                                <div style={{
                                    marginTop: 8,
                                    padding: "4px 8px",
                                    borderRadius: 4,
                                    fontSize: 12,
                                    display: "inline-block",
                                    background: "#d9edf7",
                                }}>
                                    وضعیت: {localize(suspect.status)}
                                </div>
                            </div>
                        ))
                    }
                </div>
            </div>

            <div style={{
                marginTop: 24,
                padding: 16,
                background: "#f5e6cc",
                border: "2px solid #8b5a2b",
                borderRadius: 6,
            }}>
                <h3>اعلام مظنون جدید</h3>

                <form onSubmit={handleCreateSuspect} style={{ display: "flex", flexDirection: "column", gap: 8, maxWidth: 400 }}>
                    <label>
                        تصویر مظنون
                        <input
                            type="file"
                            accept="image/*"
                            onChange={(e) =>
                                setSuspectForm({
                                    ...suspectForm,
                                    image: e.target.files ? e.target.files[0] : null,
                                })
                            }
                        />
                    </label>


                    <input
                        placeholder="نام"
                        required
                        value={suspectForm.first_name}
                        onChange={(e) => setSuspectForm({ ...suspectForm, first_name: e.target.value })}
                    />

                    <input
                        placeholder="نام خانوادگی"
                        required
                        value={suspectForm.last_name}
                        onChange={(e) => setSuspectForm({ ...suspectForm, last_name: e.target.value })}
                    />

                    <input
                        placeholder="کد ملی"
                        required
                        value={suspectForm.national_id}
                        onChange={(e) => setSuspectForm({ ...suspectForm, national_id: e.target.value })}
                    />

                    <button
                        type="submit"
                        disabled={creatingSuspect}
                        style={{ padding: "8px 12px", cursor: "pointer" }}
                    >
                        {creatingSuspect ? "در حال ثبت..." : "ثبت مظنون"}
                    </button>
                </form>
            </div>
        </>
    );
};

export default DetectiveBoard;