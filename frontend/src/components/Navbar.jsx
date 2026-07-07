import { useLocation } from "react-router-dom";

const STEPS = [
  { path: "/", label: "Setup" },
  { path: "/interview", label: "Interview" },
  { path: "/coding", label: "Coding" },
  { path: "/results", label: "Results" },
];

export default function Navbar() {
  const location = useLocation();

  return (
    <div className="navbar">
      <div className="container navbar-inner">
        <div className="brand">
          Prepped<span>.</span>
        </div>
        <div className="stepper">
          {STEPS.map((s) => (
            <span key={s.path} className={`step ${location.pathname === s.path ? "active" : ""}`}>
              {s.label}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
