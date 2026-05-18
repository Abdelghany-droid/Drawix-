import { useEffect, useMemo, useRef, useState } from "react";
import { Stage, Layer, Line, Rect } from "react-konva";
import type Konva from "konva";

export type Tool = "brush" | "eraser";

type DrawLine = {
  tool: Tool;
  color: string;
  strokeWidth: number;
  points: number[];
};

type Props = {
  tool: Tool;
  color: string;
  strokeWidth: number;
  onReady?: (api: DrawingCanvasApi) => void;
  /** Fires when strokes change so parents can enable Push, etc. */
  onContentChange?: (hasInk: boolean) => void;
};

export type DrawingCanvasApi = {
  undo: () => void;
  redo: () => void;
  clear: () => void;
  toDataUrl: () => string;
  hasContent: () => boolean;
};

export function DrawingCanvas({ tool, color, strokeWidth, onReady, onContentChange }: Props) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<Konva.Stage | null>(null);

  const [size, setSize] = useState({ w: 800, h: 520 });
  const [lines, setLines] = useState<DrawLine[]>([]);
  const [, setRedoStack] = useState<DrawLine[]>([]);

  const api = useMemo<DrawingCanvasApi>(
    () => ({
      undo: () => {
        setLines((prev) => {
          if (!prev.length) return prev;
          const next = prev.slice(0, -1);
          const removed = prev[prev.length - 1];
          setRedoStack((r) => [removed, ...r]);
          return next;
        });
      },
      redo: () => {
        setRedoStack((r) => {
          if (!r.length) return r;
          const [first, ...rest] = r;
          setLines((prev) => [...prev, first]);
          return rest;
        });
      },
      clear: () => {
        setLines([]);
        setRedoStack([]);
      },
      toDataUrl: () => {
        const s = stageRef.current;
        if (!s) return "";
        return s.toDataURL({ pixelRatio: 2 });
      },
      hasContent: () => lines.length > 0
    }),
    [lines.length]
  );

  useEffect(() => {
    onReady?.(api);
  }, [api, onReady]);

  useEffect(() => {
    onContentChange?.(lines.length > 0);
  }, [lines.length, onContentChange]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const rect = el.getBoundingClientRect();
      setSize({
        w: Math.max(320, Math.floor(rect.width)),
        h: Math.max(360, Math.floor(rect.height))
      });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const isDrawing = useRef(false);

  const handleDown = () => {
    const stage = stageRef.current;
    if (!stage) return;
    isDrawing.current = true;
    const pos = stage.getPointerPosition();
    if (!pos) return;
    const next: DrawLine = {
      tool,
      color,
      strokeWidth,
      points: [pos.x, pos.y]
    };
    setRedoStack([]);
    setLines((prev) => [...prev, next]);
  };

  const handleMove = () => {
    if (!isDrawing.current) return;
    const stage = stageRef.current;
    if (!stage) return;
    const point = stage.getPointerPosition();
    if (!point) return;

    setLines((prev) => {
      if (!prev.length) return prev;
      const last = prev[prev.length - 1];
      const updated: DrawLine = { ...last, points: last.points.concat([point.x, point.y]) };
      const next = prev.slice(0, -1).concat(updated);
      return next;
    });
  };

  const handleUp = () => {
    isDrawing.current = false;
  };

  return (
    <div ref={containerRef} className="relative h-full w-full overflow-hidden rounded-3xl">
      <div className="absolute inset-0 rounded-3xl border border-fuchsia-400/25 bg-black/20 backdrop-blur-xl ss-glow" />
      <Stage
        ref={(n) => {
          stageRef.current = n;
        }}
        className="relative"
        width={size.w}
        height={size.h}
        onMouseDown={handleDown}
        onMousemove={handleMove}
        onMouseup={handleUp}
        onTouchStart={handleDown}
        onTouchMove={handleMove}
        onTouchEnd={handleUp}
      >
        <Layer>
          <Rect x={0} y={0} width={size.w} height={size.h} fill="rgba(0,0,0,0)" />
          {lines.map((l, idx) => (
            <Line
              key={idx}
              points={l.points}
              stroke={l.tool === "eraser" ? "rgba(0,0,0,1)" : l.color}
              strokeWidth={l.strokeWidth}
              tension={0.5}
              lineCap="round"
              lineJoin="round"
              globalCompositeOperation={l.tool === "eraser" ? "destination-out" : "source-over"}
            />
          ))}
        </Layer>
      </Stage>
      <div className="pointer-events-none absolute inset-0 rounded-3xl ring-1 ring-white/5" />
    </div>
  );
}

