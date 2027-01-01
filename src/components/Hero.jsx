// src/components/Hero.jsx
import React from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Hero.css";
import NeuralNetworkBackground from "./NeuralNetworkBackground";
import { useAppAccess } from "../contexts/AppAccessContext";

const Hero = () => {
  const navigate = useNavigate();
  const { switchMode } = useAppAccess();

  const handleStudioDemo = () => {
    switchMode("demo");
    navigate("/studio");
  };

  return (
    <section className="hero">
      {/* The dynamic background */}
      <NeuralNetworkBackground withSpiral={false} nodeCount={40} />

      {/* The floating content */}
      <div className="hero-content">
        <h1>Think your idea through before you spend money on it</h1>
        <p>
          IdeaCodex challenges your idea, shows you the weak points, and helps you decide the next step before
          you pay for it or present it.
        </p>

        <div className="hero-buttons">
          <button className="btn-explore-studio" onClick={handleStudioDemo}>
            Think it through
          </button>

          <button className="btn-explore-market" onClick={() => navigate("/studio?mode=grant-reviewer")}>
            Check a funding application
          </button>
        </div>
      </div>
    </section>
  );
};

export default Hero;
