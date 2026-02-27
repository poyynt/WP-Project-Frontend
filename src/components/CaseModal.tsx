import React, {useEffect, useState} from "react"
import EvidenceCard, {Evidence} from "./EvidenceCard"
import EvidenceModal from "./EvidenceModal"
import {Case} from "./CaseCard"
import apiClient from "../utils/apiClient";
import {localize} from "../utils/locale";
import Skeleton from "./SkeletonLayout";

interface Props {
    caseItem: Case | null
    onClose: () => void
    showWorkflow: boolean
}

const overlayStyle: React.CSSProperties = {
    position: "fixed",
    top: 0,
    left: 0,
    width: "100vw",
    height: "100vh",
    backgroundColor: "rgba(0,0,0,0.6)",
    zIndex: 1000,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
}

const dialogStyle: React.CSSProperties = {
    backgroundColor: "#fff",
    width: "100%",
    height: "100%",
    display: "flex",
    flexDirection: "column",
}

const headerStyle: React.CSSProperties = {
    padding: "16px 24px",
    borderBottom: "1px solid #eee",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
}

const bodyStyle: React.CSSProperties = {
    padding: "24px",
    overflowY: "auto",
    flex: 1,
}

const closeButtonStyle: React.CSSProperties = {
    background: "none",
    border: "none",
    fontSize: 20,
    cursor: "pointer",
}

