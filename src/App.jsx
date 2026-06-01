import React, { useState } from "react";
import GraphCanvas from "./components/GraphCanvas";
import ControlPanel from "./components/ControlPanel";
import StackPanel from "./components/StackPanel";
import StepLog from "./components/StepLog";
import { runDFS } from "./algorithms/dfs";
import { useAnimation } from "./hooks/useAnimation";

export default function App() {
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [sourceId, setSourceId] = useState("");
  const [steps, setSteps] = useState([]);
  const [mobileTab, setMobileTab] = useState("canvas");

  const {
    currentStep,
    currentStepIndex,
    totalSteps,
    isPlaying,
    isFinished,
    progress,
    speed,
    play,
    pause,
    nextStep,
    prevStep,
    reset,
    changeSpeed,
  } = useAnimation(steps);

  const isRunning = steps.length > 0;

  // Run DFS
  const handlePlay = () => {
    if (steps.length > 0) {
      play();
      return;
    }
    if (!sourceId) return;

    const result = runDFS(nodes, edges, sourceId);
    setSteps(result.steps);
    setTimeout(() => play(), 100);
  };

  // Reset animation only
  const handleReset = () => {
    setSteps([]);
    reset();
  };

  // Clear everything
  const handleClearAll = () => {
    setNodes([]);
    setEdges([]);
    setSourceId("");
    setSteps([]);
    reset();
  };

  const finalStep = steps.length > 0 ? steps[steps.length - 1] : null;

  return (
    <div className="min-h-screen bg-gray-950 text-white flex flex-col">

      {/* Header */}
      <header className="border-b border-purple-900/40 px-4 py-3 flex items-center justify-between"
        style={{
          background: "linear-gradient(90deg, #1a0533 0%, #0f172a 100%)"
        }}
      >
        <div>
          <h1 className="text-base md:text-xl font-bold text-white">
            DFS Visualizer
          </h1>
          <p className="text-purple-400 text-xs hidden md:block">
            ADA — 4th Semester | Depth First Search Animation
          </p>
        </div>
        <div className="flex gap-3 text-xs md:text-sm text-gray-400">
          <span>
            Nodes: <span className="text-purple-300 font-bold">{nodes.length}</span>
          </span>
          <span>
            Edges: <span className="text-purple-300 font-bold">{edges.length}</span>
          </span>
          {isRunning && (
            <span className="hidden md:inline">
              Step: <span className="text-pink-400 font-bold">
                {currentStepIndex + 1}/{totalSteps}
              </span>
            </span>
          )}
        </div>
      </header>

      {/* ==========================================
          DESKTOP LAYOUT
      ========================================== */}
      <div className="hidden md:flex flex-1 gap-4 p-4 overflow-hidden">

        {/* Left: Canvas */}
        <div className="flex-1 flex flex-col gap-4 min-w-0">
          <div className="flex-1 min-h-0" style={{ minHeight: "420px" }}>
            <GraphCanvas
              nodes={nodes}
              edges={edges}
              setNodes={setNodes}
              setEdges={setEdges}
              currentStep={currentStep}
              isRunning={isRunning}
            />
          </div>

          {/* Final result bar */}
          {finalStep && isFinished && (
            <div className="rounded-xl px-5 py-3 border border-purple-500/30 flex items-center justify-between result-flash"
              style={{
                background: "linear-gradient(90deg, #2d1b69 0%, #1a0533 100%)"
              }}
            >
              <div>
                <p className="text-purple-300 font-bold text-sm">
                  🏆 DFS Traversal Complete
                </p>
                <p className="text-white text-lg font-mono font-bold mt-0.5">
                  {finalStep.traversalOrder?.join(" → ") || "No traversal"}
                </p>
              </div>
              <div className="text-right">
                <p className="text-gray-400 text-sm">Nodes Visited</p>
                <p className="text-purple-400 text-3xl font-black">
                  {finalStep.traversalOrder?.length || 0}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Right: Side Panel */}
        <div className="w-72 flex flex-col gap-4 overflow-y-auto">
          <ControlPanel
            nodes={nodes}
            sourceId={sourceId}
            onSourceChange={setSourceId}
            onPlay={handlePlay}
            onPause={pause}
            onNextStep={nextStep}
            onPrevStep={prevStep}
            onReset={handleReset}
            onClearAll={handleClearAll}
            onSpeedChange={changeSpeed}
            isPlaying={isPlaying}
            isFinished={isFinished}
            progress={progress}
            speed={speed}
            hasSteps={steps.length > 0}
          />
          <StackPanel
            nodes={nodes}
            currentStep={currentStep}
          />
          <StepLog
            steps={steps}
            currentStepIndex={currentStepIndex}
          />
        </div>
      </div>

      {/* ==========================================
          MOBILE LAYOUT
      ========================================== */}
      <div className="flex md:hidden flex-col flex-1 overflow-hidden">

        {/* Mobile Tab Bar */}
        <div className="flex border-b border-purple-900/40 bg-gray-900">
          {[
            { id: "canvas",   label: "🗺 Canvas"  },
            { id: "controls", label: "🎮 Controls" },
            { id: "stack",    label: "📚 Stack"   },
            { id: "log",      label: "📝 Log"     },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setMobileTab(tab.id)}
              className={`flex-1 py-2.5 text-xs font-medium transition-all
                ${mobileTab === tab.id
                  ? "text-white border-b-2 border-purple-500"
                  : "text-gray-500"
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Mobile Canvas */}
        {mobileTab === "canvas" && (
          <div className="flex flex-col flex-1 gap-3 p-3 overflow-hidden">
            <div className="flex-1 mobile-canvas">
              <GraphCanvas
                nodes={nodes}
                edges={edges}
                setNodes={setNodes}
                setEdges={setEdges}
                currentStep={currentStep}
                isRunning={isRunning}
              />
            </div>

            {/* Final result mobile */}
            {finalStep && isFinished && (
              <div className="rounded-xl px-4 py-3 border border-purple-500/30 result-flash"
                style={{
                  background: "linear-gradient(90deg, #2d1b69 0%, #1a0533 100%)"
                }}
              >
                <p className="text-purple-300 font-bold text-sm">
                  🏆 DFS Complete
                </p>
                <p className="text-white font-mono font-bold text-sm mt-0.5">
                  {finalStep.traversalOrder?.join(" → ")}
                </p>
                <p className="text-purple-400 font-black text-xl mt-1">
                  Visited: {finalStep.traversalOrder?.length} nodes
                </p>
              </div>
            )}
          </div>
        )}

        {/* Mobile Controls */}
        {mobileTab === "controls" && (
          <div className="flex-1 overflow-y-auto p-3">
            <ControlPanel
              nodes={nodes}
              sourceId={sourceId}
              onSourceChange={setSourceId}
              onPlay={handlePlay}
              onPause={pause}
              onNextStep={nextStep}
              onPrevStep={prevStep}
              onReset={handleReset}
              onClearAll={handleClearAll}
              onSpeedChange={changeSpeed}
              isPlaying={isPlaying}
              isFinished={isFinished}
              progress={progress}
              speed={speed}
              hasSteps={steps.length > 0}
            />
          </div>
        )}

        {/* Mobile Stack */}
        {mobileTab === "stack" && (
          <div className="flex-1 overflow-y-auto p-3">
            <StackPanel
              nodes={nodes}
              currentStep={currentStep}
            />
          </div>
        )}

        {/* Mobile Log */}
        {mobileTab === "log" && (
          <div className="flex-1 overflow-y-auto p-3">
            <StepLog
              steps={steps}
              currentStepIndex={currentStepIndex}
            />
          </div>
        )}

      </div>
    </div>
  );
}