"use client";

import {
  Background,
  Controls,
  ReactFlow,
  ReactFlowProvider,
  useReactFlow,
  type Connection,
  type EdgeChangeset,
  type NodeChangeset,
  type XYPosition,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import { AlignHorizontalDistributeCenter, MousePointer2 } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  CanvasInteractionContext,
  type PendingConnectionSource,
} from "@/components/CanvasInteractionContext";
import StateNode from "@/components/StateNode";
import TransitionEdge from "@/components/TransitionEdge";
import type { StateFlowNode, TransitionFlowEdge } from "@/types/workflow";

const nodeTypes = { state: StateNode };
const edgeTypes = { transition: TransitionEdge };

interface WorkflowCanvasProps {
  workflowId: string;
  theme: "light" | "dark";
  nodes: StateFlowNode[];
  edges: TransitionFlowEdge[];
  onNodesChange: (changes: NodeChangeset<StateFlowNode>) => void;
  onEdgesChange: (changes: EdgeChangeset<TransitionFlowEdge>) => void;
  onConnect: (connection: Connection) => void;
  isValidConnection: (connection: Connection | TransitionFlowEdge) => boolean;
  onNodeClick: (node: StateFlowNode) => void;
  onEdgeClick: (edge: TransitionFlowEdge) => void;
  onSelectionChange: (selection: { nodes: StateFlowNode[]; edges: TransitionFlowEdge[] }) => void;
  selectedNodeId: string | null;
  onPaneClick: () => void;
  onNodeDragStart: () => void;
  onNodeDragStop: () => void;
  onAutoLayout: () => void;
  onAddState: (position: XYPosition) => void;
  onRegisterAddState: (addState: () => void) => void;
  onDeleteEdge: (edgeId: string) => void;
  onInsertNodeOnEdge: (edgeId: string) => void;
}