const CaseModal: React.FC<Props> = ({caseItem, onClose, showWorkflow}) => {
    const [selectedEvidence, setSelectedEvidence] = useState<Evidence | null>(null)
    const [newTitle, setNewTitle] = useState("");
    const [newDescription, setNewDescription] = useState("");
    const [newType, setNewType] = useState("other");
    const [evidences, setEvidences] = useState<Evidence[]>([]);
    const [newFiles, setNewFiles] = useState<FileList | null>(null);
    const [newMetadata, setNewMetadata] = useState<any>({});
    const [idFields, setIdFields] = useState<{ key: string; value: string }[]>([{key: "", value: ""}]);
    const [needsWorkflowAction, setNeedsWorkflowAction] = useState(false)
    const [failMessage, setFailMessage] = useState("")
    const [workflowMessage, setWorkflowMessage] = useState<string | null>(null)
    const [loadingWorkflow, setLoadingWorkflow] = useState(false)
    const [showCreateEvidence, setShowCreateEvidence] = useState(false)
    const [loading, setLoading] = useState<boolean>(false);

    useEffect(() => {
        if (caseItem) {
            const loadEvidences = async () => {
                setLoading(true)
                try {
                    let evidenceData: Evidence[] = [];
                    let nextUrl: string | null = `/evidences/?case=${caseItem.id}`;

                    while (nextUrl) {
                        const data: any = await apiClient(nextUrl, {method: "GET"});

                        if (data?.results) {
                            evidenceData = [...evidenceData, ...data.results];
                            nextUrl = data.next;
                        } else {
                            nextUrl = null;
                        }
                    }

                    setEvidences(evidenceData);
                } catch (error) {
                    console.error(error);
                } finally {
                    setLoading(false)
                }
            };

            const checkWorkflow = async () => {
                try {
                    const data: any[] = await apiClient("/cases/my_workflow", {})

                    const match = data.find(c => c.case_id === caseItem.id)
                    if (match) {
                        setNeedsWorkflowAction(true)
                        setWorkflowMessage(match.message || null)
                    } else {
                        setNeedsWorkflowAction(false)
                        setWorkflowMessage(null)
                    }
                } catch (err) {
                    console.error(err)
                }
            }

            const checkShowCreateEvidence = async () => {
                const userData = await apiClient("/accounts/profile/", {});
                const userRoles = userData.roles;

                const userRoleNames = userRoles.map((userRole: { name: string }) => userRole.name);
                const show = userRoleNames.some((role: string) => role !== "base" && role !== "complainant")
                setShowCreateEvidence(show)

            }

            loadEvidences();
            if (showWorkflow && caseItem.status !== "open") {
                checkWorkflow();
            }
            if (caseItem.status !== "closed") {
                checkShowCreateEvidence()
            }
        }
    }, [caseItem, showWorkflow]);

    if (!caseItem) return null

    const handleWorkflow = async (verdict: "pass" | "fail") => {
        if (!caseItem) return

        if (verdict === "fail" && !failMessage.trim()) {
            alert("پیام رد کردن الزامی است.")
            return
        }

        setLoadingWorkflow(true)

        try {
            await apiClient(`/cases/${caseItem.id}/workflow`, {
                method: "POST",
                data: verdict === "pass"
                    ? {verdict: "pass"}
                    : {verdict: "fail", message: failMessage}
            })

            setNeedsWorkflowAction(false)
            setFailMessage("")
        } catch (err) {
            console.error(err)
            alert("خطا در انجام عملیات: " + err)
        } finally {
            setLoadingWorkflow(false)
        }
    }

    const handleStartWorkflow = async () => {
        if (!caseItem) return

        try {
            await apiClient(`/cases/${caseItem.id}/workflow`, {
                method: "POST",
                data: {}
            })
            onClose()

        } catch (err) {
            console.error(err)
            alert("خطا در شروع گردش کار: " + err)
        }
    }

    const handleIdFieldChange = (
        index: number,
        field: "key" | "value",
        value: string
    ) => {
        setIdFields((prev) => {
            const updated = [...prev];
            updated[index] = {...updated[index], [field]: value};

            const cleaned = updated.filter(
                (f) => f.key.trim() !== "" || f.value.trim() !== ""
            );

            return [...cleaned, {key: "", value: ""}];
        });
    };

    const createEvidence = async () => {
        if (!newTitle) return alert("Title required");

        const formData = new FormData();
        formData.append("case", String(caseItem.id));
        formData.append("title", newTitle);
        formData.append("description", newDescription);
        formData.append("type", newType);

        let metadataToSend = {...newMetadata};
        if (newType === "id") {
            if (!newMetadata['نام']) {
                alert("نام کامل صاحب مدرک باید ثبت شود.")
                return
            }
            const filtered = idFields.filter(
                (f) => f.key.trim() !== "" && f.value.trim() !== ""
            );

            metadataToSend = {
                ...metadataToSend,
                ...Object.fromEntries(filtered.map((f) => [f.key, f.value])),
            };
        }
        formData.append("metadata", JSON.stringify(metadataToSend));

        if (newType === "medical" && !newFiles?.length) {
            alert("حداقل یک عکس باید برای مدارک پزشکی ثبت شود.")
            return
        }

        if (newType === "vehicle") {
            if ((newMetadata["vehiclePlate"] && newMetadata["vehicleSerial"]) ||
                (!newMetadata["vehiclePlate"] && !newMetadata["vehicleSerial"])) {
                alert("دقیقا یکی از شماره پلاک و شماره سریال وسیله نقلیه باید ثبت شود.")
                return
            }
            if (!newMetadata["vehicleModel"] || !newMetadata["vehicleColor"]) {
                alert("مدل و رنگ وسیله نقلیه باید ثبت شود.")
                return
            }
        }

        if (newFiles) {
            Array.from(newFiles).forEach((file) => {
                formData.append("files", file);
            });
        }

        try {
            const created = await apiClient("/evidences/", {
                method: "POST",
                data: formData,
                headers: {"Content-Type": "multipart/form-data"},
            });

            setEvidences((prev) => [...prev, created]);

            setNewTitle("");
            setNewDescription("");
            setNewType("other");
            setNewFiles(null);
            setNewMetadata({});
            setIdFields([{key: "", value: ""}]);
        } catch (err) {
            console.error(err);
            alert("خطا در ایجاد مدرک: " + err);
        }
    };

    return (
        <div style={overlayStyle}>
            <div style={dialogStyle}>
                <div style={headerStyle}>
                    <h2 style={{margin: 0}}>{caseItem.title}</h2>
                    <button onClick={onClose} style={closeButtonStyle}>
                        بستن
                    </button>
                </div>

                <div style={bodyStyle}>
                    <section style={{marginBottom: 32}}>
                        <h3>اطلاعات پرونده</h3>
                        <p><strong>توضیحات:</strong> {caseItem.description}</p>
                        <p><strong>وضعیت:</strong> {localize(caseItem.status)}</p>
                        <p><strong>تاریخ ایجاد:</strong> {new Date(caseItem.created_at).toLocaleString()}</p>
                    </section>

                    <section>
                        <h3>مدارک و شواهد</h3>

                        {loading? (
                            <>
                                <Skeleton width="100%" height="5em" />
                                <Skeleton width="100%" height="5em" />
                                <Skeleton width="100%" height="5em" />
                            </>
                        ) :

                            (evidences.map((ev) => (
                            <EvidenceCard
                                key={ev.id}
                                evidence={ev}
                                onClick={() => setSelectedEvidence(ev)}
                            />
                        )))

                        }

                        {caseItem.status === "created" && (
                            <section style={{
                                marginTop: 24,
                                padding: 16,
                                border: "1px solid #eee",
                                borderRadius: 8,
                                background: "#f0f8ff"
                            }}>
                                <button
                                    onClick={handleStartWorkflow}
                                    style={{
                                        backgroundColor: "#3498db",
                                        color: "white",
                                        border: "none",
                                        padding: "8px 16px",
                                        cursor: "pointer",
                                        borderRadius: 4
                                    }}
                                >
                                    شروع گردش کار
                                </button>
                            </section>
                        )}

                        {needsWorkflowAction && (
                            <section style={{
                                marginTop: 24,
                                padding: 16,
                                border: "1px solid #eee",
                                borderRadius: 8,
                                background: "#fafafa"
                            }}>
                                <h3>گردش کار</h3>

                                {workflowMessage && (
                                    <div style={{
                                        marginBottom: 16,
                                        padding: 12,
                                        backgroundColor: "#fff3cd",
                                        border: "1px solid #ffeeba",
                                        borderRadius: 6
                                    }}>
                                        <strong>پیام:</strong>
                                        <div>{workflowMessage}</div>
                                    </div>
                                )}

                                <div style={{display: "flex", gap: 12, marginBottom: 12}}>
                                    <button
                                        onClick={() => handleWorkflow("pass")}
                                        disabled={loadingWorkflow}
                                        style={{
                                            backgroundColor: "#2ecc71",
                                            color: "white",
                                            border: "none",
                                            padding: "8px 16px",
                                            cursor: "pointer",
                                            borderRadius: 4
                                        }}
                                    >
                                        تایید
                                    </button>

                                    <button
                                        onClick={() => handleWorkflow("fail")}
                                        disabled={loadingWorkflow}
                                        style={{
                                            backgroundColor: "#e74c3c",
                                            color: "white",
                                            border: "none",
                                            padding: "8px 16px",
                                            cursor: "pointer",
                                            borderRadius: 4
                                        }}
                                    >
                                        رد
                                    </button>
                                </div>

                                <textarea
                                    placeholder="پیام در صورت رد کردن"
                                    value={failMessage}
                                    onChange={(e) => setFailMessage(e.target.value)}
                                    style={{
                                        width: "100%",
                                        minHeight: 80,
                                        padding: "8px",
                                        borderRadius: 4,
                                        border: "1px solid #ddd"
                                    }}
                                />
                            </section>
                        )}
                        {showCreateEvidence && <>
                            <h3 style={{marginTop: 32}}>ثبت شواهد جدید</h3>

                            <div style={{marginBottom: 16}}>
                                <input
                                    placeholder="عنوان"
                                    value={newTitle}
                                    required
                                    onChange={(e) => setNewTitle(e.target.value)}
                                    style={{
                                        width: "100%",
                                        padding: "8px",
                                        marginBottom: "8px",
                                        borderRadius: 4,
                                        border: "1px solid #ddd"
                                    }}
                                />
                            </div>

                            <div style={{marginBottom: 16}}>
                            <textarea
                                placeholder="توضیحات"
                                value={newDescription}
                                required
                                onChange={(e) => setNewDescription(e.target.value)}
                                style={{
                                    width: "100%",
                                    padding: "8px",
                                    marginBottom: "8px",
                                    borderRadius: 4,
                                    border: "1px solid #ddd"
                                }}
                            />
                            </div>

                            <div style={{marginBottom: 16}}>
                                <select
                                    value={newType}
                                    required
                                    onChange={(e) => setNewType(e.target.value)}
                                    style={{
                                        width: "100%",
                                        padding: "8px",
                                        marginBottom: "8px",
                                        borderRadius: 4,
                                        border: "1px solid #ddd"
                                    }}
                                >
                                    <option value="testimony">{localize("testimony")}</option>
                                    <option value="medical">{localize("medical")}</option>
                                    <option value="vehicle">{localize("vehicle")}</option>
                                    <option value="id">{localize("id")}</option>
                                    <option value="other">{localize("other")}</option>
                                </select>
                            </div>

                {newType === "testimony" &&
                    <input
                        type="file"
                        multiple
                        accept="audio/*,video/*,image/*"
                        onChange={(e) => setNewFiles(e.target.files)}
                        style={{
                            width: "100%",
                            padding: "8px",
                            marginBottom: "8px",
                            borderRadius: 4,
                            border: "1px solid #ddd"
                        }}
                    />
                }
                {newType === "medical" &&
                    <input
                        type="file"
                        multiple
                        required
                        accept="image/*"
                        onChange={(e) => setNewFiles(e.target.files)}
                        style={{
                            width: "100%",
                            padding: "8px",
                            marginBottom: "8px",
                            borderRadius: 4,
                            border: "1px solid #ddd"
                        }}
                    />
                }
                {newType === "vehicle" &&
                    <>
                        <input
                            placeholder="مدل"
                            required
                            value={newMetadata['vehicleModel']}
                            onChange={(e) => setNewMetadata({...newMetadata, 'vehicleModel': e.target.value})}
                            style={{
                                width: "100%",
                                padding: "8px",
                                marginBottom: "8px",
                                borderRadius: 4,
                                border: "1px solid #ddd"
                            }}
                        />
                        <input
                            placeholder="رنگ"
                            required
                            value={newMetadata['vehicleColor']}
                            onChange={(e) => setNewMetadata({...newMetadata, 'vehicleColor': e.target.value})}
                            style={{
                                width: "100%",
                                padding: "8px",
                                marginBottom: "8px",
                                borderRadius: 4,
                                border: "1px solid #ddd"
                            }}
                        />
                        <input
                            placeholder="شماره پلاک"
                            value={newMetadata['vehiclePlate']}
                            onChange={(e) => setNewMetadata({...newMetadata, 'vehiclePlate': e.target.value})}
                            style={{
                                width: "100%",
                                padding: "8px",
                                marginBottom: "8px",
                                borderRadius: 4,
                                border: "1px solid #ddd"
                            }}
                        />
                        <input
                            placeholder="شماره سریال"
                            value={newMetadata['vehicleSerial']}
                            onChange={(e) => setNewMetadata({...newMetadata, 'vehicleSerial': e.target.value})}
                            style={{
                                width: "100%",
                                padding: "8px",
                                marginBottom: "8px",
                                borderRadius: 4,
                                border: "1px solid #ddd"
                            }}
                        />
                    </>
                }
                {newType === "id" &&
                    <>
                        <div style={{display: "flex", gap: 8, marginBottom: 8}}>
                            <input
                                value="نام"
                                readOnly
                                style={{
                                    width: "25%",
                                    padding: "8px",
                                    borderRadius: 4,
                                    border: "1px solid #ddd"
                                }}
                            />
                            <input
                                placeholder="نام کامل صاحب مدرک"
                                required
                                value={newMetadata['Name']}
                                onChange={(e) => setNewMetadata({...newMetadata, 'Name': e.target.value})}
                                style={{
                                    width: "75%",
                                    padding: "8px",
                                    marginBottom: "8px",
                                    borderRadius: 4,
                                    border: "1px solid #ddd"
                                }}
                            />
                        </div>
                        {idFields.map((field, index) => (
                            <div key={index} style={{display: "flex", gap: 8, marginBottom: 8}}>
                                <input
                                    placeholder="نام مشخصه"
                                    value={field.key}
                                    onChange={(e) => handleIdFieldChange(index, "key", e.target.value)}
                                    style={{
                                        width: "40%",
                                        padding: "8px",
                                        borderRadius: 4,
                                        border: "1px solid #ddd"
                                    }}
                                />
                                <input
                                    placeholder="مقدار مشخصه"
                                    value={field.value}
                                    onChange={(e) => handleIdFieldChange(index, "value", e.target.value)}
                                    style={{
                                        width: "40%",
                                        padding: "8px",
                                        borderRadius: 4,
                                        border: "1px solid #ddd"
                                    }}
                                />
                            </div>
                        ))}
                    </>
                }

                            <button
                                onClick={createEvidence}
                                style={{
                                    backgroundColor: "#3498db",
                                    color: "white",
                                    border: "none",
                                    padding: "8px 16px",
                                    cursor: "pointer",
                                    borderRadius: 4,
                                    marginTop: 16
                                }}
                            >
                                ثبت شواهد
                            </button>
                        </>
                        }
                    </section>
                </div>

                {
                    selectedEvidence &&
                    <EvidenceModal
                        evidence={selectedEvidence}
                        onClose={() => setSelectedEvidence(null)}
                    />
                }
            </div>
        </div>
    )
}

export default CaseModal