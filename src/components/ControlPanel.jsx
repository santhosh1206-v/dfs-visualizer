import React from "react";

export default function ControlPanel({
  nodes,
  sourceId,
  onSourceChange,
  onPlay,
  onPause,
  onNextStep,
  onPrevStep,
  onReset,
  onClearAll,
  onSpeedChange,
  isPlaying,
  isFinished,
  progress,
  speed,
  hasSteps,
}) {
  const speedOptions = [
    { label: "Slow",   value: 1500 },
    { label: "Medium", value: 800  },
    { label: "Fast",   value: 300  },
  ];

  return (
    <div className="bg-gray-900 rounded-xl p-4 flex flex-col gap-4">

      {/* Header */}
      <div>
        <h2 className="text-white font-bold text-lg">Control Panel</h2>
        <p className="text-purple-400 text-xs mt-0.5">
          Depth First Search
        </p>
      </div>

      {/* Source Node only — no destination in DFS */}
      <div className="flex flex-col gap-2">
        <label className="text-gray-400 text-sm">Start Node</label>
        <select
          value={sourceId}
          onChange={(e) => onSourceChange(e.target.value)}
          className="bg-gray-800 text-white rounded-lg px-3 py-2 text-sm border border-purple-900/50 focus:outline-none focus:border-purple-500"
        >
          <option value="">-- Select --</option>
          {nodes.map((node) => (
            <option key={node.id} value={node.id}>
              Node {node.id}
            </option>
          ))}
        </select>
      </div>

      {/* Speed */}
      <div className="flex flex-col gap-2">
        <label className="text-gray-400 text-sm">Animation Speed</label>
        <div className="flex gap-2">
          {speedOptions.map((opt) => (
            <button
              key={opt.value}
              onClick={() => onSpeedChange(opt.value)}
              className={`flex-1 py-1.5 rounded-lg text-sm font-medium transition-all
                ${speed === opt.value
                  ? "bg-purple-600 text-white"
                  : "bg-gray-800 text-gray-400 hover:bg-gray-700"
                }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Progress Bar */}
      {hasSteps && (
        <div className="flex flex-col gap-1">
          <div className="flex justify-between text-xs text-gray-500">
            <span>Progress</span>
            <span>{progress}%</span>
          </div>
          <div className="w-full bg-gray-800 rounded-full h-2">
            <div
              className="bg-purple-500 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      )}

      {/* Buttons */}
      <div className="flex flex-col gap-2">

        {/* Run DFS */}
        {!hasSteps && (
          <button
            onClick={onPlay}
            disabled={!sourceId}
            className={`w-full py-2.5 rounded-lg font-bold text-sm text-white
              transition-all disabled:opacity-40 disabled:cursor-not-allowed
              ${sourceId
                ? "bg-purple-600 hover:bg-purple-500 button-pulse"
                : "bg-purple-600"
              }`}
          >
            ▶ Run DFS
          </button>
        )}

        {/* Play / Pause */}
        {hasSteps && !isFinished && (
          <button
            onClick={isPlaying ? onPause : onPlay}
            className={`w-full py-2.5 rounded-lg font-bold text-sm transition-all text-white
              ${isPlaying
                ? "bg-pink-600 hover:bg-pink-500"
                : "bg-purple-600 hover:bg-purple-500"
              }`}
          >
            {isPlaying ? "⏸ Pause" : "▶ Play"}
          </button>
        )}

        {/* Finished */}
        {hasSteps && isFinished && (
          <div className="w-full py-2.5 rounded-lg font-bold text-sm text-center bg-fuchsia-700 text-white result-flash">
            🏆 DFS Complete
          </div>
        )}

        {/* Prev / Next */}
        {hasSteps && (
          <div className="flex gap-2">
            <button
              onClick={onPrevStep}
              className="flex-1 py-2 rounded-lg text-sm bg-gray-800 text-gray-300 hover:bg-gray-700 transition-all"
            >
              ⏮ Prev
            </button>
            <button
              onClick={onNextStep}
              disabled={isFinished}
              className="flex-1 py-2 rounded-lg text-sm bg-gray-800 text-gray-300 hover:bg-gray-700 disabled:opacity-40 transition-all"
            >
              Next ⏭
            </button>
          </div>
        )}

        {/* Reset */}
        {hasSteps && (
          <button
            onClick={onReset}
            className="w-full py-2 rounded-lg text-sm bg-gray-800 text-gray-400 hover:bg-gray-700 transition-all"
          >
            🔄 Reset Animation
          </button>
        )}

        {/* Clear All */}
        <button
          onClick={onClearAll}
          className="w-full py-2 rounded-lg text-sm bg-red-900/50 text-red-400 hover:bg-red-900 transition-all"
        >
          🗑 Clear All
        </button>
      </div>

      {/* DFS Info Box */}
      <div className="bg-purple-900/20 border border-purple-900/40 rounded-xl p-3 flex flex-col gap-1">
        <p className="text-purple-300 text-xs font-bold">About DFS</p>
        <p className="text-gray-400 text-xs leading-relaxed">
          Depth First Search explores as far as possible along each branch before backtracking. Uses a Stack data structure.
        </p>
      </div>

    </div>
  );
}