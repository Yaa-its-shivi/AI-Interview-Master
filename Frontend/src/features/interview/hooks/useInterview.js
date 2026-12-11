import { useCallback, useEffect, useState } from "react"
import {
    generateInterviewReport,
    getInterviewReportById,
    getInterviewReports,
} from "../services/interview.api"
import { getErrorMessage } from "../../../lib/api"

export function useReportList() {
    const [state, setState] = useState({ reports: [], loading: true, error: "" })

    useEffect(() => {
        let cancelled = false
        getInterviewReports()
            .then((data) => {
                if (!cancelled) setState({ reports: data.interviewReports, loading: false, error: "" })
            })
            .catch((err) => {
                if (!cancelled) setState({ reports: [], loading: false, error: getErrorMessage(err, "Could not load your interview plans.") })
            })
        return () => {
            cancelled = true
        }
    }, [])

    return state
}

export function useReport(interviewId) {
    const [result, setResult] = useState({ id: null, report: null, error: "" })

    useEffect(() => {
        let cancelled = false
        getInterviewReportById(interviewId)
            .then((data) => {
                if (!cancelled) setResult({ id: interviewId, report: data.interviewReport, error: "" })
            })
            .catch((err) => {
                if (!cancelled) setResult({ id: interviewId, report: null, error: getErrorMessage(err, "Could not load this interview plan.") })
            })
        return () => {
            cancelled = true
        }
    }, [interviewId])

    // Until the result matches the current id, treat it as loading so a previous report never flashes.
    const loading = result.id !== interviewId
    return {
        loading,
        report: loading ? null : result.report,
        error: loading ? "" : result.error,
    }
}

export function useGenerateReport() {
    const [generating, setGenerating] = useState(false)

    const generate = useCallback(async (input) => {
        setGenerating(true)
        try {
            const data = await generateInterviewReport(input)
            return data.interviewReport
        } finally {
            setGenerating(false)
        }
    }, [])

    return { generate, generating }
}
