import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client.js";
import { useInterview } from "../context/InterviewContext.jsx";
import QuestionCard from "../components/QuestionCard.jsx";
import VoiceRecorder from "../components/VoiceRecorder.jsx";

export default function InterviewRoom() {
  const { interview, setInterview } = useInterview();
  const [current, setCurrent] = useState(0);
  const [draft, setDraft] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  if (!interview) {
    return (
      <div className="container">
        <div className="panel">
          <h2>No interview in progress</h2>
          <p>Start a new session from the setup page.</p>
          <button className="btn btn-primary" onClick={() => navigate("/")}>Go to setup</button>
        </div>
      </div>
    );
  }

  const answers = interview.answers;
  const currentResult = answers[current];
  const isAnswered = currentResult.score !== null && currentResult.score !== undefined;
  const isLast = current === answers.length - 1;

  async function handleSubmit() {
    setSubmitting(true);
    setError("");
    try {
      const res = await api.post(`/interview/${interview._id}/answer`, {
        questionIndex: current,
        answer: draft,
      });
      const updatedAnswers = [...interview.answers];
      updatedAnswers[current] = res.data;
      setInterview({ ...interview, answers: updatedAnswers });
    } catch (err) {
      setError(err.response?.data?.error || "Could not score that answer.");
    } finally {
      setSubmitting(false);
    }
  }

  function goNext() {
    setDraft("");
    setCurrent((c) => c + 1);
  }

  async function finishTextRound() {
    navigate("/coding");
  }

  return (
    <div className="container">
      <QuestionCard
        index={current}
        total={answers.length}
        question={currentResult.question}
        result={isAnswered ? currentResult : null}
      >
        {!isAnswered && <VoiceRecorder value={draft} onChange={setDraft} />}
      </QuestionCard>

      {error && <p className="error-text">{error}</p>}

      <div className="row">
        {!isAnswered ? (
          <button className="btn btn-primary" disabled={submitting || !draft.trim()} onClick={handleSubmit}>
            {submitting ? "Scoring your answer…" : "Submit answer"}
          </button>
        ) : isLast ? (
          <button className="btn btn-primary" onClick={finishTextRound}>
            Continue to coding round →
          </button>
        ) : (
          <button className="btn btn-primary" onClick={goNext}>
            Next question →
          </button>
        )}
      </div>
    </div>
  );
}
