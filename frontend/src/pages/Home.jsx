import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/client.js";
import { useInterview } from "../context/InterviewContext.jsx";

export default function Home() {
  const [role, setRole] = useState("Frontend Engineer");
  const [candidateName, setCandidateName] = useState("");
  const [resumeFile, setResumeFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { setInterview } = useInterview();
  const navigate = useNavigate();

  async function handleStart(withResume) {
    setLoading(true);
    setError("");
    try {
      let res;
      if (withResume && resumeFile) {
        const formData = new FormData();
        formData.append("resume", resumeFile);
        formData.append("role", role);
        formData.append("candidateName", candidateName || "Candidate");
        res = await api.post("/resume/upload", formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
      } else {
        res = await api.post("/interview/start", { role, candidateName: candidateName || "Candidate" });
      }
      setInterview(res.data);
      navigate("/interview");
    } catch (err) {
      setError(err.response?.data?.error || "Something went wrong starting the interview.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="container">
      <div className="panel">
        <h1>Practice your next interview</h1>
        <p>
          Upload your resume for tailored questions, or jump straight into a mock interview.
          You'll get spoken or typed Q&amp;A, a live coding round, and AI feedback at the end.
        </p>

        <div className="field">
          <label>Your name</label>
          <input type="text" value={candidateName} onChange={(e) => setCandidateName(e.target.value)} placeholder="Jordan Lee" />
        </div>

        <div className="field">
          <label>Target role</label>
          <input type="text" value={role} onChange={(e) => setRole(e.target.value)} placeholder="Frontend Engineer" />
        </div>

        <div className="field">
          <label>Resume (PDF, optional)</label>
          <input type="file" accept="application/pdf" onChange={(e) => setResumeFile(e.target.files[0])} />
          <p className="helper-text">Adds tailored questions based on your actual experience.</p>
        </div>

        {error && <p className="error-text">{error}</p>}

        <div className="row">
          <button className="btn btn-primary" disabled={loading || !resumeFile} onClick={() => handleStart(true)}>
            {loading ? "Analyzing resume…" : "Start with my resume"}
          </button>
          <button className="btn" disabled={loading} onClick={() => handleStart(false)}>
            {loading ? "Starting…" : "Start without a resume"}
          </button>
        </div>
      </div>
    </div>
  );
}
