import React, {useEffect, useState} from "react";
import CaseCard, {Case} from "./CaseCard";
import CaseModal from "./CaseModal";
import apiClient from "../utils/apiClient";
import {PaginatedResponse} from "../utils/types";
import Skeleton from "./SkeletonLayout";

interface Props {
    showWorkflow?: boolean;
    detailed?: boolean;
}

const CasesView: React.FC<Props> = ({showWorkflow = false, detailed = false}) => {
    const [cases, setCases] = useState<Case[]>([]);
    const [selectedCase, setSelectedCase] = useState<Case | null>(null);
    const [nextPage, setNextPage] = useState<string | null>(null);
    const [prevPage, setPrevPage] = useState<string | null>(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchCases("/cases/");
    }, [showWorkflow]);

    const fetchCases = async (url: string) => {
        setLoading(true);
        let data: PaginatedResponse<Case> = await apiClient(url, {});

        if (showWorkflow) {
            const workflowCases = await apiClient(`/cases/my_workflow`, {});
            const workflowCaseIds = workflowCases.map((caseItem: { id: number }) => caseItem.id);
            data.results = data.results.filter((caseItem) => workflowCaseIds.includes(caseItem.id));
        }

        setCases(data.results);
        setNextPage(data.next);
        setPrevPage(data.previous);
        setLoading(false);
    };

    return (
        <div style={{padding: 24}}>
            <h1>
                {showWorkflow ? "پرونده‌های نیاز به بررسی" : (detailed ? "گزارش‌گیری کلی" : "پرونده‌ها")}
            </h1>

            {loading ? (
                Array.from({length: 5}).map((_, i) => (
                    <div key={i} style={{
                        border: "1px solid #ddd",
                        padding: 16,
                        borderRadius: 8,
                        marginBottom: 12,
                        cursor: "pointer",
                    }}>
                        <h3><Skeleton width="100%"/></h3>
                        <p><Skeleton width="100%"/></p>
                        <strong><Skeleton width="100%"/></strong>
                    </div>
                ))
            ) : (
                cases.map((c) => (
                    <CaseCard
                        key={c.id}
                        caseItem={c}
                        onClick={() => {
                            if (!detailed)
                                setSelectedCase(c)
                        }}
                        detailed={detailed}
                    />
                ))
            )}

            <div style={{marginTop: 16}}>
                <button
                    disabled={!prevPage}
                    onClick={() => prevPage && fetchCases(prevPage)}
                >
                    صفحه قبل
                </button>

                <button
                    disabled={!nextPage}
                    onClick={() => nextPage && fetchCases(nextPage)}
                    style={{marginLeft: 8}}
                >
                    صفحه بعد
                </button>
            </div>

            <CaseModal
                caseItem={selectedCase}
                onClose={() => setSelectedCase(null)}
                showWorkflow={showWorkflow}
            />
        </div>
    );
};

export default CasesView;