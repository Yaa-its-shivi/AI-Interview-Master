const crypto = require("crypto")
const jwt = require("jsonwebtoken")
const env = require("../config/env")

const COOKIE_NAME = "token"
const ONE_DAY_MS = 24 * 60 * 60 * 1000

function signToken(user) {
    return jwt.sign(
        { id: user._id.toString(), username: user.username },
        env.jwtSecret,
        { expiresIn: ONE_DAY_MS / 1000 }
    )
}

function verifyToken(token) {
    return jwt.verify(token, env.jwtSecret)
}

// Blocklisted tokens are stored hashed so a database leak doesn't expose usable JWTs.
function hashToken(token) {
    return crypto.createHash("sha256").update(token).digest("hex")
}

function cookieOptions() {
    return {
        httpOnly: true,
        secure: env.isProduction,
        sameSite: "lax",
        path: "/",
    }
}

function setAuthCookie(res, token) {
    res.cookie(COOKIE_NAME, token, { ...cookieOptions(), maxAge: ONE_DAY_MS })
}

function clearAuthCookie(res) {
    res.clearCookie(COOKIE_NAME, cookieOptions())
}

module.exports = { COOKIE_NAME, signToken, verifyToken, hashToken, setAuthCookie, clearAuthCookie }
