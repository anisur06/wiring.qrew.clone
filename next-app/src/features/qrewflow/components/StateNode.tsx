"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import { memo } from "react";
import { useCanvasInteraction } from "@/features/qrewflow/components/CanvasInteractionContext";
import type { StateFlowNode } from "@/features/qrewflow/types/workflow";

const stateStyles = {
  initial: {
    handle: "!bg-emerald-500",
  },
  intermediate: {
    handle: "!bg-blue-500",
  },
  final: {
    handle: "!bg-violet-500",
  },
};

const StateNode = memo(function StateNode({ id, data, selected }: NodeProps<StateFlowNode>) {
  const style = stateStyles[data.type];
  const { pendingSource, selectedNodeId, onHandleClick } = useCanvasInteraction();
  const isPendingSource = pendingSource?.nodeId === id && pendingSource.handleId === "source";
  const isSelected = selected || selectedNodeId === id;

  return (
    <div
      data-state-type={data.type}
      className={`state-node flex min-h-14 w-[220px] items-center justify-center rounded-lg border-2 px-4 py-3 text-center shadow-[0_4px_12px_rgba(20,35,60,0.1)] transition-all ${isSelected ? "outline outline-2 outline-blue-500 outline-offset-2 ring-[4px] ring-blue-500 ring-offset-2 shadow-[0_0_26px_rgba(59,130,246,0.45)]" : ""}`}
    >
      <Handle
        id="target"
        type="target"
        position={Position.Top}
        className={`nodrag !h-3 !w-3 !border-2 !border-white ${style.handle}`}
        onClick={(event) => {
          event.stopPropagation();
          onHandleClick(id, "target", "target");
        }}
        aria-label={`Connect to ${data.label}`}
      />
      <p className="truncate text-[14px] font-semibold leading-5 text-current">{data.label || "Untitled state"}</p>
      <Handle
        id="source"
        type="source"
        position={Position.Bottom}
        className={`nodrag !h-3 !w-3 !border-2 !border-white ${style.handle} ${isPendingSource ? "!h-4 !w-4 !ring-4 !ring-blue-300 !ring-offset-2 !ring-offset-white" : ""}`}
        onClick={(event) => {
          event.stopPropagation();
          onHandleClick(id, "source", "source");
        }}
        aria-label={`Connect from ${data.label}`}
      />
    </div>
  );
});

export default StateNode;
