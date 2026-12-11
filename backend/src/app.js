const express = require("express")
const cookieParser = require("cookie-parser")
const cors = require("cors")
const helmet = require("helmet")
const env = require("./config/env")
const authRouter = require("./routes/auth.routes")
const interviewRouter = require("./routes/interview.routes")
const { notFound, errorHandler } = require("./middleware/error.middleware")

const app = express()

app.use(helmet())
app.use(cors({
    origin: env.clientUrl,
    credentials: true,
}))
app.use(express.json({ limit: "100kb" }))
app.use(cookieParser())

app.get("/api/health", (req, res) => {
    res.status(200).json({ status: "ok" })
})

app.use("/api/auth", authRouter)
app.use("/api/interview", interviewRouter)

app.use(notFound)
app.use(errorHandler)

module.exports = app
