import { useNavigate } from "react-router-dom";
import { MoveRight, FileCheck, BarChart3, Shield, ListChecks, Layers } from "lucide-react";
import { useEffect, useState } from "react";
import "../styles/Intro.css";

const playSound = (type) => {
  const audio = new Audio(`/sounds/${type}.mp3`);
  audio.volume = 0.4;
  audio.play().catch(() => {});
};

export default function Intro() {
  const navigate = useNavigate();
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setTimeout(() => setLoaded(true), 100);
  }, []);

  const handleStart = () => {
    playSound("click");
    navigate("/type");
  };

  return (
    <div className={`intro-page ${loaded ? "loaded" : ""}`}>
      <div className="page-bg" />
      <div className="noise-overlay" />

      <div className="container">
        <nav className="navbar">
          <div className="logo">
            <div className="logo-icon">
              <FileCheck size={18} color="white" />
            </div>
            <span>RANKER<span style={{ color: "var(--accent)" }}>.AI</span></span>
          </div>
          
        </nav>

        <main className="hero">
          <div className="hero-glow" />
          <div className="hero-glow-2" />

          

          <h1>Resume screening<br />and role matching</h1>

          <p className="subtitle">
            Review resumes against a target role, identify relevant skills and find areas for improvement.
          </p>

          <div className="hero-cta">
            <button className="btn-primary" onClick={handleStart}>
              Start analysis
              <MoveRight size={22} />
            </button>
            </div>

          <div className="features-grid">
            <FeatureCard
              icon={<FileCheck size={24} />}
              title="Resume scoring"
              desc="Review rule-based scores and grades for role fit."
              color="var(--accent)"
            />
            <FeatureCard
              icon={<ListChecks size={24} />}
              title="Skill matching"
              desc="Identify skills relevant to the selected role."
              color="var(--accent)"
            />
            <FeatureCard
              icon={<BarChart3 size={28} />}
              title="Candidate comparison"
              desc="Score distribution, skill frequency, and grade breakdowns at a glance."
              color="var(--accent)"
            />
            <FeatureCard
              icon={<Shield size={28} />}
              title="Resume feedback"
              desc="Auto-generated feedback with missing critical skills highlighted."
              color="var(--accent)"
            />
          </div>

          <div className="powered-strip">
            <Layers size={14} />
            <span>Detects Education • Certifications • LinkedIn • GitHub • Experience Level • Projects</span>
          </div>
        </main>

        <footer>
          © 2026 Ranker.ai · Saksham
        </footer>
      </div>
    </div>
  );
}

function FeatureCard({ icon, title, desc, color }) {
  return (
    <div className="feature-card">
      <div className="icon-wrapper" style={{ color }}>{icon}</div>
      <h3>{title}</h3>
      <p>{desc}</p>
    </div>
  );
}