const { Router } = require("express")
const interviewController = require("../controllers/interview.controller")
const { authUser } = require("../middleware/auth.middleware")
const { upload } = require("../middleware/file.middleware")
const { reportLimiter } = require("../middleware/rateLimit.middleware")

const interviewRouter = Router()

/**
 * @route POST /api/interview
 * @description Generate a new interview report from the job description, resume PDF and/or self description
 * @access Private
 */
interviewRouter.post(
    "/",
    authUser,
    reportLimiter,
    upload.single("resumeFile"),
    interviewController.generateInterviewReportController
)

/**
 * @route GET /api/interview/report
 * @description List all interview reports of the logged-in user
 * @access Private
 */
interviewRouter.get("/report", authUser, interviewController.getAllInterviewReportsController)

/**
 * @route GET /api/interview/report/:interviewId
 * @description Get one interview report by id
 * @access Private
 */
interviewRouter.get("/report/:interviewId", authUser, interviewController.getInterviewReportByIdController)

module.exports = interviewRouter
