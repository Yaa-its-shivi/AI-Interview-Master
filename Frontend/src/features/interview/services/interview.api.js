import api from "../../../lib/api"

export async function generateInterviewReport({ jobDescription, selfDescription, resumeFile }) {
    const formData = new FormData()
    formData.append("jobDescription", jobDescription)
    formData.append("selfDescription", selfDescription)
    if (resumeFile) {
        formData.append("resumeFile", resumeFile)
    }

    // Axios sets the multipart Content-Type (with its boundary) for FormData automatically.
    const { data } = await api.post("/api/interview", formData)
    return data
}

export async function getInterviewReportById(interviewId) {
    const { data } = await api.get(`/api/interview/report/${encodeURIComponent(interviewId)}`)
    return data
}

export async function getInterviewReports() {
    const { data } = await api.get("/api/interview/report")
    return data
}
