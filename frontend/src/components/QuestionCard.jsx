import ScoreBadge from "./ScoreBadge.jsx";

export default function QuestionCard({ index, total, question, children, result }) {
  return (
    <div className="q-card">
      <div className="row">
        <span className="q-tag">Q{index + 1} / {total}</span>
        <span className="spacer" />
        {result && <ScoreBadge score={result.score} />}
      </div>
      <p className="q-text">{question}</p>
      {children}
      {result && result.feedback && (
        <div className="feedback-block">
          <p style={{ marginBottom: 6 }}>{result.feedback}</p>
          {result.strengths?.length > 0 && (
            <div className="tag-list">
              {result.strengths.map((s, i) => (
                <span key={i} className="tag-pill" style={{ borderColor: "var(--teal)" }}>+ {s}</span>
              ))}
            </div>
          )}
          {result.improvements?.length > 0 && (
            <div className="tag-list">
              {result.improvements.map((s, i) => (
                <span key={i} className="tag-pill">↑ {s}</span>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
