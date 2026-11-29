"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import { memo } from "react";
import type { StateFlowNode } from "@/types/workflow";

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

const StateNode = memo(function StateNode({ data, selected }: NodeProps<StateFlowNode>) {
  const style = stateStyles[data.type];

  return (
    <div
      data-state-type={data.type}
      className={`state-node flex min-h-14 w-[220px] items-center justify-center rounded-lg border-2 px-4 py-3 text-center shadow-[0_4px_12px_rgba(20,35,60,0.1)] transition-all ${selected ? "ring-[3px] ring-blue-500 ring-offset-2" : ""}`}
    >
      <Handle type="target" position={Position.Top} className={`!h-3 !w-3 !border-2 !border-white ${style.handle}`} />
      <p className="truncate text-[14px] font-semibold leading-5 text-current">{data.label || "Untitled state"}</p>
      <Handle type="source" position={Position.Bottom} className={`!h-3 !w-3 !border-2 !border-white ${style.handle}`} />
    </div>
  );
});

export default StateNode;
