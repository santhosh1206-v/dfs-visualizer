import React, { useState, useRef, useEffect } from "react";

export default function GraphCanvas({
  nodes,
  edges,
  setNodes,
  setEdges,
  currentStep,
  isRunning,
}) {
  const svgRef = useRef(null);
  const [selectedNode, setSelectedNode] = useState(null);
  const [draggingNode, setDraggingNode] = useState(null);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [pendingEdge, setPendingEdge] = useState(null);
  const [newEdgeIndex, setNewEdgeIndex] = useState(null);
  const [rippleNode, setRippleNode] = useState(null);

  // Ripple on final
  useEffect(() => {
    if (currentStep?.type === "FINAL") {
      const order = currentStep.traversalOrder;
      if (order && order.length > 0) {
        setRippleNode(order[order.length - 1]);
        setTimeout(() => setRippleNode(null), 1000);
      }
    }
  }, [currentStep]);

  const getNextNodeId = () => {
    const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    return letters[nodes.length] || `N${nodes.length}`;
  };

  // Click on empty canvas = add node
  const handleCanvasClick = (e) => {
    if (isRunning) return;
    if (e.target !== svgRef.current) return;

    const rect = svgRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    const newNode = { id: getNextNodeId(), x, y, isNew: true };
    setNodes((prev) => [...prev, newNode]);
    setSelectedNode(null);

    setTimeout(() => {
      setNodes((prev) =>
        prev.map((n) => (n.id === newNode.id ? { ...n, isNew: false } : n))
      );
    }, 500);
  };

  // Click on node
  const handleNodeClick = (e, nodeId) => {
    e.stopPropagation();
    if (isRunning) return;

    if (selectedNode === null) {
      setSelectedNode(nodeId);
    } else if (selectedNode === nodeId) {
      setSelectedNode(null);
    } else {
      const alreadyExists = edges.some(
        (edge) =>
          (edge.source === selectedNode && edge.target === nodeId) ||
          (edge.source === nodeId && edge.target === selectedNode)
      );

      if (!alreadyExists) {
        const newEdge = {
          source: selectedNode,
          target: nodeId,
          isNew: true,
        };
        setEdges((prev) => {
          const updated = [...prev, newEdge];
          setNewEdgeIndex(updated.length - 1);
          return updated;
        });
        setTimeout(() => {
          setNewEdgeIndex(null);
          setEdges((prev) =>
            prev.map((e, i) =>
              i === edges.length ? { ...e, isNew: false } : e
            )
          );
        }, 700);
      }
      setSelectedNode(null);
    }
  };

  // Drag
  const handleMouseDown = (e, nodeId) => {
    e.stopPropagation();
    if (isRunning) return;
    const rect = svgRef.current.getBoundingClientRect();
    const node = nodes.find((n) => n.id === nodeId);
    setDraggingNode(nodeId);
    setDragOffset({
      x: e.clientX - rect.left - node.x,
      y: e.clientY - rect.top - node.y,
    });
  };

  const handleMouseMove = (e) => {
    if (!draggingNode) return;
    const rect = svgRef.current.getBoundingClientRect();
    setNodes((prev) =>
      prev.map((n) =>
        n.id === draggingNode
          ? {
              ...n,
              x: e.clientX - rect.left - dragOffset.x,
              y: e.clientY - rect.top - dragOffset.y,
            }
          : n
      )
    );
  };

  const handleMouseUp = () => setDraggingNode(null);

  // Touch support
  const handleTouchStart = (e, nodeId) => {
    e.stopPropagation();
    if (isRunning) return;
    const touch = e.touches[0];
    const rect = svgRef.current.getBoundingClientRect();
    const node = nodes.find((n) => n.id === nodeId);
    setDraggingNode(nodeId);
    setDragOffset({
      x: touch.clientX - rect.left - node.x,
      y: touch.clientY - rect.top - node.y,
    });
  };

  const handleTouchMove = (e) => {
    if (!draggingNode) return;
    const touch = e.touches[0];
    const rect = svgRef.current.getBoundingClientRect();
    setNodes((prev) =>
      prev.map((n) =>
        n.id === draggingNode
          ? {
              ...n,
              x: touch.clientX - rect.left - dragOffset.x,
              y: touch.clientY - rect.top - dragOffset.y,
            }
          : n
      )
    );
  };

  // ---- Color logic ----

  const getNodeColor = (nodeId) => {
    if (!currentStep) return "#7c3aed"; // default purple

    const { currentNode, visited, type, traversalOrder } = currentStep;

    if (type === "FINAL" && traversalOrder?.includes(nodeId))
      return "#c026d3"; // fuchsia — traversed
    if (nodeId === currentNode) return "#f43f5e"; // red — currently visiting
    if (visited?.has(nodeId)) return "#9333ea"; // purple — visited
    return "#7c3aed"; // dark purple — unvisited
  };

  const isOnTraversalEdge = (edge) => {
    if (!currentStep) return false;
    const { type, traversalEdges } = currentStep;
    if (type !== "FINAL" || !traversalEdges) return false;
    return traversalEdges.some(
      (te) =>
        (te.source === edge.source && te.target === edge.target) ||
        (te.source === edge.target && te.target === edge.source)
    );
  };

  const isExploringEdge = (edge) => {
    if (!currentStep?.highlightEdge) return false;
    const h = currentStep.highlightEdge;
    return (
      (edge.source === h.source && edge.target === h.target) ||
      (edge.source === h.target && edge.target === h.source)
    );
  };

  const getEdgeColor = (edge) => {
    if (!currentStep) return "#4b5563";
    if (isOnTraversalEdge(edge)) return "#c026d3"; // fuchsia
    if (isExploringEdge(edge)) return "#f43f5e";   // red/pink
    return "#4b5563"; // grey
  };

  const getEdgeWidth = (edge) => {
    if (isOnTraversalEdge(edge)) return 4;
    if (isExploringEdge(edge)) return 3;
    return 2;
  };

  const isOnFinalPath = (nodeId) => {
    if (!currentStep) return false;
    const { type, traversalOrder } = currentStep;
    return type === "FINAL" && traversalOrder?.includes(nodeId);
  };

  const getEdgeMidpoint = (edge) => {
    const source = nodes.find((n) => n.id === edge.source);
    const target = nodes.find((n) => n.id === edge.target);
    if (!source || !target) return { x: 0, y: 0 };
    return {
      x: (source.x + target.x) / 2,
      y: (source.y + target.y) / 2,
    };
  };

  return (
    <div className="relative bg-gray-950 rounded-xl overflow-hidden border border-purple-900/40 w-full h-full">

      {/* Hint */}
      {nodes.length === 0 && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <p className="text-gray-600 text-sm">
            Click anywhere to add nodes
          </p>
        </div>
      )}

      {/* SVG Canvas */}
      <svg
        ref={svgRef}
        className="w-full h-full cursor-crosshair"
        onClick={handleCanvasClick}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleMouseUp}
      >
        {/* Edges */}
        {edges.map((edge, index) => {
          const source = nodes.find((n) => n.id === edge.source);
          const target = nodes.find((n) => n.id === edge.target);
          if (!source || !target) return null;

          const color = getEdgeColor(edge);
          const width = getEdgeWidth(edge);
          const exploring = isExploringEdge(edge);
          const traversal = isOnTraversalEdge(edge);
          const isNew = edge.isNew || index === newEdgeIndex;

          return (
            <g key={index}>
              <line
                x1={source.x} y1={source.y}
                x2={target.x} y2={target.y}
                stroke={color}
                strokeWidth={width}
                strokeLinecap="round"
                className={`
                  ${isNew ? "edge-draw" : ""}
                  ${exploring ? "edge-flow" : ""}
                  ${traversal ? "edge-glow" : ""}
                `}
              />
            </g>
          );
        })}

        {/* Nodes */}
        {nodes.map((node) => {
          const color = getNodeColor(node.id);
          const isSelected = selectedNode === node.id;
          const onFinalPath = isOnFinalPath(node.id);
          const isCurrentVisiting =
            currentStep?.currentNode === node.id &&
            currentStep?.type === "VISIT_NODE";
          const isRippling = rippleNode === node.id;

          return (
            <g
              key={node.id}
              onClick={(e) => handleNodeClick(e, node.id)}
              onMouseDown={(e) => handleMouseDown(e, node.id)}
              onTouchStart={(e) => handleTouchStart(e, node.id)}
              style={{ cursor: isRunning ? "default" : "pointer" }}
              className={node.isNew ? "node-bounce" : ""}
            >
              {/* Ripple on final */}
              {isRippling && (
                <>
                  <circle
                    cx={node.x} cy={node.y} r={20}
                    fill="none"
                    stroke="#c026d3"
                    strokeWidth={3}
                    style={{
                      animation: "ripple 0.8s ease-out forwards",
                    }}
                  />
                  <circle
                    cx={node.x} cy={node.y} r={20}
                    fill="none"
                    stroke="#a855f7"
                    strokeWidth={2}
                    style={{
                      animation: "ripple 0.8s ease-out 0.2s forwards",
                    }}
                  />
                </>
              )}

              {/* Pulse ring when visiting */}
              {isCurrentVisiting && (
                <circle
                  cx={node.x} cy={node.y} r={22}
                  fill="none"
                  stroke="#f43f5e"
                  strokeWidth={2}
                  opacity={0.6}
                  style={{
                    animation: "pulseRing 0.8s ease-out infinite",
                  }}
                />
              )}

              {/* Selection ring */}
              {isSelected && (
                <circle
                  cx={node.x} cy={node.y} r={26}
                  fill="none"
                  stroke="#c026d3"
                  strokeWidth={2}
                  strokeDasharray="5,3"
                />
              )}

              {/* Node circle */}
              <circle
                cx={node.x} cy={node.y} r={20}
                fill={color}
                stroke={onFinalPath ? "#c026d3" : "white"}
                strokeWidth={onFinalPath ? 3 : 2}
                className={onFinalPath ? "node-glow" : ""}
              />

              {/* Node label */}
              <text
                x={node.x} y={node.y + 5}
                textAnchor="middle"
                fill="white"
                fontSize={14}
                fontWeight="bold"
              >
                {node.id}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}