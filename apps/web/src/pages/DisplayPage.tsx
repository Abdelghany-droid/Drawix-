import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { fetchArtworks } from "../api/artworks";
import { BackgroundFX } from "../components/BackgroundFX";
import { ArtCard } from "../components/ArtCard";
import { PublicDrawQr } from "../components/PublicDrawQr";
import { getSocket } from "../realtime/socket";
import { useArtworksStore } from "../store/artworksStore";
import { useArtWallPhysics } from "../wall/useArtWallPhysics";

function clamp(n: number, a: number, b: number) {
  return Math.max(a, Math.min(b, n));
}

export function DisplayPage() {
  const { artworks, setArtworks, upsertArtwork } = useArtworksStore();
  const [uiHidden, setUiHidden] = useState(false);
  const [connected, setConnected] = useState(false);

  const wallRef = useRef<HTMLDivElement | null>(null);
  const [wallSize, setWallSize] = useState({ w: 1200, h: 700 });

  useEffect(() => {
    const el = wallRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => {
      const rect = el.getBoundingClientRect();
      setWallSize({ w: Math.max(360, Math.floor(rect.width)), h: Math.max(420, Math.floor(rect.height)) });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const cardWidth = useMemo(() => clamp(Math.floor(wallSize.w / 5.2), 220, 340), [wallSize.w]);
  const cardHeight = useMemo(() => Math.floor(cardWidth * 0.78), [cardWidth]);

  const poses = useArtWallPhysics(artworks, {
    width: wallSize.w,
    height: wallSize.h,
    cardWidth,
    cardHeight
  });

  useEffect(() => {
    let alive = true;
    void (async () => {
      try {
        const docs = await fetchArtworks(220);
        if (!alive) return;
        setArtworks(docs);
      } catch {
        // ignore; will still receive socket events if server is up
      }
    })();
    return () => {
      alive = false;
    };
  }, [setArtworks]);

  useEffect(() => {
    const s = getSocket();
    const onConnect = () => setConnected(true);
    const onDisconnect = () => setConnected(false);
    s.on("connect", onConnect);
    s.on("disconnect", onDisconnect);
    s.on("artwork:created", (a) => upsertArtwork(a));
    return () => {
      s.off("connect", onConnect);
      s.off("disconnect", onDisconnect);
      s.off("artwork:created");
    };
  }, [upsertArtwork]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === "e") setUiHidden((v) => !v);
      if (e.key.toLowerCase() === "f") void toggleFullscreen();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  async function toggleFullscreen() {
    const el = document.documentElement;
    if (!document.fullscreenElement) {
      await el.requestFullscreen();
    } else {
      await document.exitFullscreen();
    }
  }

  return (
    <div className="ss-noise relative h-full w-full overflow-hidden">
      <BackgroundFX />

      <div ref={wallRef} className="relative h-full w-full">
        <AnimatePresence>
          {!uiHidden && (
            <motion.div
              initial={{ opacity: 0, y: -10, filter: "blur(10px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: -10, filter: "blur(10px)" }}
              transition={{ duration: 0.35, ease: "easeOut" }}
              className="pointer-events-auto absolute left-0 right-0 top-5 z-40 flex flex-wrap items-start justify-between gap-4 px-5"
            >
              <div className="flex max-w-[min(100%,calc(100vw-200px))] flex-wrap items-center gap-3">
                <Link
                  to="/"
                  className="rounded-2xl border border-white/10 bg-black/35 px-4 py-3 text-xs font-semibold tracking-[0.22em] text-white/75 backdrop-blur-xl hover:bg-black/45"
                >
                  SHUTTER STUDIO
                </Link>
                <div className="rounded-2xl border border-fuchsia-400/20 bg-black/25 px-4 py-3 text-xs font-semibold text-white/70 backdrop-blur-xl ss-glow">
                  {artworks.length} artworks • {connected ? "LIVE" : "offline"}
                </div>
                <button
                  type="button"
                  onClick={() => void toggleFullscreen()}
                  className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-xs font-semibold text-white/70 backdrop-blur-xl hover:bg-black/35"
                >
                  Fullscreen (F)
                </button>
                <button
                  type="button"
                  onClick={() => setUiHidden(true)}
                  className="rounded-2xl border border-white/10 bg-black/25 px-4 py-3 text-xs font-semibold text-white/70 backdrop-blur-xl hover:bg-black/35"
                >
                  Event Mode (E)
                </button>
              </div>
              <div className="rounded-3xl border border-fuchsia-400/25 bg-black/40 px-3 py-3 backdrop-blur-xl ss-glow">
                <PublicDrawQr size={100} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="pointer-events-none absolute inset-0">
          {/* cinematic spotlight */}
          <div className="absolute -inset-24 opacity-60 blur-3xl [background:radial-gradient(circle_at_50%_20%,rgba(176,38,255,0.20),transparent_60%),radial-gradient(circle_at_65%_70%,rgba(38,246,255,0.10),transparent_60%)]" />
        </div>

        <div className="absolute inset-0">
          {artworks.map((a) => {
            const p = poses[a.id];
            if (!p) return null;
            return <ArtCard key={a.id} artwork={a} pose={p} interactive={!uiHidden} />;
          })}
        </div>

        <AnimatePresence>
          {uiHidden && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="pointer-events-none absolute bottom-5 left-1/2 z-40 -translate-x-1/2 rounded-2xl border border-white/10 bg-black/25 px-4 py-2 text-[11px] font-semibold text-white/60 backdrop-blur-xl"
            >
              Event Mode • press <span className="text-white/80">E</span> to show controls • <span className="text-white/80">F</span> fullscreen
            </motion.div>
          )}
        </AnimatePresence>

        {uiHidden ? (
          <div className="pointer-events-auto absolute bottom-24 right-5 z-40 rounded-2xl border border-fuchsia-400/20 bg-black/50 p-2 backdrop-blur-xl ss-glow">
            <PublicDrawQr size={88} />
          </div>
        ) : null}
      </div>
    </div>
  );
}

