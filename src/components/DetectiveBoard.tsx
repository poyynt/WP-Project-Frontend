import React, { useEffect, useRef, useState } from "react";
import apiClient from "../utils/apiClient";
import { Evidence } from "./EvidenceCard";
import * as htmlToImage from "html-to-image";
import { saveAs } from "file-saver";

interface Props {
    caseId: number;
}

interface BoardItem extends Evidence {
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
    const [items, setItems] = useState<BoardItem[]>([]);
    const [connections, setConnections] = useState<Connection[]>([]);
    const [selected, setSelected] = useState<number | null>(null);

    // Pan offsets
    const [offset, setOffset] = useState({ x: 0, y: 0 });
    const panRef = useRef<{ x: number; y: number; startX: number; startY: number } | null>(null);

    const canvasRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        apiClient(`/cases/${caseId}`, {})
            .then((caseData) => {
                const data = caseData["evidences"];
                const positioned = data.map((ev: Evidence, index: number) => ({
                    ...ev,
                    x: index * 250,
                    y: 0,
                }));
                setItems(positioned);
            })
            .catch(() => {});
    }, [caseId]);

    const handleSave = () => {
        console.log(JSON.stringify({
            items: items,
            connections: connections,
        }));
    }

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

        const item = items.find((i) => i.id === id);
        if (!item) return;

        const origX = item.x;
        const origY = item.y;

        const onMove = (moveEvent: MouseEvent) => {
            const dx = moveEvent.clientX - startX;
            const dy = moveEvent.clientY - startY;

            setItems((prev) =>
                prev.map((i) =>
                    i.id === id ? { ...i, x: origX + dx, y: origY + dy } : i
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
        const item = items.find((i) => i.id === id);
        if (!item) return { x: 0, y: 0 };
        return { x: item.x + 110, y: item.y + 60 };
    };

    const renderContent = (ev: Evidence) => {
        if (ev.type === "vehicle") {
            return (
                <>
                    <div><strong>Model:</strong> {ev.metadata.vehicleModel}</div>
                    <div><strong>Color:</strong> {ev.metadata.vehicleColor}</div>
                    <div>
                        <strong>{ev.metadata.vehiclePlate ? "Plate" : "Serial"}:</strong>{" "}
                        {ev.metadata.vehiclePlate || ev.metadata.vehicleSerial}
                    </div>
                </>
            );
        }

        if (ev.type === "id") {
            return (
                <>
                    {Object.entries(ev.metadata || {}).map(([k, v]) => (
                        <div key={k}>
                            <strong>{k}:</strong> {String(v)}
                        </div>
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

    const exportToImage = () => {
        if (!canvasRef.current) return;
        htmlToImage.toPng(canvasRef.current, { cacheBust: true, backgroundColor: "#c9a36a" })
            .then((dataUrl) => saveAs(dataUrl, `detective_board_case_${caseId}.png`))
            .catch(console.error);
    };

    return (
        <>
            <button
                style={{ marginBottom: 12, padding: "8px 16px", cursor: "pointer" }}
                onClick={exportToImage}
            >
                Export Board as Image
            </button>

            <button
                style={{ marginBottom: 12, padding: "8px 16px", cursor: "pointer" }}
                onClick={handleSave}
            >
                Save
            </button>

            <div
                style={containerStyle}
                onMouseDown={handlePanStart}
                onMouseMove={handlePanMove}
                onMouseUp={handlePanEnd}
                onMouseLeave={handlePanEnd}
                data-type="board-canvas"
            >
                <div
                    ref={canvasRef}
                    style={{
                        ...canvasStyle,
                        transform: `translate(${offset.x}px, ${offset.y}px)`,
                    }}
                    data-type="board-canvas"
                >
                    <svg width="100%" height="100%" style={{ position: "absolute", top: 0 }}>
                        {connections.map((conn) => {
                            const from = getCenter(conn.from);
                            const to = getCenter(conn.to);
                            return (
                                <line
                                    key={conn.id}
                                    x1={from.x}
                                    y1={from.y}
                                    x2={to.x}
                                    y2={to.y}
                                    stroke="red"
                                    strokeWidth={2}
                                    style={{ cursor: "pointer" }}
                                    onClick={() => setConnections((prev) => prev.filter(c => c.id !== conn.id))}
                                />
                            );
                        })}
                    </svg>

                    {items.map((item) => (
                        <div
                            key={item.id}
                            data-type="board-item"
                            style={{
                                ...itemStyle,
                                left: item.x,
                                top: item.y,
                                border: selected === item.id ? "2px solid red" : "1px solid #ccc",
                            }}
                            onMouseDown={(e) => handleItemDragStart(item.id, e)}
                            onClick={(e) => {
                                e.stopPropagation();
                                if (!selected) setSelected(item.id);
                                else if (selected !== item.id) {
                                    setConnections(prev => [
                                        ...prev,
                                        { id: crypto.randomUUID(), from: selected, to: item.id }
                                    ]);
                                    setSelected(null);
                                }
                            }}
                        >
                            <strong>{item.title}</strong>
                            <div style={{ fontSize: 12, marginBottom: 6 }}>Type: {item.type}</div>
                            {renderContent(item)}
                        </div>
                    ))}
                </div>
            </div>
        </>
    );
};

export default DetectiveBoard;