const { rateLimit } = require("express-rate-limit")

const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 20,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { message: "Too many attempts. Please try again in a few minutes." },
})

// Each report runs a full LLM generation, so limit per logged-in user rather than per IP.
const reportLimiter = rateLimit({
    windowMs: 60 * 60 * 1000,
    limit: 10,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    keyGenerator: (req) => req.user.id,
    message: { message: "You have reached the hourly limit for generating reports. Please try again later." },
})

module.exports = { authLimiter, reportLimiter }
