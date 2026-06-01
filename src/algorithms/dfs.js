// ==========================================
// DFS - DEPTH FIRST SEARCH + ALL STEPS
// ==========================================

export function runDFS(nodes, edges, sourceId) {
  const visited = new Set();
  const stack = [];
  const steps = [];
  const traversalOrder = [];
  const parentMap = {};

  // Build adjacency list
  const adjacency = {};
  nodes.forEach((n) => (adjacency[n.id] = []));
  edges.forEach((edge) => {
    adjacency[edge.source].push(edge.target);
    adjacency[edge.target].push(edge.source);
  });

  // Initialize
  stack.push(sourceId);
  parentMap[sourceId] = null;

  steps.push({
    type: "INIT",
    visited: new Set(),
    stack: [sourceId],
    currentNode: null,
    highlightEdge: null,
    traversalOrder: [],
    message: `Starting DFS from Node ${sourceId}. Pushed ${sourceId} to stack.`,
  });

  // Main DFS loop
  while (stack.length > 0) {
    const currentNode = stack[stack.length - 1];

    if (visited.has(currentNode)) {
      stack.pop();
      steps.push({
        type: "BACKTRACK",
        visited: new Set(visited),
        stack: [...stack],
        currentNode,
        highlightEdge: null,
        traversalOrder: [...traversalOrder],
        message: `Node ${currentNode} already visited. Backtracking...`,
      });
      continue;
    }

    // Visit current node
    visited.add(currentNode);
    traversalOrder.push(currentNode);

    steps.push({
      type: "VISIT_NODE",
      visited: new Set(visited),
      stack: [...stack],
      currentNode,
      highlightEdge: null,
      traversalOrder: [...traversalOrder],
      message: `Visiting Node ${currentNode}. Added to traversal order.`,
    });

    // Get unvisited neighbors
    const neighbors = adjacency[currentNode].filter(
      (n) => !visited.has(n)
    );

    if (neighbors.length === 0) {
      // No unvisited neighbors
      stack.pop();
      steps.push({
        type: "NO_NEIGHBORS",
        visited: new Set(visited),
        stack: [...stack],
        currentNode,
        highlightEdge: null,
        traversalOrder: [...traversalOrder],
        message: `Node ${currentNode} has no unvisited neighbors. Popping from stack.`,
      });
    } else {
      // Push all unvisited neighbors
      neighbors.forEach((neighbor) => {
        if (parentMap[neighbor] === undefined) {
          parentMap[neighbor] = currentNode;
        }

        // Show edge being explored
        steps.push({
          type: "EXPLORE_EDGE",
          visited: new Set(visited),
          stack: [...stack],
          currentNode,
          highlightEdge: { source: currentNode, target: neighbor },
          traversalOrder: [...traversalOrder],
          message: `Exploring edge ${currentNode} → ${neighbor}.`,
        });

        stack.push(neighbor);

        steps.push({
          type: "PUSH_STACK",
          visited: new Set(visited),
          stack: [...stack],
          currentNode,
          highlightEdge: { source: currentNode, target: neighbor },
          traversalOrder: [...traversalOrder],
          message: `Pushed Node ${neighbor} to stack.`,
        });
      });
    }
  }

  // Build traversal edges from parentMap
  const traversalEdges = [];
  Object.keys(parentMap).forEach((node) => {
    if (parentMap[node] !== null) {
      traversalEdges.push({
        source: parentMap[node],
        target: node,
      });
    }
  });

  steps.push({
    type: "FINAL",
    visited: new Set(visited),
    stack: [],
    currentNode: null,
    highlightEdge: null,
    traversalOrder: [...traversalOrder],
    traversalEdges,
    message: `DFS Complete! Traversal order: ${traversalOrder.join(" → ")}`,
  });

  return { steps, traversalOrder, traversalEdges };
}