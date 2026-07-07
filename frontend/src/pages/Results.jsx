import { useNavigate } from "react-router-dom";
import { useInterview } from "../context/InterviewContext.jsx";
import ScoreBadge from "../components/ScoreBadge.jsx";

export default function Results() {
  const { interview, setInterview } = useInterview();
  const navigate = useNavigate();

  if (!interview || interview.status !== "completed") {
    return (
      <div className="container">
        <div className="panel">
          <h2>No completed interview yet</h2>
          <button className="btn btn-primary" onClick={() => navigate("/")}>Start a new session</button>
        </div>
      </div>
    );
  }

  function startOver() {
    setInterview(null);
    navigate("/");
  }

  return (
    <div className="container">
      <div className="panel">
        <p className="q-tag">Final report</p>
        <h1>{interview.candidateName}'s results</h1>
        <p>{interview.role}</p>

        <div className="overall-score">{interview.overallScore}/10</div>
        <p style={{ marginTop: 14 }}>{interview.overallFeedback}</p>

        <div className="bar-track">
          <div className="bar-fill" style={{ width: `${(interview.overallScore / 10) * 100}%` }} />
        </div>
      </div>

      <div className="panel" style={{ marginTop: 24 }}>
        <h2>Question breakdown</h2>
        {interview.answers.map((a, i) => (
          <div className="result-row" key={i}>
            <div style={{ maxWidth: "70%" }}>
              <strong>Q{i + 1}.</strong> {a.question}
            </div>
            <ScoreBadge score={a.score} />
          </div>
        ))}
        {interview.codeRound?.prompt && (
          <div className="result-row">
            <div style={{ maxWidth: "70%" }}>
              <strong>Coding round.</strong> {interview.codeRound.feedback}
            </div>
            <span className="score-badge score-mid">
              {interview.codeRound.passed ? "Passed" : "Needs work"}
            </span>
          </div>
        )}
      </div>

      <div className="row" style={{ marginTop: 24 }}>
        <button className="btn btn-primary" onClick={startOver}>Practice again</button>
      </div>
    </div>
  );
}
