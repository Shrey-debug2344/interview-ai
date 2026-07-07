import Interview from "../models/Interview.js";
import { generateCodingQuestion, scoreCodeSubmission } from "../services/openai.service.js";
import { runJavaScript } from "../services/codeExecutor.js";

/** Generate a coding-round problem for an existing interview. */
export async function getCodingQuestion(req, res, next) {
  try {
    const interview = await Interview.findById(req.params.id);
    if (!interview) return res.status(404).json({ error: "Interview not found." });

    const { prompt, starterCode, testCalls } = await generateCodingQuestion(
      interview.role,
      interview.resumeSkills
    );

    interview.codeRound = {
      prompt,
      language: "javascript",
      code: starterCode,
    };
    await interview.save();

    res.json({ prompt, starterCode, testCalls });
  } catch (err) {
    next(err);
  }
}

/** Run submitted code and (optionally) get AI feedback on it. */
export async function runCode(req, res, next) {
  try {
    const { code, testCalls } = req.body;
    if (typeof code !== "string" || !code.trim()) {
      return res.status(400).json({ error: "No code submitted." });
    }

    const fullSource = `${code}\n\n${testCalls || ""}`;
    const { output, error } = runJavaScript(fullSource);

    res.json({ output, error });
  } catch (err) {
    next(err);
  }
}

/** Save the final code + get AI review for the coding round. */
export async function submitCode(req, res, next) {
  try {
    const { code, output } = req.body;
    const interview = await Interview.findById(req.params.id);
    if (!interview) return res.status(404).json({ error: "Interview not found." });

    const { passed, feedback } = await scoreCodeSubmission(
      interview.codeRound?.prompt || "",
      code,
      output || ""
    );

    interview.codeRound.code = code;
    interview.codeRound.output = output || "";
    interview.codeRound.passed = passed;
    interview.codeRound.feedback = feedback;
    await interview.save();

    res.json(interview.codeRound);
  } catch (err) {
    next(err);
  }
}
