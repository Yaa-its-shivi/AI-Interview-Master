const mongoose = require("mongoose")
const env = require("./env")

async function connectToDB() {
    await mongoose.connect(env.mongoUrl)
    console.log("Database connected")
}

async function disconnectFromDB() {
    await mongoose.connection.close()
}

module.exports = { connectToDB, disconnectFromDB }
