import React from "react"

export interface EvidenceFile {
    id: number;
    file: string;
}

export interface Evidence {
    id: number
    case: number
    type: string
    title: string
    description: string
    metadata: Record<string, any>
    recorded_at: string
    files?: EvidenceFile[]
}

interface Props {
    evidence: Evidence
    onClick: () => void
}

const EvidenceCard: React.FC<Props> = ({ evidence, onClick }) => {
    return (
        <div
            onClick={onClick}
            style={{
                border: "1px solid #ccc",
                padding: 12,
                borderRadius: 6,
                marginBottom: 8,
                cursor: "pointer",
            }}
        >
            <h4>{evidence.title}</h4>
            <p>Type: {evidence.type}</p>
        </div>
    )
}

export default EvidenceCard