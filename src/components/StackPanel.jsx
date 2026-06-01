import React, { useEffect, useRef, useState } from "react";

export default function StackPanel({ currentStep }) {
  const [prevStack, setPrevStack] = useState([]);
  const [flashItems, setFlashItems] = useState(new Set());
  const topRef = useRef(null);

  // Detect stack changes and trigger flash
  useEffect(() => {
    if (!currentStep) return;

    const newFlash = new Set();
    const currentStack = currentStep.stack || [];

    // Find newly pushed items
    currentStack.forEach((item) => {
      if (!prevStack.includes(item)) {
        newFlash.add(item);
      }
    });

    if (newFlash.size > 0) {
      setFlashItems(newFlash);
      setTimeout(() => setFlashItems(new Set()), 800);
    }

    setPrevStack([...currentStack]);
  }, [currentStep]);

  // Auto scroll to top of stack
  useEffect(() => {
    topRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [currentStep?.stack]);

  if (!currentStep) {
    return (
      <div className="bg-gray-900 rounded-xl p-4">
        <h2 className="text-white font-bold text-lg mb-3">
          Stack
        </h2>
        <p className="text-gray-500 text-sm">
          Run DFS to see stack operations
        </p>
      </div>
    );
  }

  const { stack, visited, currentNode, traversalOrder } = currentStep;
  const stackTop = stack[stack.length - 1];

  return (
    <div className="bg-gray-900 rounded-xl p-4 flex flex-col gap-4">

      {/* Stack Visualization */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-white font-bold text-lg">Stack</h2>
          <span className="text-purple-400 text-sm font-mono">
            size: {stack.length}
          </span>
        </div>

        {/* Stack box */}
        <div className="bg-gray-950 rounded-xl border border-purple-900/50 overflow-hidden">

          {/* Top label */}
          <div className="bg-purple-900/30 px-3 py-1 border-b border-purple-900/50">
            <span className="text-purple-400 text-xs font-bold">TOP</span>
          </div>

          {/* Stack items — reversed so top is at top */}
          <div className="flex flex-col p-2 gap-1 min-h-16 max-h-40 overflow-y-auto">
            {stack.length === 0 ? (
              <p className="text-gray-600 text-xs text-center py-3">
                Stack is empty
              </p>
            ) : (
              [...stack].reverse().map((item, index) => {
                const isTop = index === 0;
                const isFlashing = flashItems.has(item);

                return (
                  <div
                    key={`${item}-${index}`}
                    ref={isTop ? topRef : null}
                    className={`
                      flex items-center justify-between
                      px-3 py-2 rounded-lg text-sm
                      transition-all duration-300
                      ${isFlashing ? "flash-purple stack-push" : ""}
                      ${isTop
                        ? "bg-purple-600 text-white font-bold"
                        : "bg-gray-800 text-gray-300"
                      }
                    `}
                  >
                    <span className="font-mono font-bold">{item}</span>
                    {isTop && (
                      <span className="text-xs bg-purple-400/30 px-2 py-0.5 rounded-full text-purple-200">
                        next
                      </span>
                    )}
                  </div>
                );
              })
            )}
          </div>

          {/* Bottom label */}
          <div className="bg-gray-800/50 px-3 py-1 border-t border-gray-800">
            <span className="text-gray-600 text-xs font-bold">BOTTOM</span>
          </div>
        </div>
      </div>

      {/* Traversal Order */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-white font-bold text-sm">Traversal Order</h3>
          <span className="text-purple-400 text-xs">
            {traversalOrder?.length || 0} nodes
          </span>
        </div>

        <div className="flex flex-wrap gap-1">
          {traversalOrder && traversalOrder.length > 0 ? (
            traversalOrder.map((nodeId, index) => (
              <div key={index} className="flex items-center gap-1">
                <span
                  className={`
                    px-2.5 py-1 rounded-lg text-xs font-bold font-mono
                    ${nodeId === currentNode
                      ? "bg-red-500 text-white"
                      : "bg-purple-900/50 text-purple-300"
                    }
                  `}
                >
                  {nodeId}
                </span>
                {index < traversalOrder.length - 1 && (
                  <span className="text-gray-600 text-xs">→</span>
                )}
              </div>
            ))
          ) : (
            <p className="text-gray-600 text-xs">Not started yet</p>
          )}
        </div>
      </div>

      {/* Visited count */}
      <div className="flex items-center justify-between bg-gray-950 rounded-lg px-3 py-2">
        <span className="text-gray-400 text-sm">Visited Nodes</span>
        <span className="text-purple-400 font-bold font-mono">
          {visited?.size || 0} / {/* total handled in App */}
          <span className="text-gray-500"> nodes</span>
        </span>
      </div>

    </div>
  );
}