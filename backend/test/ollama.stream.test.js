const { test, before, after } = require("node:test")
const assert = require("node:assert/strict")
const http = require("node:http")
const path = require("node:path")
const { sampleReport } = require("./fixtures")

let server
let lastRequest
let mode
let openStreams = 0

before(async () => {
    server = http.createServer((req, res) => {
        let body = ""
        req.on("data", (c) => { body += c })
        req.on("end", () => {
            lastRequest = JSON.parse(body)
            if (mode === "missing") {
                res.writeHead(404, { "Content-Type": "application/json" })
                return res.end(JSON.stringify({ error: "model not found" }))
            }
            res.writeHead(200, { "Content-Type": "application/x-ndjson" })
            openStreams++
            res.on("close", () => { openStreams-- })
            if (mode === "hang") return

            // Stream the report in small pieces, like Ollama does token by token.
            const text = mode === "truncated"
                ? JSON.stringify(sampleReport).slice(0, 60)
                : JSON.stringify(sampleReport)
            const pieces = text.match(/.{1,20}/g)
            let i = 0
            const timer = setInterval(() => {
                if (i < pieces.length) {
                    res.write(JSON.stringify({ message: { role: "assistant", content: pieces[i++] }, done: false }) + "\n")
                } else {
                    clearInterval(timer)
                    res.end(JSON.stringify({ message: { role: "assistant", content: "" }, done: true, done_reason: mode === "truncated" ? "length" : "stop" }) + "\n")
                }
            }, 5)
        })
    })
    await new Promise((r) => server.listen(0, "127.0.0.1", r))

    process.env.OLLAMA_HOST = `http://127.0.0.1:${server.address().port}`
    process.env.MONGO_URL ??= "mongodb://unused"
    process.env.JWT_SECRET ??= "test-secret"
})

after(() => server.close())

const input = { resume: "R".repeat(20000), selfDescription: "", jobDescription: "Backend role" }

function load(timeoutMinutes = "10") {
    process.env.AI_TIMEOUT_MINUTES = timeoutMinutes
    for (const key of Object.keys(require.cache)) {
        if (key.includes(`${path.sep}src${path.sep}`)) delete require.cache[key]
    }
    return require("../src/services/ai.service")
}

test("streams the response and sends context and output limits", async () => {
    mode = "ok"
    const report = await load().generateInterviewReport(input)
    assert.equal(report.title, sampleReport.title)
    assert.equal(lastRequest.stream, true)
    assert.equal(lastRequest.options.num_ctx, 8192)
    assert.equal(lastRequest.options.num_predict, 4000)
    assert.equal(lastRequest.format.type, "object")
    assert.equal((lastRequest.messages[0].content.match(/R{100,}/) || [""])[0].length, 8000)
})

test("truncated output becomes a clear 502", async () => {
    mode = "truncated"
    await assert.rejects(load().generateInterviewReport(input), { statusCode: 502 })
})

test("missing model becomes a 503 with the pull command", async () => {
    mode = "missing"
    await assert.rejects(load().generateInterviewReport(input), { statusCode: 503, message: /ollama pull/ })
})

test("a hung model hits our timeout, returns 504 and closes the stream", async () => {
    mode = "hang"
    // 0.001 minutes = 60 ms
    await assert.rejects(load("0.001").generateInterviewReport(input), { statusCode: 504, message: /smaller model/ })
    await new Promise((r) => setTimeout(r, 50))
    assert.equal(openStreams, 0)
})

test("a cancelled request stops the stream", async () => {
    mode = "hang"
    const controller = new AbortController()
    const pending = load().generateInterviewReport({ ...input, signal: controller.signal })
    setTimeout(() => controller.abort(), 50)
    await assert.rejects(pending, { statusCode: 499 })
    await new Promise((r) => setTimeout(r, 50))
    assert.equal(openStreams, 0)
})
