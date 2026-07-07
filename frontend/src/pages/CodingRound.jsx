import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client.js";
import { useInterview } from "../context/InterviewContext.jsx";
import CodeEditor from "../components/CodeEditor.jsx";

export default function CodingRound() {
  const { interview, setInterview } = useInterview();
  const [loadingQ, setLoadingQ] = useState(true);
  const [prompt, setPrompt] = useState("");
  const [testCalls, setTestCalls] = useState("");
  const [code, setCode] = useState("");
  const [output, setOutput] = useState("");
  const [runError, setRunError] = useState("");
  const [running, setRunning] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [review, setReview] = useState(null);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    if (!interview) return;
    async function loadQuestion() {
      setLoadingQ(true);
      try {
        const res = await api.get(`/code/${interview._id}/question`);
        setPrompt(res.data.prompt);
        setTestCalls(res.data.testCalls || "");
        setCode(res.data.starterCode || "");
      } catch (err) {
        setError(err.response?.data?.error || "Could not generate a coding question.");
      } finally {
        setLoadingQ(false);
      }
    }
    loadQuestion();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [interview?._id]);

  if (!interview) {
    return (
      <div className="container">
        <div className="panel">
          <h2>No interview in progress</h2>
          <button className="btn btn-primary" onClick={() => navigate("/")}>Go to setup</button>
        </div>
      </div>
    );
  }

  async function handleRun() {
    setRunning(true);
    setRunError("");
    try {
      const res = await api.post("/code/run", { code, testCalls });
      setOutput(res.data.output || "(no output)");
      setRunError(res.data.error || "");
    } catch (err) {
      setRunError(err.response?.data?.error || "Could not run that code.");
    } finally {
      setRunning(false);
    }
  }

  async function handleSubmitCode() {
    setReviewing(true);
    setError("");
    try {
      const res = await api.post(`/code/${interview._id}/submit`, { code, output });
      setReview(res.data);
      setInterview({ ...interview, codeRound: res.data });
    } catch (err) {
      setError(err.response?.data?.error || "Could not review that submission.");
    } finally {
      setReviewing(false);
    }
  }

  async function finishInterview() {
    try {
      const res = await api.post(`/interview/${interview._id}/complete`);
      setInterview(res.data);
      navigate("/results");
    } catch (err) {
      setError(err.response?.data?.error || "Could not finalize the interview.");
    }
  }

  return (
    <div className="container">
      <div className="panel">
        <h2>Coding round</h2>
        {loadingQ ? (
          <p>Generating a problem tailored to your role…</p>
        ) : (
          <>
            <p style={{ whiteSpace: "pre-wrap" }}>{prompt}</p>
            <CodeEditor code={code} onChange={setCode} />

            <div className="row" style={{ marginTop: 14 }}>
              <button className="btn" disabled={running} onClick={handleRun}>
                {running ? "Running…" : "Run code"}
              </button>
              <button className="btn btn-primary" disabled={reviewing} onClick={handleSubmitCode}>
                {reviewing ? "Reviewing…" : "Submit for review"}
              </button>
            </div>

            {(output || runError) && (
              <div className={`output-box ${runError ? "has-error" : ""}`}>
                {runError || output}
              </div>
            )}

            {review && (
              <div className="feedback-block">
                <p><strong>{review.passed ? "Looks correct ✓" : "Needs work"}</strong></p>
                <p>{review.feedback}</p>
                <button className="btn btn-primary" onClick={finishInterview}>
                  See final results →
                </button>
              </div>
            )}
          </>
        )}
        {error && <p className="error-text">{error}</p>}
      </div>
    </div>
  );
}
