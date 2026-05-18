import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { ensureGuestAuth } from "../firebase";
import { BackgroundFX } from "../components/BackgroundFX";
import { NeonButton } from "../components/NeonButton";
import { DrawingCanvas, type DrawingCanvasApi, type Tool } from "../components/DrawingCanvas";
import { useLocalStorageState } from "../hooks/useLocalStorageState";
import { getOrCreateSessionId } from "../utils/id";
import { playSound } from "../utils/sound";
import { pushArtwork } from "../api/artworks";
import { DRAW_COLOR_SWATCHES } from "../constants/drawColorSwatches";

export function DrawPage() {
  const sessionId = useMemo(() => getOrCreateSessionId(), []);
  const [username, setUsername] = useLocalStorageState("ss_username", "");
  const [tool, setTool] = useState<Tool>("brush");
  const [color, setColor] = useState("#b026ff");
  const [hasInk, setHasInk] = useState(false);
  const [stroke, setStroke] = useState(10);
  const [busy, setBusy] = useState(false);
  const [toast, setToast] = useState<null | { title: string; subtitle?: string }>(null);

  const canvasApiRef = useRef<DrawingCanvasApi | null>(null);

  useEffect(() => {
    void ensureGuestAuth();
  }, []);

  const canPush = username.trim().length > 0 && !busy && hasInk;

  async function onPush() {
    if (!canPush) return;
    const api = canvasApiRef.current;
    if (!api) return;

    try {
      setBusy(true);
      const imageDataUrl = api.toDataUrl();
      await pushArtwork({
        username: username.trim(),
        sessionId,
        imageDataUrl
      });
      await playSound("push");
      setToast({ title: "Pushed to the wall", subtitle: "Your card is now live on the display." });
      api.clear();
      setHasInk(false);
      setTimeout(() => setToast(null), 2200);
    } catch {
      setToast({ title: "Push failed", subtitle: "Check server + Firebase settings." });
      setTimeout(() => setToast(null), 2600);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="ss-noise relative min-h-full overflow-hidden">
      <BackgroundFX />

      <div className="relative mx-auto flex min-h-full max-w-6xl flex-col gap-6 px-5 py-6">
        <div className="flex items-center justify-between">
          <Link to="/" className="text-xs font-semibold tracking-[0.26em] text-white/60 hover:text-white/80">
            SHUTTER STUDIO
          </Link>
          <div className="flex items-center gap-3">
            <Link
              to="/display"
              className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-white/70 backdrop-blur-xl hover:bg-white/10"
            >
              View Display Wall
            </Link>
          </div>
        </div>

        <div className="grid flex-1 grid-cols-1 gap-6 lg:grid-cols-[360px_1fr]">
          <div className="ss-glow rounded-3xl border border-fuchsia-400/20 bg-black/25 p-5 backdrop-blur-xl">
            <div className="text-sm font-semibold text-white/85">Artist identity</div>
            <div className="mt-3">
              <label className="text-xs font-semibold text-white/60">Name (required)</label>
              <input
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. Abdel, Nora, Guest 17…"
                className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/90 outline-none placeholder:text-white/35 focus:border-fuchsia-400/50"
              />
              <div className="mt-2 text-[11px] text-white/40">Guest mode only • Session: {sessionId.slice(0, 8)}…</div>
            </div>

            <div className="mt-6 text-sm font-semibold text-white/85">Tools</div>
            <div className="mt-3 grid grid-cols-2 gap-3">
              <button
                onClick={() => setTool("brush")}
                className={`rounded-2xl border px-4 py-3 text-sm font-semibold backdrop-blur-xl ${
                  tool === "brush"
                    ? "border-fuchsia-400/50 bg-fuchsia-500/10 text-white"
                    : "border-white/10 bg-white/5 text-white/70 hover:bg-white/10"
                }`}
              >
                Brush
              </button>
              <button
                onClick={() => setTool("eraser")}
                className={`rounded-2xl border px-4 py-3 text-sm font-semibold backdrop-blur-xl ${
                  tool === "eraser"
                    ? "border-cyan-300/50 bg-cyan-400/10 text-white"
                    : "border-white/10 bg-white/5 text-white/70 hover:bg-white/10"
                }`}
              >
                Eraser
              </button>
            </div>

            <div>
              <label className="text-xs font-semibold text-white/60">Colors</label>
              <div className="mt-2 flex flex-wrap gap-2">
                {DRAW_COLOR_SWATCHES.map((hex) => (
                  <button
                    key={hex}
                    type="button"
                    title={hex}
                    disabled={tool === "eraser"}
                    onClick={() => setColor(hex)}
                    className={`h-8 w-8 rounded-xl border-2 transition ${
                      color.toLowerCase() === hex.toLowerCase()
                        ? "border-white ring-2 ring-fuchsia-400/70"
                        : "border-white/20 hover:border-white/50"
                    } disabled:opacity-35`}
                    style={{ backgroundColor: hex }}
                  />
                ))}
              </div>
              <div className="mt-4 grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-semibold text-white/60">Custom (any color)</label>
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    disabled={tool === "eraser"}
                    className="mt-2 h-12 w-full cursor-pointer rounded-2xl border border-white/10 bg-white/5 p-2 disabled:opacity-40"
                  />
                </div>
                <div>
                  <label className="text-xs font-semibold text-white/60">Stroke</label>
                  <input
                    type="range"
                    min={3}
                    max={34}
                    value={stroke}
                    onChange={(e) => setStroke(Number(e.target.value))}
                    className="mt-4 w-full"
                  />
                  <div className="mt-1 text-xs text-white/45">{stroke}px</div>
                </div>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-3 gap-3">
              <button
                onClick={() => canvasApiRef.current?.undo()}
                className="rounded-2xl border border-white/10 bg-white/5 px-3 py-3 text-xs font-semibold text-white/75 hover:bg-white/10"
              >
                Undo
              </button>
              <button
                onClick={() => canvasApiRef.current?.redo()}
                className="rounded-2xl border border-white/10 bg-white/5 px-3 py-3 text-xs font-semibold text-white/75 hover:bg-white/10"
              >
                Redo
              </button>
              <button
                onClick={() => canvasApiRef.current?.clear()}
                className="rounded-2xl border border-white/10 bg-white/5 px-3 py-3 text-xs font-semibold text-white/75 hover:bg-white/10"
              >
                Clear
              </button>
            </div>

            <div className="mt-7">
              <NeonButton onClick={onPush} disabled={!canPush} className="w-full justify-center">
                {busy ? "Pushing…" : "Push to Wall"}
              </NeonButton>
              <div className="mt-2 text-[11px] text-white/45">
                Tip: rotate your device for a larger canvas.
              </div>
            </div>
          </div>

          <div className="flex min-h-[520px] flex-col gap-4">
            <div className="flex items-center justify-between">
              <div className="text-sm font-semibold text-white/80">Private session canvas</div>
              <div className="text-xs text-white/50">Touch optimized • No login</div>
            </div>
            <div className="min-h-[520px] flex-1">
              <DrawingCanvas
                tool={tool}
                color={color}
                strokeWidth={stroke}
                onContentChange={setHasInk}
                onReady={(api) => {
                  canvasApiRef.current = api;
                }}
              />
            </div>
          </div>
        </div>

        <AnimatePresence>
          {toast && (
            <motion.div
              initial={{ opacity: 0, y: 18, filter: "blur(8px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: 18, filter: "blur(10px)" }}
              transition={{ duration: 0.45, ease: "easeOut" }}
              className="pointer-events-none fixed bottom-6 left-1/2 z-50 w-[min(520px,calc(100vw-40px))] -translate-x-1/2 rounded-3xl border border-fuchsia-400/25 bg-black/35 p-4 backdrop-blur-xl ss-glow"
            >
              <div className="text-sm font-semibold text-white/90">{toast.title}</div>
              {toast.subtitle && <div className="mt-1 text-xs text-white/60">{toast.subtitle}</div>}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

