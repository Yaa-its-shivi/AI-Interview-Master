export const MAX_JOB_DESCRIPTION_LENGTH = 5000
export const MAX_SELF_DESCRIPTION_LENGTH = 2000
export const MAX_RESUME_SIZE_MB = 3

export function scoreLevel(score) {
    if (score >= 80) return "high"
    if (score >= 60) return "mid"
    return "low"
}

export const SCORE_SUMMARY = {
    high: "Strong match for this role",
    mid: "Good match with a few gaps to close",
    low: "Significant gaps to work on",
}
