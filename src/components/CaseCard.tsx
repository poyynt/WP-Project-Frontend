import React, {useEffect, useState} from "react"
import {Evidence} from "./EvidenceCard";
import {localize} from "../utils/locale";
import apiClient from "../utils/apiClient";
import Skeleton from "./SkeletonLayout";

export interface Case {
    id: number
    title: string
    description: string
    status: string
    created_at: string
    evidences: Evidence[]
    complainants: number[]
}

interface Props {
    caseItem: Case
    onClick: () => void
    detailed?: boolean
}

const CaseCard: React.FC<Props> = ({caseItem, onClick, detailed = false}) => {
    const [evidences, setEvidences] = useState<any[]>([])
    const [suspects, setSuspects] = useState<any[]>([])
    const [complainants, setComplainants] = useState<any[]>([])
    const [workflowPeople, setWorkflowPeople] = useState<any[]>([])
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        if (!detailed) return;
        setLoading(true)

        const loadDetails = async () => {
            try {
                const ev = await apiClient(`/evidences/?case=${caseItem.id}`, {})
                setEvidences(ev.results || ev)

                const sus = await apiClient(`/suspects/?case=${caseItem.id}`, {})
                setSuspects(sus.results || sus)

                setComplainants(caseItem.complainants || []);

                const wf = await apiClient(`/cases/${caseItem.id}/workflow/`, {})
                setWorkflowPeople(wf.results || wf)

            } catch (err) {
                console.error(err)
            } finally {
                setLoading(false)
            }
        }

        loadDetails()
    }, [detailed, caseItem.id])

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
            {detailed && (
                <>
                    {loading ? (
                        <Skeleton width="50%" height={20} />
                    ) : (
                        <>
                            <p>تاریخ تشکیل: {new Date(caseItem.created_at).toLocaleString()}</p>
                            <h4>شواهد</h4>
                            <table width="100%" border={1} cellPadding={6}>
                                <thead>
                                <tr>
                                    <th>عنوان</th>
                                    <th>نوع</th>
                                </tr>
                                </thead>
                                <tbody>
                                {evidences.map((ev) => (
                                    <tr key={ev.id}>
                                        <td>{ev.title}</td>
                                        <td>{localize(ev.type)}</td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </>
                    )}

                    {loading ? (
                        <Skeleton width="50%" height={20} />
                    ) : (
                        <>
                            <table width="100%" border={1} cellPadding={6}>
                                <thead>
                                <tr>
                                    <th>نام</th>
                                    <th>کد ملی</th>
                                    <th>وضعیت</th>
                                </tr>
                                </thead>
                                <tbody>
                                {suspects.map((s) => (
                                    <tr key={s.id}>
                                        <td>{s.first_name} {s.last_name}</td>
                                        <td>{s.national_id}</td>
                                        <td>{localize(s.status)}</td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </>
                    )}

                    {loading ? (
                        <Skeleton width="50%" height={20} />
                    ) : (
                        <>
                            <h4 style={{ marginTop: 16 }}>شاکیان</h4>
                            <table width="100%" border={1} cellPadding={6}>
                                <thead>
                                <tr>
                                    <th>نام</th>
                                </tr>
                                </thead>
                                <tbody>
                                {complainants.map((c) => (
                                    <tr key={c.id}>
                                        <td>{c.first_name} {c.last_name}</td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </>
                    )}

                    {loading ? (
                        <Skeleton width="50%" height={20} />
                    ) : (
                        <>
                            <h4 style={{ marginTop: 16 }}>افراد درگیر در روند پرونده</h4>
                            <table width="100%" border={1} cellPadding={6}>
                                <thead>
                                <tr>
                                    <th>نام</th>
                                    <th>نقش</th>
                                </tr>
                                </thead>
                                <tbody>
                                {workflowPeople.map((w, index) => (
                                    <tr key={index}>
                                        <td>{w.first_name} {w.last_name}</td>
                                        <td>{w.roles.map((role: string) => localize(role)).join(", ")}</td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        </>
                    )}
                </>
            )}
        </div>
    );
};

export default CaseCard;