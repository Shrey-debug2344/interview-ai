import mongoose from "mongoose";

const answerSchema = new mongoose.Schema(
  {
    question: { type: String, required: true },
    answer: { type: String, default: "" },
    score: { type: Number, min: 0, max: 10, default: null },
    feedback: { type: String, default: "" },
    strengths: [{ type: String }],
    improvements: [{ type: String }],
  },
  { _id: false }
);

const codeRoundSchema = new mongoose.Schema(
  {
    prompt: { type: String, default: "" },
    language: { type: String, default: "javascript" },
    code: { type: String, default: "" },
    output: { type: String, default: "" },
    passed: { type: Boolean, default: null },
    feedback: { type: String, default: "" },
  },
  { _id: false }
);

const interviewSchema = new mongoose.Schema(
  {
    candidateName: { type: String, default: "Candidate" },
    role: { type: String, default: "Software Engineer" },
    resumeSkills: [{ type: String }],
    resumeSummary: { type: String, default: "" },
    questions: [{ type: String }],
    answers: [answerSchema],
    codeRound: codeRoundSchema,
    overallScore: { type: Number, default: null },
    overallFeedback: { type: String, default: "" },
    status: {
      type: String,
      enum: ["created", "in_progress", "completed"],
      default: "created",
    },
  },
  { timestamps: true }
);

export default mongoose.model("Interview", interviewSchema);
