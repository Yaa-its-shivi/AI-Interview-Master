const multer = require("multer")
const AppError = require("../utils/AppError")

const MAX_RESUME_SIZE_MB = 3

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: MAX_RESUME_SIZE_MB * 1024 * 1024,
        files: 1,
    },
    fileFilter: (req, file, cb) => {
        if (file.mimetype !== "application/pdf") {
            return cb(new AppError(400, "Resume must be a PDF file"))
        }
        cb(null, true)
    },
})

module.exports = { upload, MAX_RESUME_SIZE_MB }
