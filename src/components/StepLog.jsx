import React, { useEffect, useRef, useState } from "react";

export default function StepLog({ steps, currentStepIndex }) {
  const bottomRef = useRef(null);
  const [visibleSteps, setVisibleSteps] = useState([]);
  const [confetti, setConfetti] = useState(false);

  useEffect(() => {
    if (!steps || steps.length === 0) {
      setVisibleSteps([]);
      return;
    }

    setVisibleSteps(
      steps.slice(0, currentStepIndex + 1).map((step, index) => ({
        ...step,
        isNew: index === currentStepIndex,
      }))
    );

    // Trigger confetti on final step
    if (steps[currentStepIndex]?.type === "FINAL") {
      setConfetti(true);
      setTimeout(() => setConfetti(false), 2000);
    }
  }, [currentStepIndex, steps]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [visibleSteps]);

  // Step type to icon
  const getIcon = (type) => {
    switch (type) {
      case "INIT":          return "🚀";
      case "VISIT_NODE":    return "👁️";
      case "EXPLORE_EDGE":  return "🔍";
      case "PUSH_STACK":    return "📥";
      case "BACKTRACK":     return "↩️";
      case "NO_NEIGHBORS":  return "🚫";
      case "FINAL":         return "🏆";
      default:              return "•";
    }
  };

  // Step type to color — purple theme
  const getColor = (type, isActive) => {
    if (isActive) return "text-white";
    switch (type) {
      case "INIT":          return "text-purple-400";
      case "VISIT_NODE":    return "text-pink-400";
      case "EXPLORE_EDGE":  return "text-violet-400";
      case "PUSH_STACK":    return "text-fuchsia-400";
      case "BACKTRACK":     return "text-red-400";
      case "NO_NEIGHBORS":  return "text-gray-400";
      case "FINAL":         return "text-purple-300";
      default:              return "text-gray-500";
    }
  };

  // Confetti pieces
  const confettiColors = [
    "#c026d3", "#a855f7", "#ec4899",
    "#f43f5e", "#8b5cf6", "#d946ef",
  ];

  const confettiPieces = Array.from({ length: 20 }, (_, i) => ({
    id: i,
    color: confettiColors[i % confettiColors.length],
    left: `${Math.random() * 100}%`,
    delay: `${Math.random() * 0.8}s`,
    size: `${6 + Math.random() * 6}px`,
  }));

  if (!steps || steps.length === 0) {
    return (
      <div className="bg-gray-900 rounded-xl p-4 h-48">
        <h2 className="text-white font-bold text-lg mb-3">Step Log</h2>
        <p className="text-gray-500 text-sm">Steps will appear here...</p>
      </div>
    );
  }

  return (
    <div className="bg-gray-900 rounded-xl p-4 relative overflow-hidden">

      {/* Confetti — purple theme */}
      {confetti && (
        <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
          {confettiPieces.map((piece) => (
            <div
              key={piece.id}
              className="confetti-piece"
              style={{
                backgroundColor: piece.color,
                left: piece.left,
                top: "-10px",
                width: piece.size,
                height: piece.size,
                animationDelay: piece.delay,
              }}
            />
          ))}
        </div>
      )}

      <h2 className="text-white font-bold text-lg mb-3">
        Step Log{" "}
        <span className="text-gray-500 text-sm font-normal">
          ({currentStepIndex + 1} / {steps.length})
        </span>
      </h2>

      <div className="h-48 overflow-y-auto flex flex-col gap-1 pr-1">
        {visibleSteps.map((step, index) => {
          const isActive = index === currentStepIndex;

          return (
            <div
              key={index}
              className={`
                flex items-start gap-2 px-3 py-2 rounded-lg text-sm
                transition-all duration-300
                ${step.isNew ? "step-slide-in" : ""}
                ${isActive
                  ? "bg-purple-900/30 border border-purple-500/30"
                  : "bg-transparent"
                }
              `}
            >
              <span className="mt-0.5 text-base leading-none">
                {getIcon(step.type)}
              </span>
              <span className={getColor(step.type, isActive)}>
                {step.message}
              </span>
            </div>
          );
        })}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}