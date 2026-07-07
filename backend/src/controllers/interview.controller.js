import Interview from "../models/Interview.js";
import { generateGenericQuestions, scoreAnswer, summarizeInterview } from "../services/openai.service.js";

/** Start an interview without a resume - generic question set. */
export async function startInterview(req, res, next) {
  try {
    const role = req.body.role || "Software Engineer";
    const candidateName = req.body.candidateName || "Candidate";
    const { questions } = await generateGenericQuestions(role);

    const interview = await Interview.create({
      candidateName,
      role,
      questions,
      answers: questions.map((q) => ({ question: q })),
      status: "in_progress",
    });

    res.status(201).json(interview);
  } catch (err) {
    next(err);
  }
}

export async function getInterview(req, res, next) {
  try {
    const interview = await Interview.findById(req.params.id);
    if (!interview) return res.status(404).json({ error: "Interview not found." });
    res.json(interview);
  } catch (err) {
    next(err);
  }
}

/** Submit + score one answer within an interview. */
export async function submitAnswer(req, res, next) {
  try {
    const { questionIndex, answer } = req.body;
    const interview = await Interview.findById(req.params.id);
    if (!interview) return res.status(404).json({ error: "Interview not found." });

    const qa = interview.answers[questionIndex];
    if (!qa) return res.status(400).json({ error: "Invalid question index." });

    const { score, feedback, strengths, improvements } = await scoreAnswer(
      qa.question,
      answer,
      interview.role
    );

    qa.answer = answer;
    qa.score = score;
    qa.feedback = feedback;
    qa.strengths = strengths || [];
    qa.improvements = improvements || [];

    await interview.save();
    res.json(qa);
  } catch (err) {
    next(err);
  }
}

/** Finalize the interview - compute overall score/feedback. */
export async function completeInterview(req, res, next) {
  try {
    const interview = await Interview.findById(req.params.id);
    if (!interview) return res.status(404).json({ error: "Interview not found." });

    const { overallScore, overallFeedback } = await summarizeInterview(interview);
    interview.overallScore = overallScore;
    interview.overallFeedback = overallFeedback;
    interview.status = "completed";

    await interview.save();
    res.json(interview);
  } catch (err) {
    next(err);
  }
}
