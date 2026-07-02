import { motion } from "motion/react";

interface ArcReactorProps {
  status: "idle" | "listening" | "thinking" | "speaking" | "error";
  onClick: () => void;
}

export default function ArcReactor({ status, onClick }: ArcReactorProps) {
  // Determine color theme based on J.A.R.V.I.S.'s current State
  const getColor = () => {
    switch (status) {
      case "listening":
        return {
          primary: "text-emerald-400",
          glow: "rgba(16, 185, 129, 0.6)",
          bg: "bg-emerald-950/25",
          border: "border-emerald-500/50",
        };
      case "thinking":
        return {
          primary: "text-amber-400",
          glow: "rgba(245, 158, 11, 0.6)",
          bg: "bg-amber-950/25",
          border: "border-amber-500/50",
        };
      case "speaking":
        return {
          primary: "text-cyan-400",
          glow: "rgba(6, 182, 212, 0.6)",
          bg: "bg-cyan-950/25",
          border: "border-cyan-500/50",
        };
      case "error":
        return {
          primary: "text-rose-500",
          glow: "rgba(244, 63, 94, 0.6)",
          bg: "bg-rose-950/25",
          border: "border-rose-500/50",
        };
      default: // idle or standby (Iron Man Blue)
        return {
          primary: "text-sky-400",
          glow: "rgba(56, 189, 248, 0.5)",
          bg: "bg-sky-950/20",
          border: "border-sky-500/30",
        };
    }
  };

  const colors = getColor();

  return (
    <div className="relative flex flex-col items-center justify-center p-8">
      {/* Outer Hologram Rings */}
      <div className={`absolute w-72 h-72 rounded-full border ${colors.border} flex items-center justify-center`} />
      <div className={`absolute w-64 h-64 rounded-full border border-dashed ${colors.border} opacity-50`} />

      {/* Main Interactive Button Area */}
      <motion.button
        id="arc-reactor-trigger"
        onClick={onClick}
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        className={`relative z-10 w-52 h-52 rounded-full ${colors.bg} border-2 ${colors.border} flex items-center justify-center cursor-pointer transition-all duration-300 shadow-[0_0_30px_rgba(0,0,0,0.8)]`}
        style={{
          boxShadow: `inset 0 0 20px ${colors.glow}, 0 0 35px ${colors.glow}`,
        }}
      >
        {/* Animated Radial Pattern via SVG */}
        <svg
          viewBox="0 0 100 100"
          className="w-full h-full p-4"
        >
          {/* Concentric Decorative Rings */}
          <circle cx="50" cy="50" r="46" fill="none" className="stroke-current opacity-20 text-sky-500" strokeWidth="0.5" />
          <circle cx="50" cy="50" r="42" fill="none" className="stroke-current opacity-10 text-sky-500" strokeWidth="0.5" strokeDasharray="3 3" />

          {/* Rotating Outer Segments */}
          <motion.g
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 18, ease: "linear" }}
            className="origin-center"
          >
            {Array.from({ length: 8 }).map((_, i) => {
              const angle = (i * 360) / 8;
              return (
                <rect
                  key={i}
                  x="48"
                  y="6"
                  width="4"
                  height="10"
                  fill="currentColor"
                  className={`${colors.primary} opacity-60`}
                  transform={`rotate(${angle} 50 50)`}
                  rx="1"
                />
              );
            })}
          </motion.g>

          {/* Counter-Rotating Mid Segments */}
          <motion.g
            animate={{ rotate: -360 }}
            transition={{ repeat: Infinity, duration: 10, ease: "linear" }}
            className="origin-center"
          >
            {Array.from({ length: 12 }).map((_, i) => {
              const angle = (i * 360) / 12;
              return (
                <rect
                  key={i}
                  x="49"
                  y="20"
                  width="2"
                  height="5"
                  fill="currentColor"
                  className={`${colors.primary} opacity-40`}
                  transform={`rotate(${angle + 15} 50 50)`}
                  rx="0.5"
                />
              );
            })}
          </motion.g>

          {/* Core Central Triangular Grid (The classic Mark VI/L Reactor feel) */}
          <motion.g
            animate={status === "speaking" ? { opacity: [0.6, 1, 0.6] } : status === "listening" ? { scale: [0.95, 1.1, 0.95] } : {}}
            transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
            className="origin-center"
          >
            {/* Triangular outline */}
            <polygon
              points="50,28 69,61 31,61"
              fill="none"
              stroke="currentColor"
              className={`${colors.primary}`}
              strokeWidth="1.5"
              strokeLinejoin="round"
              style={{ filter: "drop-shadow(0px 0px 4px var(--tw-shadow-color))" }}
            />
            {/* Core Center Dot */}
            <circle cx="50" cy="50" r="7" fill="currentColor" className={`${colors.primary}`} />
            
            {/* Glowing connecting spokes */}
            <line x1="50" y1="50" x2="50" y2="28" stroke="currentColor" className={`${colors.primary} opacity-70`} strokeWidth="1" />
            <line x1="50" y1="50" x2="69" y2="61" stroke="currentColor" className={`${colors.primary} opacity-70`} strokeWidth="1" />
            <line x1="50" y1="50" x2="31" y2="61" stroke="currentColor" className={`${colors.primary} opacity-70`} strokeWidth="1" />
          </motion.g>

          {/* Pulse Ripple Overlay */}
          {status === "listening" && (
            <motion.circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke="currentColor"
              className="text-emerald-400"
              strokeWidth="1.5"
              initial={{ scale: 0.9, opacity: 0.8 }}
              animate={{ scale: 1.25, opacity: 0 }}
              transition={{ repeat: Infinity, duration: 2, ease: "easeOut" }}
            />
          )}

          {status === "speaking" && (
            <motion.circle
              cx="50"
              cy="50"
              r="35"
              fill="none"
              stroke="currentColor"
              className="text-cyan-400"
              strokeWidth="2"
              initial={{ scale: 0.8, opacity: 0.9 }}
              animate={{ scale: 1.15, opacity: 0 }}
              transition={{ repeat: Infinity, duration: 1.2, ease: "easeOut" }}
            />
          )}
        </svg>

        {/* Central visual voice wave overlay when busy */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <span className="sr-only">Arc Reactor Status</span>
        </div>
      </motion.button>

      {/* Click instruction text */}
      <div className="mt-4 text-center z-13">
        <p className="text-xs font-mono tracking-widest uppercase text-slate-400">
          {status === "listening" ? (
            <span className="text-emerald-400 animate-pulse font-semibold">● ACTIVE MICROPHONE INPUT</span>
          ) : status === "thinking" ? (
            <span className="text-amber-400 animate-pulse">● JARVIS PROCESSING QUERY</span>
          ) : status === "speaking" ? (
            <span className="text-cyan-400 font-semibold">● STREAMING VOCAL AUDIO</span>
          ) : (
            <span className="hover:text-sky-300 transition-colors">TAP CORE TO VOCALIZE COMMAND</span>
          )}
        </p>
      </div>
    </div>
  );
}
