import React from "react"
import {Evidence} from "./EvidenceCard";
import {localize} from "../utils/locale";

export interface Case {
    id: number
    title: string
    description: string
    status: string
    created_at: string
    evidences: Evidence[]
}

interface Props {
    caseItem: Case
    onClick: () => void
}

const CaseCard: React.FC<Props> = ({ caseItem, onClick }) => {
    return (
        <div
            onClick={onClick}
            style={{
                border: "1px solid #ddd",
                padding: 16,
                borderRadius: 8,
                marginBottom: 12,
                cursor: "pointer",
            }}
        >
            <h3>{caseItem.title}</h3>
            <p>{caseItem.description}</p>
            <strong>وضعیت: {localize(caseItem.status)}</strong>
        </div>
    )
}

export default CaseCard