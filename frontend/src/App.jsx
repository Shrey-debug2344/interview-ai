import { Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar.jsx";
import Home from "./pages/Home.jsx";
import InterviewRoom from "./pages/InterviewRoom.jsx";
import CodingRound from "./pages/CodingRound.jsx";
import Results from "./pages/Results.jsx";

export default function App() {
  return (
    <div className="app-shell">
      <Navbar />
      <div className="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/interview" element={<InterviewRoom />} />
          <Route path="/coding" element={<CodingRound />} />
          <Route path="/results" element={<Results />} />
        </Routes>
      </div>
    </div>
  );
}
