"use client";

import {
  BaseEdge,
  EdgeLabelRenderer,
  getBezierPath,
  MarkerType,
  useEdges,
  useReactFlow,
  type EdgeProps,
} from "@xyflow/react";
import { LockKeyhole, Plus, Trash2 } from "lucide-react";
import { memo, useMemo } from "react";
import { useCanvasInteraction } from "@/features/qrewflow/components/CanvasInteractionContext";
import type { TransitionFlowEdge } from "@/features/qrewflow/types/workflow";

const TransitionEdge = memo(function TransitionEdge(props: EdgeProps<TransitionFlowEdge>) {
  const {
    id,
    sourceX,
    sourceY,
    targetX,
    targetY,
    sourcePosition,
    targetPosition,
    selected,
    data,
  } = props;
  const edges = useEdges<TransitionFlowEdge>();
  const {
    hoveredEdgeId,
    onDeleteEdge,
    onInsertNodeOnEdge,
    onEdgeActionsMouseEnter,
    onEdgeActionsMouseLeave,
  } = useCanvasInteraction();
  const showActions = selected || hoveredEdgeId === id;
  const [path, labelX, labelY] = useMemo(() => {
    const [basePath, baseLabelX, baseLabelY] = getBezierPath({
      sourceX,
      sourceY,
      sourcePosition,
      targetX,
      targetY,
      targetPosition,
    });

    const centeredOffset = (group: TransitionFlowEdge[], edgeId: string, spacing: number) => {
      if (group.length < 2) return 0;
      const index = group.findIndex((edge) => edge.id === edgeId);
      return (index - (group.length - 1) / 2) * spacing;
    };
    const outgoing = edges
      .filter((edge) => edge.source === props.source)
      .sort((a, b) => a.id.localeCompare(b.id));
    const incoming = edges
      .filter((edge) => edge.target === props.target)
      .sort((a, b) => a.id.localeCompare(b.id));
    const parallel = edges
      .filter((edge) => edge.source === props.source && edge.target === props.target)
      .sort((a, b) => a.id.localeCompare(b.id));
    const curveOffset =
      (centeredOffset(outgoing, id, 24) + centeredOffset(incoming, id, 24)) / 2 +
      centeredOffset(parallel, id, 72);

    if (curveOffset === 0) return [basePath, baseLabelX, baseLabelY] as const;

    const coordinates = basePath.match(/[-+]?(?:\d+\.?\d*|\.\d+)(?:e[-+]?\d+)?/gi)?.map(Number);
    if (!coordinates || coordinates.length !== 8) {
      throw new Error(`Could not calculate the Bezier route for transition "${id}".`);
    }

    const control1X = coordinates[2] + curveOffset;
    const control2X = coordinates[4] + curveOffset;
    const offsetPath =
      `M${coordinates[0]},${coordinates[1]} C${control1X},${coordinates[3]} ` +
      `${control2X},${coordinates[5]} ${coordinates[6]},${coordinates[7]}`;
    const offsetLabelX = baseLabelX + curveOffset * 0.75;
    return [offsetPath, offsetLabelX, baseLabelY] as const;
  }, [
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
    edges,
    id,
    props.source,
    props.target,
  ]);
  const { setEdges } = useReactFlow();

  return (
    <>
      <BaseEdge
        id={id}
        path={path}
        markerEnd={MarkerType.ArrowClosed}
        style={{ stroke: selected ? "#4f7ff0" : "#334155", strokeWidth: selected ? 2.5 : 2 }}
      />
      <EdgeLabelRenderer>
        <div
          className={`nodrag nopan pointer-events-auto absolute z-[1000] flex items-center gap-1 rounded-md border border-slate-200 bg-white p-1 shadow-lg transition-opacity ${showActions ? "opacity-100" : "pointer-events-none opacity-0"}`}
          style={{ transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`, zIndex: 1000 }}
          onMouseEnter={() => onEdgeActionsMouseEnter(id)}
          onMouseLeave={onEdgeActionsMouseLeave}
        >
          <button
            type="button"
            className="flex items-center gap-1 rounded px-1.5 py-1 text-[9px] font-medium text-rose-600 hover:bg-rose-50"
            onClick={(event) => {
              event.stopPropagation();
              onDeleteEdge(id);
            }}
            aria-label="Delete this connected line"
            title="Delete this connected line"
          >
            <Trash2 size={11} />
            Delete line
          </button>
          <button
            type="button"
            className="flex items-center gap-1 rounded px-1.5 py-1 text-[9px] font-medium text-blue-700 hover:bg-blue-50"
            onClick={(event) => {
              event.stopPropagation();
              onInsertNodeOnEdge(id);
            }}
            aria-label="Add a new node in between"
            title="Add a new node in between"
          >
            <Plus size={11} />
            Add state
          </button>
        </div>
        <button
          type="button"
          className={`nodrag nopan pointer-events-auto absolute z-10 flex items-center gap-1.5 whitespace-nowrap rounded-md border px-2 py-1 text-[10px] font-medium shadow-sm transition-opacity ${showActions ? "pointer-events-none opacity-0" : selected ? "border-blue-200 bg-blue-50 text-blue-700" : "border-slate-200 bg-white text-slate-600 hover:border-blue-200 hover:text-blue-700"}`}
          style={{ transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)` }}
          onClick={(event) => {
            event.stopPropagation();
            setEdges((current) => current.map((edge) => ({ ...edge, selected: edge.id === id })));
          }}
          aria-label={`Select transition ${data?.label ?? "Continue"}`}
        >
          <span>{data?.label ?? "Continue"}</span>
          <LockKeyhole size={10} className="text-slate-400" />
        </button>
      </EdgeLabelRenderer>
    </>
  );
});

export default TransitionEdge;
