const { test, before, after, beforeEach } = require("node:test")
const assert = require("node:assert/strict")
const path = require("node:path")
const { MongoMemoryServer } = require("mongodb-memory-server")
const { sampleReport, makePdf } = require("./fixtures")

let mongo
let app
let mongoose
let aiCalls

before(async () => {
    mongo = await MongoMemoryServer.create()
    process.env.MONGO_URL = mongo.getUri()
    process.env.JWT_SECRET = "test-secret"

    // Replace the Ollama call so tests run without a local model.
    const aiServicePath = path.join(__dirname, "../src/services/ai.service.js")
    const realAiService = require(aiServicePath)
    require.cache[aiServicePath].exports = {
        ...realAiService,
        generateInterviewReport: async (input) => {
            aiCalls.push(input)
            return structuredClone(sampleReport)
        },
    }

    mongoose = require("mongoose")
    app = require("../src/app")
    await require("../src/config/db").connectToDB()
})

after(async () => {
    await mongoose.disconnect()
    await mongo.stop()
})

beforeEach(async () => {
    aiCalls = []
    await mongoose.connection.db.dropDatabase()
    await Promise.all(Object.values(mongoose.models).map((model) => model.syncIndexes()))
})

const request = () => require("supertest").agent(app)

async function registeredAgent(name = "alice") {
    const agent = request()
    const res = await agent.post("/api/auth/register").send({
        username: name,
        email: `${name}@Example.com `,
        password: "password123",
    })
    assert.equal(res.status, 201)
    agent.token = /token=([^;]+)/.exec(res.headers["set-cookie"][0])[1]
    return agent
}

test("register sets an httpOnly cookie and normalises the email", async () => {
    const res = await request().post("/api/auth/register").send({
        username: "bob", email: " Bob@Example.COM ", password: "password123",
    })
    assert.equal(res.status, 201)
    assert.equal(res.body.user.email, "bob@example.com")
    assert.equal(res.body.user.password, undefined)
    const cookie = res.headers["set-cookie"][0]
    assert.match(cookie, /HttpOnly/)
    assert.match(cookie, /SameSite=Lax/)
})

test("register rejects missing fields, short passwords and duplicates", async () => {
    assert.equal((await request().post("/api/auth/register").send({})).status, 400)
    assert.equal((await request().post("/api/auth/register").send({ username: "x1x", email: "a@b.co", password: "short" })).status, 400)
    assert.equal((await request().post("/api/auth/register").send({ username: "ab", email: "a@b.co", password: "password123" })).status, 400)
    assert.equal((await request().post("/api/auth/register").send({ username: "abc", email: "not-an-email", password: "password123" })).status, 400)
    await registeredAgent("carol")
    const dup = await request().post("/api/auth/register").send({ username: "carol", email: "other@x.com", password: "password123" })
    assert.equal(dup.status, 409)
})

test("login returns 401 for a wrong password and 200 for the right one", async () => {
    await registeredAgent("dave")
    const wrong = await request().post("/api/auth/login").send({ email: "dave@example.com", password: "nope-nope" })
    assert.equal(wrong.status, 401)
    const unknown = await request().post("/api/auth/login").send({ email: "ghost@example.com", password: "password123" })
    assert.equal(unknown.status, 401)
    const missing = await request().post("/api/auth/login").send({ email: "dave@example.com" })
    assert.equal(missing.status, 400)
    const ok = await request().post("/api/auth/login").send({ email: "DAVE@example.com", password: "password123" })
    assert.equal(ok.status, 200)
    assert.equal(ok.body.user.username, "dave")
})

test("get-me needs a cookie and returns the user", async () => {
    const noCookie = await request().get("/api/auth/get-me")
    assert.equal(noCookie.status, 401)
    const bad = await request().get("/api/auth/get-me").set("Cookie", "token=garbage")
    assert.equal(bad.status, 401)
    const agent = await registeredAgent("erin")
    const me = await agent.get("/api/auth/get-me")
    assert.equal(me.status, 200)
    assert.equal(me.body.user.username, "erin")
})

test("logout blocklists the token so it can't be reused", async () => {
    const agent = await registeredAgent("frank")
    assert.equal((await agent.get("/api/auth/get-me")).status, 200)

    const out = await agent.post("/api/auth/logout")
    assert.equal(out.status, 200)
    assert.equal((await agent.get("/api/auth/get-me")).status, 401)

    const replay = await request().get("/api/auth/get-me").set("Cookie", `token=${agent.token}`)
    assert.equal(replay.status, 401)
})

