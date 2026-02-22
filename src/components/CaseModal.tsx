import React, {useEffect, useState} from "react"
import EvidenceCard, {Evidence} from "./EvidenceCard"
import EvidenceModal from "./EvidenceModal"
import {Case} from "./CaseCard"
import apiClient from "../utils/apiClient";


interface Props {
    caseItem: Case | null
    onClose: () => void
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

const CaseModal: React.FC<Props> = ({caseItem, onClose}) => {
    const [selectedEvidence, setSelectedEvidence] = useState<Evidence | null>(null)
    const [evidences, setEvidences] = useState<Evidence[]>([])

    useEffect(() => {
        if (caseItem) {
            setEvidences(caseItem.evidences)
        }
    }, [caseItem])

    if (!caseItem) return null


    return (
        <div style={overlayStyle}>
            <div style={dialogStyle}>
                <div style={headerStyle}>
                    <h2 style={{margin: 0}}>{caseItem.title}</h2>
                    <button onClick={onClose} style={closeButtonStyle}>
                        ✕
                    </button>
                </div>

                {/* Body */}
                <div style={bodyStyle}>
                    <section style={{marginBottom: 32}}>
                        <h3>Case Details</h3>
                        <p><strong>Description:</strong> {caseItem.description}</p>
                        <p><strong>Status:</strong> {caseItem.status}</p>
                        <p><strong>Created:</strong> {new Date(caseItem.created_at).toLocaleString()}</p>
                    </section>

                    <section>
                        <h3>Evidences</h3>


                        {evidences.map((ev) => (
                            <EvidenceCard
                                key={ev.id}
                                evidence={ev}
                                onClick={() => setSelectedEvidence(ev)}
                            />
                        ))}
                    </section>
                </div>

                {selectedEvidence &&
                    <EvidenceModal
                        evidence={selectedEvidence}
                        onClose={() => setSelectedEvidence(null)}
                        onSaved={() => {
                            apiClient(`/evidences/${selectedEvidence.id}`, {}).then((newSelectedEvidence) => {
                                setEvidences(prev =>
                                    prev.map(ev =>
                                        ev.id === selectedEvidence.id ? newSelectedEvidence : ev
                                    )
                                )

                                setSelectedEvidence(null)
                            })
                        }}
                    />}
            </div>
        </div>
    )
}

export default CaseModal