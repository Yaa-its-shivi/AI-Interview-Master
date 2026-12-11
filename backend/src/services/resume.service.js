const { PDFParse } = require("pdf-parse")
const AppError = require("../utils/AppError")

async function extractResumeText(buffer) {
    const parser = new PDFParse({ data: new Uint8Array(buffer) })
    try {
        const result = await parser.getText()
        return result.text.trim()
    } catch {
        throw new AppError(400, "Could not read the resume. Please upload a valid PDF.")
    } finally {
        await parser.destroy()
    }
}

module.exports = { extractResumeText }
