import { motion } from "motion/react";
import { Protocol } from "../types";
import { Shield, Zap, Flame, Eye } from "lucide-react";

interface ProtocolPanelProps {
  protocols: Protocol[];
  onTriggerProtocol: (protocol: Protocol) => void;
}

export default function ProtocolPanel({ protocols, onTriggerProtocol }: ProtocolPanelProps) {
  const getIcon = (type: string) => {
    switch (type) {
      case "combat":
        return <Zap className="w-4 h-4 text-amber-500" />;
      case "defense":
        return <Shield className="w-4 h-4 text-emerald-400" />;
      case "support":
        return <Eye className="w-4 h-4 text-sky-400" />;
      case "system":
        return <Flame className="w-4 h-4 text-rose-500" />;
      default:
        return <Shield className="w-4 h-4 text-slate-400" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-emerald-500/20 text-emerald-400 border-emerald-500/50 shadow-[0_0_10px_rgba(16,185,129,0.3)]";
      case "armed":
        return "bg-amber-500/20 text-amber-400 border-amber-500/50 shadow-[0_0_10px_rgba(245,158,11,0.3)]";
      case "deactivated":
        return "bg-slate-800 text-slate-500 border-slate-700";
      default:
        return "bg-sky-950/20 text-sky-400 border-sky-500/20";
    }
  };

  return (
    <div className="bg-slate-900/80 border border-sky-500/20 rounded-xl p-6 shadow-2xl backdrop-blur-md">
      <div className="flex items-center justify-between mb-4 border-b border-sky-500/10 pb-3">
        <h2 className="text-sm font-mono tracking-widest text-sky-400 font-bold uppercase flex items-center gap-2">
          <Shield className="w-4 h-4 text-sky-400 animate-pulse" />
          EXECUTIVE CHRONO PROTOCOLS
        </h2>
        <span className="text-[10px] font-mono text-slate-500">LEVEL 4 CLEARANCE</span>
      </div>

      <p className="text-xs text-slate-400 font-mono mb-4 leading-relaxed">
        Execute administrative protocols. Voice synthesis and corresponding armor calibrations will automatically adapt.
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {protocols.map((protocol) => (
          <motion.button
            id={`protocol-btn-${protocol.id}`}
            key={protocol.id}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onTriggerProtocol(protocol)}
            className={`flex flex-col text-left p-3.5 rounded-lg border transition-all duration-300 cursor-pointer ${
              protocol.status === "active"
                ? "bg-slate-950/80 border-cyan-500/50 shadow-[0_0_15px_rgba(6,182,212,0.2)]"
                : "bg-slate-950/40 border-sky-500/10 hover:border-sky-500/30"
            }`}
          >
            <div className="flex justify-between items-center w-full mb-1">
              <span className="text-xs font-mono font-bold tracking-wider text-sky-300 uppercase flex items-center gap-1.5">
                {getIcon(protocol.type)}
                {protocol.name}
              </span>
              <span className={`text-[9px] font-mono uppercase px-1.5 py-0.5 rounded border ${getStatusColor(protocol.status)}`}>
                {protocol.status}
              </span>
            </div>
            
            <p className="text-[11px] font-mono text-slate-400 leading-tight">
              {protocol.description}
            </p>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
