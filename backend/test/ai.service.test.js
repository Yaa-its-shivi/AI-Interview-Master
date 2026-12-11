const { test } = require("node:test")
const assert = require("node:assert/strict")

process.env.MONGO_URL ??= "mongodb://unused"
process.env.JWT_SECRET ??= "test-secret"

const { parseModelOutput } = require("../src/services/ai.service")
const { sampleReport } = require("./fixtures")

test("parses a valid model response and rounds the match score", () => {
    const report = parseModelOutput(JSON.stringify({ ...sampleReport, matchScore: 72.6 }))
    assert.equal(report.matchScore, 73)
    assert.equal(report.technicalQuestions.length, 1)
    assert.equal(report.preparationPlan[0].day, 1)
})

test("repairs slightly broken JSON and normalises severity casing", () => {
    const broken = JSON.stringify({
        ...sampleReport,
        skillGaps: [{ skill: "Redis", severity: "High" }],
    }).replace(/}$/, ",}")
    const report = parseModelOutput(broken)
    assert.equal(report.skillGaps[0].severity, "high")
})

test("coerces a string day number", () => {
    const report = parseModelOutput(JSON.stringify({
        ...sampleReport,
        preparationPlan: [{ day: "2", focus: "System design", tasks: ["Design a URL shortener"] }],
    }))
    assert.equal(report.preparationPlan[0].day, 2)
})

test("rejects a match score above 100", () => {
    assert.throws(() => parseModelOutput(JSON.stringify({ ...sampleReport, matchScore: 140 })))
})

test("rejects a report with missing questions", () => {
    assert.throws(() => parseModelOutput(JSON.stringify({ ...sampleReport, technicalQuestions: [] })))
})
