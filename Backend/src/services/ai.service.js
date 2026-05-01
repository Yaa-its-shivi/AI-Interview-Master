
const ollama = require("ollama").default;
const { z } = require("zod");


const interviewReportSchema=z.object({
    matchScore: z.number().describe("A score between 0 and 100 indicating how well the candidate's profile matches the job describe"),
    technicalQuestions:z.array(z.object({
        question: z.string().describe("The technical question can be asked in the interview"),
        intention: z.string().describe("The intention of interviewer behind asking this question"),
        answer: z.string().describe("How to answer the question, what points to cover, what approach to take etc.")
    })).describe("Technical questions that can be asked in the interview along with their intention"),

    behavioralQuestions:z.array(z.object({
        question: z.string().describe("The behavioral question can be asked in the interview"),
        intention: z.string().describe("The intention of interviewer behind asking this question"),
        answer: z.string().describe("How to answer the question, what points to cover, what approach to take etc.")
    })).describe("Behavioral questions that can be asked in the interview along with their intention"),

    skillGaps:z.array(z.object({
        skill:z.string().describe("The skill which the candidate is lacking"),
        severity: z.enum(["low","medium","high"]).describe("The severity of this skill gap, i.e. how important is this skill for the job and how much it can impact the candidate's chances")
    })).describe("List of skill gaps in the candidate's profile along with their severity"),

    preparationPlans:z.array(z.object({
        day:z.coerce.number().describe("The day number in the preparation plan, starting from 1"),
        focus:z.string().describe("The main focus of this day in the preparation plan, e.g. data structures, system design, mock interviews etc."),
        tasks:z.array(z.string()).describe("List of tasks to be done on this day to follow the preparation plan, e.g. read a specific book or article, solve a set of problems, watch a video etc.")
    })).describe("A day-wise preparation plan for the candidate to follow in order to prepare for the interview effectively"),

    title: z.string().describe("The title of the job for which the interview report is generated"),
    
})

async function generateInterviewReport({resume,selfDescription,jobDescription}){

const prompt = `
Return ONLY valid JSON. No explanation.

Schema:
{
  "matchScore": number,
  "technicalQuestions": [{ "question": string, "intention": string, "answer": string }],
  "behavioralQuestions": [{ "question": string, "intention": string, "answer": string }],
  "skillGaps": [{ "skill": string, "severity": "low" | "medium" | "high" }],
  "preparationPlans": [{ "day": number, "focus": string, "tasks": [string] }],
  "title": string
}

Rules:
- At least 4 technical + 4 behavioral questions
- Answers must be detailed (3–5 lines)
- Exactly 7-day preparation plan
- "day" must be number (not string)
- No empty fields

Data:
Resume: ${resume}
Self Description: ${selfDescription}
Job Description: ${jobDescription}
`;

    // const response=await ai.models.generateContent({
    //     model:"gemini-3-flash-preview",
    //     contents:prompt,
    //     config:{
    //         responseMimeType:"application/json",
    //         responseSchema:zodToJsonSchema(interviewReportSchema)
    //     }
    // })
    ollama.host = "http://127.0.0.1:11434";
    const response = await ollama.chat({
    model: "llama3",
    messages: [{ role: "user", content: prompt }],
    options: { temperature: 0 },
  });
    // console.log(prompt)
    // return JSON.parse(response.text)
    const { jsonrepair } = require("jsonrepair");

    const content = response.message.content;

    try {
      const fixed = jsonrepair(content);   // 🔥 fixes broken JSON
      const parsed = JSON.parse(fixed);
      return interviewReportSchema.parse(parsed);
    } catch (err) {
      console.error("Still invalid JSON:\n", content);
      throw err;
    }
}


module.exports={generateInterviewReport}