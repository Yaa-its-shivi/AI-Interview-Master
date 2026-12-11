const mongoose = require("mongoose")

const questionSchema = new mongoose.Schema({
    question: {
        type: String,
        required: [true, "Question is required"],
    },
    intention: {
        type: String,
        required: [true, "Intention is required"],
    },
    answer: {
        type: String,
        required: [true, "Answer is required"],
    },
}, { _id: false })

const skillGapSchema = new mongoose.Schema({
    skill: {
        type: String,
        required: [true, "Skill is required"],
    },
    severity: {
        type: String,
        enum: ["low", "medium", "high"],
        required: [true, "Severity is required"],
    },
}, { _id: false })

const preparationDaySchema = new mongoose.Schema({
    day: {
        type: Number,
        required: [true, "Day is required"],
        min: 1,
    },
    focus: {
        type: String,
        required: [true, "Focus is required"],
    },
    tasks: {
        type: [String],
        default: [],
    },
}, { _id: false })

const interviewReportSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true,
    },
    title: {
        type: String,
        required: [true, "Job title is required"],
        trim: true,
    },
    jobDescription: {
        type: String,
        required: [true, "Job description is required"],
    },
    resume: {
        type: String,
        default: "",
    },
    selfDescription: {
        type: String,
        default: "",
    },
    matchScore: {
        type: Number,
        min: 0,
        max: 100,
        required: true,
    },
    technicalQuestions: {
        type: [questionSchema],
        default: [],
    },
    behavioralQuestions: {
        type: [questionSchema],
        default: [],
    },
    skillGaps: {
        type: [skillGapSchema],
        default: [],
    },
    preparationPlan: {
        type: [preparationDaySchema],
        default: [],
    },
}, { timestamps: true })

interviewReportSchema.index({ user: 1, createdAt: -1 })

const interviewReportModel = mongoose.model("InterviewReport", interviewReportSchema)

module.exports = interviewReportModel
