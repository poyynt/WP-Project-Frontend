import React, {useState} from "react"
import {Evidence} from "./EvidenceCard"
import apiClient from "../utils/apiClient";

interface Props {
    evidence: Evidence | null
    onClose: () => void
    onSaved: () => void
}

const EvidenceModal: React.FC<Props> = ({evidence, onClose, onSaved}) => {
    const [form, setForm] = useState<Evidence | null>(evidence)

    if (!form) return null

    const handleChange = (field: keyof Evidence, value: any) => {
        setForm({...form, [field]: value})
    }

    const handleSave = async () => {
        await apiClient(
            `/evidences/${form.id}/`, {
                method: "PATCH",
                data: form,
                headers: {
                    "Content-Type":
                        "application/json"
                }
            }
        )
        onSaved()
        onClose()
    }

    return (
        <div className="modal">
            <h3>Edit Evidence</h3>

            <input
                value={form.title}
                onChange={(e) => handleChange("title", e.target.value)}
            />

            <textarea
                value={form.description}
                onChange={(e) => handleChange("description", e.target.value)}
            />

            <textarea
                value={JSON.stringify(form.metadata, null, 2)}
                onChange={(e) =>
                    handleChange("metadata", JSON.parse(e.target.value))
                }
            />

            <button onClick={handleSave}>Save</button>
            <button onClick={onClose}>Close</button>
        </div>
    )
}

export default EvidenceModal