import { motion } from "framer-motion";
import clsx from "clsx";
import type { Artwork } from "../api/artworks";
import type { WallCardPose } from "../wall/useArtWallPhysics";

/**
 * Position lives on a plain wrapper so Framer Motion never overwrites translate()
 * used for physics layout (scale/opacity animations use their own transform layer).
 */
export function ArtCard({
  artwork,
  pose,
  interactive = true
}: {
  artwork: Artwork;
  pose: WallCardPose;
  interactive?: boolean;
}) {
  const left = pose.x - pose.w / 2;
  const top = pose.y - pose.h / 2;

  return (
    <div
      className="absolute will-change-transform"
      style={{
        left,
        top,
        width: pose.w,
        height: pose.h,
        transform: `rotate(${pose.angle}rad)`,
        transformOrigin: "center center"
      }}
    >
      <motion.div
        className={clsx(
          "h-full w-full overflow-hidden rounded-3xl border border-fuchsia-400/25 bg-black/25 backdrop-blur-xl ss-glow",
          "shadow-[0_0_0_1px_rgba(255,255,255,0.06)_inset,0_0_60px_rgba(176,38,255,0.18)]",
          interactive && "hover:border-fuchsia-300/45"
        )}
        initial={{ opacity: 0, scale: 0.72, filter: "blur(10px)" }}
        animate={{ opacity: 1, scale: 1, filter: "blur(0px)" }}
        transition={{ duration: 0.55, ease: "easeOut" }}
        whileHover={interactive ? { scale: 1.03 } : undefined}
      >
        <div className="absolute inset-0 rounded-3xl opacity-35 blur-2xl [background:radial-gradient(circle_at_20%_30%,rgba(176,38,255,0.55),transparent_60%),radial-gradient(circle_at_80%_70%,rgba(38,246,255,0.18),transparent_55%)]" />
        <div className="relative flex h-full flex-col overflow-hidden rounded-3xl">
          <div className="flex items-center justify-between px-4 py-3">
            <div className="text-xs font-semibold tracking-wide text-white/80">{artwork.username}</div>
            <div className="text-[10px] font-semibold text-white/45">
              {new Date(artwork.createdAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
            </div>
          </div>
          <div className="mx-4 mb-4 flex-1 overflow-hidden rounded-2xl border border-white/10 bg-black/40">
            <img
              src={artwork.imageDataUrl}
              alt={`Artwork by ${artwork.username}`}
              className="h-full w-full object-contain"
              draggable={false}
              loading="lazy"
            />
          </div>
        </div>
      </motion.div>
    </div>
  );
}
