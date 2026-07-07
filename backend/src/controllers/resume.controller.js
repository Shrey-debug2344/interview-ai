import Interview from "../models/Interview.js";
import { extractTextFromPDF } from "../services/resumeParser.js";
import { analyzeResumeAndGenerateQuestions } from "../services/openai.service.js";

export async function uploadResumeAndCreateInterview(req, res, next) {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Please attach a PDF resume under the 'resume' field." });
    }
    const role = req.body.role || "Software Engineer";
    const candidateName = req.body.candidateName || "Candidate";

    const resumeText = await extractTextFromPDF(req.file.buffer);
    const { summary, skills, questions } = await analyzeResumeAndGenerateQuestions(resumeText, role);

    const interview = await Interview.create({
      candidateName,
      role,
      resumeSkills: skills || [],
      resumeSummary: summary || "",
      questions: questions || [],
      answers: (questions || []).map((q) => ({ question: q })),
      status: "in_progress",
    });

    res.status(201).json(interview);
  } catch (err) {
    next(err);
  }
}
