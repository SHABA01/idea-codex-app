import React from "react";
import "../styles/Features.css";

const Features = () => {
  const cards = [
    {
      title: "Thinking Modes",
      text: "Thirteen ways to test one idea. Reality Lens shows what you can't see, Reality Breaker attacks your reasoning, and Idea Funeral explains how it could die.",
    },
    {
      title: "Idea Studio",
      text: "Work out your costs, customers and plan with simple tools, and keep the results beside your thinking.",
    },
    {
      title: "Application Checker",
      text: "Paste a funding application and get a practice score, the weak points and the hard questions a judge could ask.",
    },
    {
      title: "Think With Others (Coming Soon)",
      text: "Share an idea with people you trust and collect their comments in one place.",
      comingSoon: true, // flag for styling
    },
  ];

  return (
    <section className="features">
      {cards.map((card, index) => (
        <div
          key={index}
          className={`feature-card ${card.comingSoon ? "coming-soon" : ""}`}
        >
          <h3>{card.title}</h3>
          <p>{card.text}</p>
        </div>
      ))}
    </section>
  );
};

export default Features;