function CanvasInner(props: WorkflowCanvasProps) {
  const { fitView, screenToFlowPosition } = useReactFlow();
  const {
    onNodeClick,
    onEdgeClick,
    onAutoLayout,
    onConnect,
    onRegisterAddState,
    onAddState,
    onPaneClick,
    onDeleteEdge,
    onInsertNodeOnEdge,
  } = props;
  const [pendingSource, setPendingSource] = useState<PendingConnectionSource | null>(null);
  const [hoveredEdgeId, setHoveredEdgeId] = useState<string | null>(null);
  const renderedEdges = useMemo(
    () => props.edges.map((edge) => edge.id === hoveredEdgeId ? { ...edge, zIndex: 1000 } : edge),
    [hoveredEdgeId, props.edges],
  );
  const canvasRef = useRef<HTMLDivElement>(null);
  const clearHoveredEdgeTimer = useRef<number | null>(null);

  const cancelHoveredEdgeClear = useCallback(() => {
    if (clearHoveredEdgeTimer.current !== null) {
      window.clearTimeout(clearHoveredEdgeTimer.current);
      clearHoveredEdgeTimer.current = null;
    }
  }, []);

  const onHandleClick = useCallback(
    (nodeId: string, type: "source" | "target", handleId: string) => {
      if (!pendingSource) {
        if (type === "source") setPendingSource({ nodeId, handleId });
        return;
      }

      if (type === "source") {
        setPendingSource(
          pendingSource.nodeId === nodeId && pendingSource.handleId === handleId
            ? null
            : { nodeId, handleId },
        );
        return;
      }

      if (pendingSource.nodeId !== nodeId) {
        onConnect({
          source: pendingSource.nodeId,
          sourceHandle: pendingSource.handleId,
          target: nodeId,
          targetHandle: handleId,
        });
        setPendingSource(null);
      }
    },
    [onConnect, pendingSource],
  );
  const onEdgeMouseEnter = useCallback(
    (_: React.MouseEvent, edge: TransitionFlowEdge) => {
      cancelHoveredEdgeClear();
      setHoveredEdgeId(edge.id);
    },
    [cancelHoveredEdgeClear],
  );
  const onEdgeMouseLeave = useCallback(() => {
    cancelHoveredEdgeClear();
    clearHoveredEdgeTimer.current = window.setTimeout(() => setHoveredEdgeId(null), 180);
  }, [cancelHoveredEdgeClear]);
  const onEdgeActionsMouseEnter = useCallback((edgeId: string) => {
    cancelHoveredEdgeClear();
    setHoveredEdgeId(edgeId);
  }, [cancelHoveredEdgeClear]);
  const onEdgeActionsMouseLeave = useCallback(() => {
    cancelHoveredEdgeClear();
    clearHoveredEdgeTimer.current = window.setTimeout(() => setHoveredEdgeId(null), 120);
  }, [cancelHoveredEdgeClear]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setPendingSource(null);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  useEffect(() => {
    onRegisterAddState(() => {
      const bounds = canvasRef.current?.getBoundingClientRect();
      if (!bounds) return;
      const center = screenToFlowPosition({
        x: bounds.left + bounds.width / 2,
        y: bounds.top + bounds.height / 2,
      });
      onAddState({ x: center.x - 110, y: center.y - 28 });
    });
  }, [onAddState, onRegisterAddState, screenToFlowPosition]);

  useEffect(
    () => () => {
      cancelHoveredEdgeClear();
      onRegisterAddState(() => {});
    },
    [cancelHoveredEdgeClear, onRegisterAddState],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void fitView({ padding: { top: 76, right: 24, bottom: 34, left: 24 } });
    }, 300);
    return () => window.clearTimeout(timer);
  }, [fitView, props.workflowId]);

  const handleNodeClick = useCallback(
    (_: React.MouseEvent, node: StateFlowNode) => onNodeClick(node),
    [onNodeClick],
  );
  const handleEdgeClick = useCallback(
    (_: React.MouseEvent, edge: TransitionFlowEdge) => onEdgeClick(edge),
    [onEdgeClick],
  );
  const handleAutoLayout = useCallback(() => {
    onAutoLayout();
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => {
        void fitView({ duration: 350, padding: 0.2 });
      });
    });
  }, [fitView, onAutoLayout]);
  const handlePaneClick = useCallback(() => {
    setPendingSource(null);
    onPaneClick();
  }, [onPaneClick]);

  return (
    <CanvasInteractionContext.Provider
      value={{
        pendingSource,
        selectedNodeId: props.selectedNodeId,
        hoveredEdgeId,
        onHandleClick,
        onDeleteEdge,
        onInsertNodeOnEdge,
        onEdgeActionsMouseEnter,
        onEdgeActionsMouseLeave,
      }}
    >
    <div ref={canvasRef} className="workflow-canvas relative h-full min-h-[480px] w-full">
      <div className="absolute left-5 top-5 z-10 flex items-center gap-3 rounded-lg border border-slate-200/80 bg-white/90 px-3 py-2 shadow-sm backdrop-blur">
        <div className="flex h-7 w-7 items-center justify-center rounded-md bg-blue-50 text-blue-600">
          <MousePointer2 size={14} />
        </div>
        <div>
          <p className="text-[11px] font-semibold text-slate-700">Workflow canvas</p>
          <p className="text-[10px] text-slate-400">
            {pendingSource ? "Choose a target handle · Esc to cancel" : "Drag or click handles to connect"}
          </p>
        </div>
      </div>
      <div className="absolute right-5 top-5 z-10">
        <button
          type="button"
          onClick={handleAutoLayout}
          className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-3 py-2 text-[11px] font-medium text-slate-600 shadow-sm transition hover:border-blue-200 hover:text-blue-700"
        >
          <AlignHorizontalDistributeCenter size={14} />
          Auto layout
        </button>
      </div>
      <ReactFlow<StateFlowNode, TransitionFlowEdge>
          nodes={props.nodes}
          edges={renderedEdges}
          nodeTypes={nodeTypes}
          edgeTypes={edgeTypes}
          onNodesChange={props.onNodesChange}
          onEdgesChange={props.onEdgesChange}
          onConnect={props.onConnect}
          isValidConnection={props.isValidConnection}
          onNodeClick={handleNodeClick}
          onEdgeClick={handleEdgeClick}
          onSelectionChange={props.onSelectionChange}
          onPaneClick={handlePaneClick}
          onEdgeMouseEnter={onEdgeMouseEnter}
          onEdgeMouseLeave={onEdgeMouseLeave}
          onNodeDragStart={props.onNodeDragStart}
          onNodeDragStop={props.onNodeDragStop}
          forceColorMode={props.theme}
          onlyRenderVisibleElements
          fitView
          fitViewOptions={{ padding: 0.2 }}
          deleteKeyCode={["Backspace", "Delete"]}
          defaultEdgeOptions={{ type: "transition", animated: false }}
          connectionLineStyle={{ stroke: "#7c9df5", strokeWidth: 2 }}
          className="bg-[#f7f8fb]"
        >
          <Background color="#dce2eb" gap={20} size={1} />
          <Controls position="bottom-left" showInteractive={false} />
      </ReactFlow>
    </div>
    </CanvasInteractionContext.Provider>
  );
}

export default function WorkflowCanvas(props: WorkflowCanvasProps) {
  return (
    <ReactFlowProvider>
      <CanvasInner {...props} />
    </ReactFlowProvider>
  );
}
