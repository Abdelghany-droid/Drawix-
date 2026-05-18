import { motion } from "framer-motion";

export function AnimatedLogo() {
  return (
    <div className="relative select-none">
      <motion.div
        className="absolute -inset-8 rounded-[40px] blur-3xl opacity-70"
        animate={{
          opacity: [0.45, 0.8, 0.55],
          scale: [0.98, 1.03, 1.0]
        }}
        transition={{ duration: 6.8, repeat: Infinity, ease: "easeInOut" }}
        style={{
          background:
            "radial-gradient(circle at 20% 30%, rgba(176,38,255,0.55), transparent 60%), radial-gradient(circle at 80% 70%, rgba(38,246,255,0.18), transparent 55%)"
        }}
      />

      <motion.div
        className="relative"
        animate={{ y: [0, -10, 0], rotateZ: [0, -0.6, 0.4, 0] }}
        transition={{ duration: 5.6, repeat: Infinity, ease: "easeInOut" }}
      >
        <div className="inline-flex items-center gap-3 rounded-3xl border border-fuchsia-400/30 bg-black/25 px-6 py-4 backdrop-blur-xl ss-glow">
          <motion.div
            className="h-10 w-10 rounded-2xl"
            animate={{ rotate: 360 }}
            transition={{ duration: 9.5, repeat: Infinity, ease: "linear" }}
            style={{
              background:
                "conic-gradient(from 90deg, rgba(176,38,255,0.95), rgba(38,246,255,0.55), rgba(109,40,255,0.9), rgba(176,38,255,0.95))"
            }}
          />
          <div className="text-left leading-tight">
            <motion.div
              className="text-3xl font-extrabold tracking-tight"
              style={{
                textShadow:
                  "0 0 22px rgba(176,38,255,0.55), 0 0 55px rgba(38,246,255,0.08)"
              }}
              initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
              animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              transition={{ duration: 0.9, ease: "easeOut" }}
            >
              Shutter Studio
            </motion.div>
            <motion.div
              className="text-sm font-medium text-white/70"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.25, duration: 0.9 }}
            >
              Collaborative Art Wall
            </motion.div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

