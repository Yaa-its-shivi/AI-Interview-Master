const { Router } = require("express")
const authController = require("../controllers/auth.controller")
const { authUser } = require("../middleware/auth.middleware")
const { authLimiter } = require("../middleware/rateLimit.middleware")

const authRouter = Router()

/**
 * @route POST /api/auth/register
 * @description Register a new user
 * @access Public
 */
authRouter.post("/register", authLimiter, authController.registerUser)

/**
 * @route POST /api/auth/login
 * @description Log in a user
 * @access Public
 */
authRouter.post("/login", authLimiter, authController.loginUser)

/**
 * @route POST /api/auth/logout
 * @description Clear the auth cookie and blocklist the token
 * @access Public
 */
authRouter.post("/logout", authController.logoutUser)

/**
 * @route GET /api/auth/get-me
 * @description Get the logged-in user's details
 * @access Private
 */
authRouter.get("/get-me", authUser, authController.getMe)

module.exports = authRouter