test("generate report validates input", async () => {
    const agent = await registeredAgent("gina")

    const noJd = await agent.post("/api/interview").field("selfDescription", "I write Node.js")
    assert.equal(noJd.status, 400)

    const noProfile = await agent.post("/api/interview").field("jobDescription", "Backend role")
    assert.equal(noProfile.status, 400)

    const notPdf = await agent.post("/api/interview")
        .field("jobDescription", "Backend role")
        .attach("resumeFile", Buffer.from("hello"), { filename: "resume.txt", contentType: "text/plain" })
    assert.equal(notPdf.status, 400)
    assert.match(notPdf.body.message, /PDF/)

    const tooBig = await agent.post("/api/interview")
        .field("jobDescription", "Backend role")
        .attach("resumeFile", Buffer.alloc(4 * 1024 * 1024), { filename: "big.pdf", contentType: "application/pdf" })
    assert.equal(tooBig.status, 400)
    assert.match(tooBig.body.message, /3 MB/)

    const brokenPdf = await agent.post("/api/interview")
        .field("jobDescription", "Backend role")
        .attach("resumeFile", Buffer.from("not really a pdf"), { filename: "r.pdf", contentType: "application/pdf" })
    assert.equal(brokenPdf.status, 400)

    assert.equal(aiCalls.length, 0)
})

test("generate report works with only a self description", async () => {
    const agent = await registeredAgent("hank")
    const res = await agent.post("/api/interview")
        .field("jobDescription", "Backend role")
        .field("selfDescription", "3 years of Node.js")
    assert.equal(res.status, 201)
    assert.equal(aiCalls[0].resume, "")
    assert.equal(res.body.interviewReport.technicalQuestions.length, 1)
})

test("full flow: PDF resume -> report -> list -> fetch by id", async () => {
    const agent = await registeredAgent("ivy")
    const created = await agent.post("/api/interview")
        .field("jobDescription", "Backend Developer (Node.js)")
        .attach("resumeFile", makePdf("Ivy Resume Node.js MongoDB"), { filename: "resume.pdf", contentType: "application/pdf" })
    assert.equal(created.status, 201, JSON.stringify(created.body))
    assert.match(aiCalls[0].resume, /Ivy Resume Node\.js MongoDB/)

    const id = created.body.interviewReport._id

    const list = await agent.get("/api/interview/report")
    assert.equal(list.status, 200)
    assert.equal(list.body.interviewReports.length, 1)
    assert.deepEqual(Object.keys(list.body.interviewReports[0]).sort(), ["_id", "createdAt", "matchScore", "title"])

    const one = await agent.get(`/api/interview/report/${id}`)
    assert.equal(one.status, 200)
    assert.equal(one.body.interviewReport.title, "Backend Developer")
    assert.equal(one.body.interviewReport.behavioralQuestions.length, 1)
    assert.equal(one.body.interviewReport.preparationPlan.length, 1)
    assert.equal(one.body.interviewReport.resume, undefined)
})

test("users can't read each other's reports, and bad ids return 404", async () => {
    const owner = await registeredAgent("jack")
    const created = await owner.post("/api/interview")
        .field("jobDescription", "Backend role")
        .field("selfDescription", "Node.js dev")
    const id = created.body.interviewReport._id

    const other = await registeredAgent("kate")
    assert.equal((await other.get(`/api/interview/report/${id}`)).status, 404)
    assert.equal((await other.get("/api/interview/report")).body.interviewReports.length, 0)
    assert.equal((await owner.get("/api/interview/report/not-an-id")).status, 404)
})

test("interview routes require login and unknown routes return JSON 404", async () => {
    assert.equal((await request().get("/api/interview/report")).status, 401)
    assert.equal((await request().post("/api/interview")).status, 401)
    const missing = await request().get("/api/nope")
    assert.equal(missing.status, 404)
    assert.match(missing.body.message, /Route not found/)
})

test("malformed JSON returns 400 instead of 500", async () => {
    const res = await request().post("/api/auth/login")
        .set("Content-Type", "application/json")
        .send("{bad json")
    assert.equal(res.status, 400)
})
