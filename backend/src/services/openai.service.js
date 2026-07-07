import OpenAI from "openai";

let client = null;

function getClient() {
  if (!client) {
    if (!process.env.OPENAI_API_KEY) {
      const err = new Error(
        "OPENAI_API_KEY is not set. Add it to backend/.env before using AI features."
      );
      err.status = 500;
      throw err;
    }
    client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
  }
  return client;
}

const MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";

// Ask the model for JSON and parse it safely, throwing a clear error otherwise
async function chatJSON(messages, temperature = 0.4) {
  const openai = getClient();
  const completion = await openai.chat.completions.create({
    model: MODEL,
    temperature,
    response_format: { type: "json_object" },
    messages,
  });
  const raw = completion.choices[0].message.content;
  try {
    return JSON.parse(raw);
  } catch (e) {
    const err = new Error("The AI returned a response that could not be parsed.");
    err.status = 502;
    throw err;
  }
}

/**
 * Extract a short skills list + summary from raw resume text, and generate
 * a tailored set of interview questions.
 */
export async function analyzeResumeAndGenerateQuestions(resumeText, role, count = 5) {
  const messages = [
    {
      role: "system",
      content:
        "You are an experienced technical interviewer. You read resumes and produce " +
        "targeted interview questions. Always respond with strict JSON only, no prose.",
    },
    {
      role: "user",
      content: `Resume text:\n"""${resumeText.slice(0, 8000)}"""\n\n` +
        `Target role: ${role}\n\n` +
        `Return JSON with this exact shape:\n` +
        `{\n` +
        `  "summary": "2-3 sentence summary of the candidate's background",\n` +
        `  "skills": ["skill1", "skill2", ...up to 8],\n` +
        `  "questions": ["question1", ...exactly ${count} questions mixing behavioral and technical, tailored to the resume and role]\n` +
        `}`,
    },
  ];
  return chatJSON(messages, 0.5);
}

/** Generate a generic question set when no resume is provided. */
export async function generateGenericQuestions(role, count = 5) {
  const messages = [
    {
      role: "system",
      content: "You are an experienced technical interviewer. Respond with strict JSON only.",
    },
    {
      role: "user",
      content:
        `Target role: ${role}\n` +
        `Return JSON: { "questions": ["q1", ...exactly ${count} mixed behavioral + technical interview questions for this role] }`,
    },
  ];
  return chatJSON(messages, 0.6);
}

/** Score a single answer and give structured, constructive feedback. */
export async function scoreAnswer(question, answer, role) {
  const messages = [
    {
      role: "system",
      content:
        "You are a supportive but honest interview coach. Score answers fairly and give " +
        "actionable feedback. Respond with strict JSON only.",
    },
    {
      role: "user",
      content:
        `Role being interviewed for: ${role}\n` +
        `Question: ${question}\n` +
        `Candidate's answer: ${answer || "(no answer given)"}\n\n` +
        `Return JSON exactly as:\n` +
        `{\n` +
        `  "score": <integer 0-10>,\n` +
        `  "feedback": "2-3 sentences of direct, specific feedback",\n` +
        `  "strengths": ["short strength", ...],\n` +
        `  "improvements": ["short improvement", ...]\n` +
        `}`,
    },
  ];
  return chatJSON(messages, 0.3);
}

/** Produce an overall summary once every question has been answered. */
export async function summarizeInterview(interview) {
  const qa = interview.answers
    .map((a, i) => `Q${i + 1}: ${a.question}\nAnswer: ${a.answer}\nScore: ${a.score}/10`)
    .join("\n\n");

  const messages = [
    {
      role: "system",
      content: "You are an interview coach writing a final summary for the candidate. JSON only.",
    },
    {
      role: "user",
      content:
        `Role: ${interview.role}\n\n${qa}\n\n` +
        `Return JSON: { "overallScore": <integer 0-10 average, weighted by importance>, ` +
        `"overallFeedback": "4-5 sentence summary covering strongest areas, weakest areas, and one concrete next step" }`,
    },
  ];
  return chatJSON(messages, 0.4);
}

/** Generate one coding-round problem tailored to the role/skills. */
export async function generateCodingQuestion(role, skills = []) {
  const messages = [
    {
      role: "system",
      content:
        "You create concise coding interview problems solvable in plain JavaScript in " +
        "under 15 minutes, with no external libraries. JSON only.",
    },
    {
      role: "user",
      content:
        `Role: ${role}. Known skills: ${skills.join(", ") || "general programming"}.\n` +
        `Return JSON: {\n` +
        `  "prompt": "problem statement, include a short example input/output",\n` +
        `  "starterCode": "a JavaScript function signature/stub the candidate should fill in",\n` +
        `  "testCalls": "one or two JS lines that call the function and console.log the result, ` +
        `used to sanity check the candidate's solution"\n` +
        `}`,
    },
  ];
  return chatJSON(messages, 0.5);
}

/** Give feedback on a submitted code solution + its execution output. */
export async function scoreCodeSubmission(prompt, code, output) {
  const messages = [
    {
      role: "system",
      content: "You are a pragmatic senior engineer reviewing a coding interview solution. JSON only.",
    },
    {
      role: "user",
      content:
        `Problem:\n${prompt}\n\nCandidate code:\n${code}\n\nExecution output:\n${output}\n\n` +
        `Return JSON: {\n` +
        `  "passed": <true|false, whether the solution looks functionally correct>,\n` +
        `  "feedback": "3-4 sentences on correctness, edge cases, and code quality"\n` +
        `}`,
    },
  ];
  return chatJSON(messages, 0.3);
}
