const bcrypt = require("bcryptjs")
const jwt = require("jsonwebtoken")
const userModel = require("../models/user.model")
const blocklistTokenModel = require("../models/blocklist.model")
const AppError = require("../utils/AppError")
const { COOKIE_NAME, signToken, hashToken, setAuthCookie, clearAuthCookie } = require("../utils/token")

const MIN_PASSWORD_LENGTH = 8
const MAX_PASSWORD_LENGTH = 72 // bcrypt ignores everything after 72 bytes

function toPublicUser(user) {
    return { id: user._id, username: user.username, email: user.email }
}

function asTrimmedString(value) {
    return typeof value === "string" ? value.trim() : ""
}

/**
 * @name registerUser
 * @description Register a new user and log them in
 * @access Public
 */
async function registerUser(req, res) {
    const username = asTrimmedString(req.body?.username)
    const email = asTrimmedString(req.body?.email).toLowerCase()
    const password = typeof req.body?.password === "string" ? req.body.password : ""

    if (!username || !email || !password) {
        throw new AppError(400, "Username, email and password are required")
    }
    if (password.length < MIN_PASSWORD_LENGTH || Buffer.byteLength(password) > MAX_PASSWORD_LENGTH) {
        throw new AppError(400, `Password must be between ${MIN_PASSWORD_LENGTH} and ${MAX_PASSWORD_LENGTH} characters`)
    }

    const userAlreadyExists = await userModel.exists({ $or: [{ username }, { email }] })
    if (userAlreadyExists) {
        throw new AppError(409, "Username or email is already registered")
    }

    const hash = await bcrypt.hash(password, 10)
    const user = await userModel.create({ username, email, password: hash })

    setAuthCookie(res, signToken(user))

    res.status(201).json({
        message: "User registered successfully",
        user: toPublicUser(user),
    })
}

/**
 * @name loginUser
 * @description Log in with email and password
 * @access Public
 */
async function loginUser(req, res) {
    const email = asTrimmedString(req.body?.email).toLowerCase()
    const password = typeof req.body?.password === "string" ? req.body.password : ""

    if (!email || !password) {
        throw new AppError(400, "Email and password are required")
    }

    const user = await userModel.findOne({ email }).select("+password")
    const isPasswordValid = user ? await bcrypt.compare(password, user.password) : false

    if (!isPasswordValid) {
        throw new AppError(401, "Invalid email or password")
    }

    setAuthCookie(res, signToken(user))

    res.status(200).json({
        message: "User logged in successfully",
        user: toPublicUser(user),
    })
}

/**
 * @name logoutUser
 * @description Clear the auth cookie and blocklist the token until it expires
 * @access Public
 */
async function logoutUser(req, res) {
    const token = req.cookies[COOKIE_NAME]
    const decoded = token ? jwt.decode(token) : null

    if (decoded?.exp) {
        await blocklistTokenModel.updateOne(
            { tokenHash: hashToken(token) },
            { $setOnInsert: { expiresAt: new Date(decoded.exp * 1000) } },
            { upsert: true }
        )
    }

    clearAuthCookie(res)

    res.status(200).json({ message: "User logged out successfully" })
}

/**
 * @name getMe
 * @description Get the details of the logged-in user
 * @access Private
 */
async function getMe(req, res) {
    const user = await userModel.findById(req.user.id)

    if (!user) {
        clearAuthCookie(res)
        throw new AppError(404, "User not found")
    }

    res.status(200).json({
        message: "User details fetched successfully",
        user: toPublicUser(user),
    })
}

module.exports = { registerUser, loginUser, logoutUser, getMe }
