const blocklistTokenModel = require("../models/blocklist.model")
const { COOKIE_NAME, verifyToken, hashToken } = require("../utils/token")

async function authUser(req, res, next) {
    const token = req.cookies[COOKIE_NAME]

    if (!token) {
        return res.status(401).json({ message: "Not logged in" })
    }

    let decoded
    try {
        decoded = verifyToken(token)
    } catch {
        return res.status(401).json({ message: "Session expired or invalid. Please log in again." })
    }

    const isBlocklisted = await blocklistTokenModel.exists({ tokenHash: hashToken(token) })
    if (isBlocklisted) {
        return res.status(401).json({ message: "Session expired or invalid. Please log in again." })
    }

    req.user = { id: decoded.id, username: decoded.username }
    next()
}

module.exports = { authUser }
