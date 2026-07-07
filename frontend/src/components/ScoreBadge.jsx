export default function ScoreBadge({ score }) {
  if (score === null || score === undefined) return null;
  const cls = score >= 7 ? "score-high" : score >= 4 ? "score-mid" : "score-low";
  return <span className={`score-badge ${cls}`}>{score}/10</span>;
}
