const mongoose = require("mongoose")
const multer = require("multer")
const AppError = require("../utils/AppError")
const { MAX_RESUME_SIZE_MB } = require("./file.middleware")

function notFound(req, res) {
    res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` })
}

// Express recognises an error handler by its four parameters, so `next` must stay.
// eslint-disable-next-line no-unused-vars
function errorHandler(err, req, res, next) {
    if (err instanceof AppError) {
        return res.status(err.statusCode).json({ message: err.message })
    }

    if (err instanceof multer.MulterError) {
        const message = err.code === "LIMIT_FILE_SIZE"
            ? `Resume must be smaller than ${MAX_RESUME_SIZE_MB} MB`
            : err.message
        return res.status(400).json({ message })
    }

    if (err instanceof mongoose.Error.ValidationError) {
        const message = Object.values(err.errors).map((e) => e.message).join(", ")
        return res.status(400).json({ message })
    }

    if (err instanceof mongoose.Error.CastError) {
        return res.status(400).json({ message: `Invalid ${err.path}` })
    }

    if (err.code === 11000) {
        return res.status(409).json({ message: "Username or email is already registered" })
    }

    if (err.type === "entity.parse.failed") {
        return res.status(400).json({ message: "Request body is not valid JSON" })
    }

    if (err.type === "entity.too.large") {
        return res.status(413).json({ message: "Request body is too large" })
    }

    console.error(err)
    res.status(500).json({ message: "Internal server error" })
}

module.exports = { notFound, errorHandler }
