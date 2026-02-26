import React from "react";
import { Evidence } from "./EvidenceCard";
import {localize} from "../utils/locale";

interface Props {
    evidence: Evidence;
    onClose: () => void;
}

const overlayStyle: React.CSSProperties = {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100vw",
    height: "100vh",
    backgroundColor: "rgba(0,0,0,0.6)",
    zIndex: 2000,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
};

const dialogStyle: React.CSSProperties = {
    backgroundColor: "#fff",
    width: "600px",
    maxHeight: "90vh",
    overflowY: "auto",
    padding: "24px",
    borderRadius: 8,
};

const mediaStyle: React.CSSProperties = {
    width: "100%",
    maxWidth: "500px",
    borderRadius: 6,
    marginBottom: 12,
};

const sectionStyle: React.CSSProperties = {
    marginTop: 16,
};

const EvidenceModal: React.FC<Props> = ({ evidence, onClose }) => {

    const renderVehicleDetails = () => (
        <div style={sectionStyle}>
            <h3>اطلاعات وسیله نقلیه</h3>
            <p><strong>مدل:</strong> {evidence.metadata?.vehicleModel || "-"}</p>
            <p><strong>رنگ:</strong> {evidence.metadata?.vehicleColor || "-"}</p>
            {evidence.metadata?.vehiclePlate &&
                <p><strong>شماره پلاک:</strong> {evidence.metadata?.vehiclePlate}</p>
            }
            {evidence.metadata?.vehicleSerial &&
                <p><strong>شماره سریال:</strong> {evidence.metadata?.vehicleSerial}</p>
            }
        </div>
    );

    const renderIdDetails = () => {
        const entries = Object.entries(evidence.metadata || {});
        if (!entries.length) return null;

        return (
            <div style={sectionStyle}>
                <h3>اطلاعات مدرک شناسایی</h3>
                {entries.map(([key, value]) => (
                    <p key={key}>
                        <strong>{key}:</strong> {String(value)}
                    </p>
                ))}
            </div>
        );
    };

    const renderFiles = () => {
        if (!evidence.files || evidence.files.length === 0) {
            return <p>ضمیمه‌ای وجود ندارد</p>;
        }

        return evidence.files.map((file) => {
            const url = file.file.toLowerCase();

            const isImage = [".png", ".jpg", ".jpeg", ".webp", ".gif"]
                .some(ext => url.endsWith(ext));

            const isVideo = [".mp4", ".webm", ".ogg"]
                .some(ext => url.endsWith(ext));

            const isAudio = [".mp3", ".wav", ".ogg"]
                .some(ext => url.endsWith(ext));

            if (evidence.type === "medical" && !isImage) {
                return null;
            }

            return (
                <div key={file.id}>
                    {isImage && (
                        <img
                            src={file.file}
                            alt="فایل مدرک"
                            style={mediaStyle}
                        />
                    )}

                    {isVideo && evidence.type === "testimony" && (
                        <video
                            src={file.file}
                            controls
                            style={mediaStyle}
                        />
                    )}

                    {isAudio && evidence.type === "testimony" && (
                        <audio
                            src={file.file}
                            controls
                            style={{ width: "100%", marginBottom: 12 }}
                        />
                    )}

                    {!isImage && !isVideo && !isAudio && (
                        <a
                            href={file.file}
                            target="_blank"
                            rel="noreferrer"
                        >
                            نمایش فایل {file.file.split("/").pop()}
                        </a>
                    )}
                </div>
            );
        });
    };

    return (
        <div style={overlayStyle}>
            <div style={dialogStyle}>
                <h2>{evidence.title}</h2>

                <p><strong>نوع:</strong> {localize(evidence.type)}</p>

                <div style={sectionStyle}>
                    <strong>توضیحات:</strong>
                    <p>{evidence.description || "-"}</p>
                </div>

                {evidence.type === "vehicle" && renderVehicleDetails()}
                {evidence.type === "id" && renderIdDetails()}

                <div style={sectionStyle}>
                    <h3>ضمیمه‌ها</h3>
                    {renderFiles()}
                </div>

                <div style={{ marginTop: 24 }}>
                    <button onClick={onClose}>بستن</button>
                </div>
            </div>
        </div>
    );
};

export default EvidenceModal;