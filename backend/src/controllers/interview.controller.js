const mongoose = require("mongoose")
const interviewReportModel = require("../models/interviewReport.model")
const { generateInterviewReport } = require("../services/ai.service")
const { extractResumeText } = require("../services/resume.service")
const AppError = require("../utils/AppError")

const MAX_JOB_DESCRIPTION_LENGTH = 5000
const MAX_SELF_DESCRIPTION_LENGTH = 2000

function asTrimmedString(value) {
    return typeof value === "string" ? value.trim() : ""
}

/**
 * @name generateInterviewReportController
 * @description Generate an interview report from the job description and the user's resume and/or self description
 * @access Private
 */
async function generateInterviewReportController(req, res) {
    const jobDescription = asTrimmedString(req.body?.jobDescription)
    const selfDescription = asTrimmedString(req.body?.selfDescription)

    if (!jobDescription) {
        throw new AppError(400, "Job description is required")
    }
    if (jobDescription.length > MAX_JOB_DESCRIPTION_LENGTH) {
        throw new AppError(400, `Job description must be at most ${MAX_JOB_DESCRIPTION_LENGTH} characters`)
    }
    if (selfDescription.length > MAX_SELF_DESCRIPTION_LENGTH) {
        throw new AppError(400, `Self description must be at most ${MAX_SELF_DESCRIPTION_LENGTH} characters`)
    }

    const resume = req.file ? await extractResumeText(req.file.buffer) : ""

    if (req.file && !resume && !selfDescription) {
        throw new AppError(400, "No text found in the resume (it may be a scanned image). Please add a self description.")
    }
    if (!resume && !selfDescription) {
        throw new AppError(400, "Please upload a resume or write a self description")
    }

    // Stop the generation if the user closes the tab, so the model isn't left running.
    const controller = new AbortController()
    res.on("close", () => {
        if (!res.writableEnded) controller.abort()
    })

    const aiReport = await generateInterviewReport({ resume, selfDescription, jobDescription, signal: controller.signal })

    const interviewReport = await interviewReportModel.create({
        user: req.user.id,
        jobDescription,
        resume,
        selfDescription,
        ...aiReport,
    })

    res.status(201).json({
        message: "Interview report generated successfully",
        interviewReport,
    })
}

/**
 * @name getInterviewReportByIdController
 * @description Get one interview report of the logged-in user
 * @access Private
 */
async function getInterviewReportByIdController(req, res) {
    const { interviewId } = req.params

    const interviewReport = mongoose.isValidObjectId(interviewId)
        ? await interviewReportModel.findOne({ _id: interviewId, user: req.user.id }).select("-resume -__v")
        : null

    if (!interviewReport) {
        throw new AppError(404, "Interview report not found")
    }

    res.status(200).json({
        message: "Interview report fetched successfully",
        interviewReport,
    })
}

/**
 * @name getAllInterviewReportsController
 * @description List the logged-in user's interview reports, newest first
 * @access Private
 */
async function getAllInterviewReportsController(req, res) {
    const interviewReports = await interviewReportModel
        .find({ user: req.user.id })
        .sort({ createdAt: -1 })
        .select("title matchScore createdAt")
        .lean()

    res.status(200).json({
        message: "Interview reports fetched successfully",
        interviewReports,
    })
}

module.exports = {
    generateInterviewReportController,
    getInterviewReportByIdController,
    getAllInterviewReportsController,
}
