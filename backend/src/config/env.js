const REQUIRED = ["MONGO_URL", "JWT_SECRET"]

const missing = REQUIRED.filter((key) => !process.env[key])
if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(", ")}`)
}

const env = {
    nodeEnv: process.env.NODE_ENV || "development",
    isProduction: process.env.NODE_ENV === "production",
    port: Number(process.env.PORT) || 3000,
    mongoUrl: process.env.MONGO_URL,
    jwtSecret: process.env.JWT_SECRET,
    clientUrl: process.env.CLIENT_URL || "http://localhost:5173",
    ollamaHost: process.env.OLLAMA_HOST || "http://127.0.0.1:11434",
    ollamaModel: process.env.OLLAMA_MODEL || "llama3",
    aiTimeoutMs: (Number(process.env.AI_TIMEOUT_MINUTES) || 10) * 60 * 1000,
}

module.exports = env
