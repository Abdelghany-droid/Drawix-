import { motion } from "framer-motion";
import clsx from "clsx";
import { playSound } from "../utils/sound";

type Props = {
  children: React.ReactNode;
  onClick?: () => void;
  type?: "button" | "submit";
  className?: string;
  disabled?: boolean;
};

export function NeonButton({ children, onClick, className, type = "button", disabled }: Props) {
  return (
    <motion.button
      type={type}
      disabled={disabled}
      onHoverStart={() => void playSound("hover")}
      onClick={onClick}
      whileHover={!disabled ? { scale: 1.02 } : undefined}
      whileTap={!disabled ? { scale: 0.985 } : undefined}
      transition={{ type: "spring", stiffness: 420, damping: 28 }}
      className={clsx(
        "ss-glow relative inline-flex items-center justify-center gap-2 rounded-2xl px-6 py-4 text-base font-semibold",
        "bg-white/5 backdrop-blur-xl",
        "border border-fuchsia-400/40",
        "text-white",
        "shadow-[0_0_0_1px_rgba(255,255,255,0.06)_inset,0_0_40px_rgba(176,38,255,0.18)]",
        "focus:outline-none focus-visible:ring-2 focus-visible:ring-fuchsia-400/60 focus-visible:ring-offset-2 focus-visible:ring-offset-black/40",
        disabled && "opacity-60 cursor-not-allowed",
        className
      )}
    >
      <span className="absolute inset-0 rounded-2xl opacity-40 blur-2xl bg-[radial-gradient(circle_at_30%_20%,rgba(176,38,255,0.55),transparent_60%),radial-gradient(circle_at_80%_70%,rgba(38,246,255,0.24),transparent_55%)]" />
      <span className="relative">{children}</span>
    </motion.button>
  );
}

