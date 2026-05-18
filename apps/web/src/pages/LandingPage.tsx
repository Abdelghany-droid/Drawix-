import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { QRCodeCanvas } from "qrcode.react";
import { motion } from "framer-motion";
import { AnimatedLogo } from "../components/AnimatedLogo";
import { BackgroundFX } from "../components/BackgroundFX";
import { NeonButton } from "../components/NeonButton";
import { env } from "../utils/env";
import {
  getPublicAppOrigin,
  LS_EVENT_PUBLIC_BASE,
  normalizeWebOrigin,
  setPublicAppOriginOverride
} from "../utils/publicUrl";

export function LandingPage() {
  const nav = useNavigate();
  const [publicBaseDraft, setPublicBaseDraft] = useState("");

  useEffect(() => {
    try {
      setPublicBaseDraft(localStorage.getItem(LS_EVENT_PUBLIC_BASE) ?? "");
    } catch {
      setPublicBaseDraft("");
    }
  }, []);

  const drawUrl = useMemo(() => {
    const fromDraft = normalizeWebOrigin(publicBaseDraft);
    const base = fromDraft || getPublicAppOrigin();
    return `${base}/draw`;
  }, [publicBaseDraft]);

  const isLocalPreview =
    typeof window !== "undefined" &&
    (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");

  function applyPublicBase() {
    setPublicAppOriginOverride(publicBaseDraft);
    setPublicBaseDraft((prev) => {
      try {
        return localStorage.getItem(LS_EVENT_PUBLIC_BASE) ?? prev;
      } catch {
        return prev;
      }
    });
  }

  function clearPublicBase() {
    setPublicAppOriginOverride("");
    setPublicBaseDraft("");
  }

  return (
    <div className="ss-noise relative min-h-full overflow-hidden">
      <BackgroundFX />

      <div className="relative mx-auto flex min-h-full max-w-6xl flex-col px-5 py-10">
        <div className="flex items-center justify-between">
          <div className="text-xs font-semibold tracking-[0.26em] text-white/60">
            LIVE EVENT ART EXPERIENCE
          </div>
          <Link
            to="/display"
            className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs font-semibold text-white/70 backdrop-blur-xl hover:bg-white/10"
          >
            Open Display Wall
          </Link>
        </div>

        <div className="flex flex-1 flex-col items-center justify-center gap-10 py-10">
          <AnimatedLogo />

          <motion.div
            className="max-w-2xl text-center text-base text-white/70"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut", delay: 0.15 }}
          >
            Draw on your phone or tablet, then <span className="text-white">push</span> your artwork into a
            cinematic neon wall where everyone’s art floats together in real-time.
          </motion.div>

          <div className="flex w-full flex-col items-center gap-6">
            <NeonButton onClick={() => nav("/draw")} className="min-w-[240px] text-lg">
              Start
              <span className="ml-1 text-white/70">→</span>
            </NeonButton>

            <div className="grid w-full max-w-3xl grid-cols-1 gap-4 md:grid-cols-2">
              <div className="ss-glow rounded-3xl border border-fuchsia-400/25 bg-black/25 p-5 backdrop-blur-xl">
                <div className="text-sm font-semibold text-white/80">Scan to draw (global QR)</div>
                <div className="mt-1 text-xs text-white/55">
                  Set your <span className="text-white/80">public HTTPS URL</span> so the QR never points at
                  localhost. Uses saved URL, then <code className="text-fuchsia-200/90">VITE_PUBLIC_APP_URL</code>,
                  then this browser’s origin.
                </div>

                {isLocalPreview && !normalizeWebOrigin(publicBaseDraft) && !env.publicAppUrl ? (
                  <div className="mt-3 rounded-xl border border-amber-400/30 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-100/90">
                    You’re on localhost: paste your deployed site (e.g. <span className="font-mono">https://….web.app</span>)
                    below so guests’ phones open the real app.
                  </div>
                ) : null}

                <label className="mt-4 block text-xs font-semibold text-white/60">Public site URL (no path)</label>
                <input
                  value={publicBaseDraft}
                  onChange={(e) => setPublicBaseDraft(e.target.value)}
                  placeholder="https://your-project.web.app"
                  className="mt-2 w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white/90 outline-none placeholder:text-white/35 focus:border-fuchsia-400/50"
                />
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={applyPublicBase}
                    className="rounded-xl border border-fuchsia-400/40 bg-fuchsia-500/15 px-4 py-2 text-xs font-semibold text-white/90 hover:bg-fuchsia-500/25"
                  >
                    Save for QR
                  </button>
                  <button
                    type="button"
                    onClick={clearPublicBase}
                    className="rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-xs font-semibold text-white/70 hover:bg-white/10"
                  >
                    Clear saved URL
                  </button>
                </div>

                <div className="mt-4 flex items-center gap-4">
                  <div className="rounded-2xl bg-white p-3">
                    <QRCodeCanvas value={drawUrl} size={148} includeMargin level="M" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-xs font-semibold text-white/70">QR encodes</div>
                    <div className="mt-1 break-all rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-white/70">
                      {drawUrl}
                    </div>
                  </div>
                </div>
              </div>

              <div className="ss-glow rounded-3xl border border-fuchsia-400/25 bg-black/25 p-5 backdrop-blur-xl">
                <div className="text-sm font-semibold text-white/80">Event mode tips</div>
                <ul className="mt-3 space-y-2 text-xs text-white/60">
                  <li>
                    Production: set <code className="text-fuchsia-200/90">VITE_PUBLIC_APP_URL</code> in the web build
                    so QR is correct without typing on-site.
                  </li>
                  <li>Use a big screen on `/display` (fullscreen supported).</li>
                  <li>Cards spawn on a spiral so many drawings stay visible at once.</li>
                </ul>
                <div className="mt-5">
                  <Link
                    to="/display"
                    className="inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-semibold text-white/80 hover:bg-white/10"
                  >
                    Launch Display Wall <span className="text-white/60">↗</span>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="pb-2 text-center text-xs text-white/45">
          Shutter Studio • Guest mode only • Free-tier friendly
        </div>
      </div>
    </div>
  );
}
