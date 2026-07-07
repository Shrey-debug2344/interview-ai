export default function CodeEditor({ code, onChange }) {
  return (
    <textarea
      className="code-editor"
      spellCheck={false}
      value={code}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}
