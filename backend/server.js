require("dotenv").config({ quiet: true })

async function start() {
    // Required inside start() so a missing env variable is reported cleanly below.
    const env = require("./src/config/env")
    const app = require("./src/app")
    const { connectToDB, disconnectFromDB } = require("./src/config/db")

    await connectToDB()

    const server = app.listen(env.port, () => {
        console.log(`Server is listening on port ${env.port}`)
    })

    const shutdown = (signal) => {
        console.log(`${signal} received, shutting down`)
        server.close(async () => {
            await disconnectFromDB()
            process.exit(0)
        })
    }

    process.on("SIGINT", shutdown)
    process.on("SIGTERM", shutdown)
}

start().catch((err) => {
    console.error("Failed to start server:", err.message)
    process.exit(1)
})
