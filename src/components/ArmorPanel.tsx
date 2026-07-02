import { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { ArmorMark } from "../types";
import { Cpu, Zap, Shield, HelpCircle, Activity } from "lucide-react";

interface ArmorPanelProps {
  initialArmors: ArmorMark[];
  onVoiceTrigger: (message: string) => void;
}

export default function ArmorPanel({ initialArmors, onVoiceTrigger }: ArmorPanelProps) {
  const [armors, setArmors] = useState<ArmorMark[]>(initialArmors);
  const [selectedArmorId, setSelectedArmorId] = useState<string>(initialArmors[3]?.id || initialArmors[0]?.id || "");
  const [repairing, setRepairing] = useState<boolean>(false);
  const [repairProgress, setRepairProgress] = useState<number>(0);

  const selectedArmor = armors.find((a) => a.id === selectedArmorId) || armors[0];

  const handleThrusterChange = (newOutput: number) => {
    setArmors((prev) =>
      prev.map((a) => (a.id === selectedArmorId ? { ...a, thrusterOutput: newOutput } : a))
    );

    if (newOutput > 90) {
      onVoiceTrigger(`Sir, increasing flight thrusters of the ${selectedArmor.name} to ${newOutput} percent. Integrity limits are within normal operational parameters, but please bypass thermal controls cautiously.`);
    } else if (newOutput === 0) {
      onVoiceTrigger(`Flight thrusters for the ${selectedArmor.name} have been completely disengaged.`);
    }
  };

  const handleArmorStateToggle = () => {
    const nextStatusMap: Record<string, "active" | "standby" | "maintenance"> = {
      active: "standby",
      standby: "maintenance",
      maintenance: "active",
    };
    const nextStatus = nextStatusMap[selectedArmor.status];
    
    setArmors((prev) =>
      prev.map((a) => (a.id === selectedArmorId ? { ...a, status: nextStatus } : a))
    );

    switch (nextStatus) {
      case "active":
        onVoiceTrigger(`Initializing combat matrix. ${selectedArmor.name} auxiliary sub-systems are fully active, Sir. Repulsor power grid is routing to primary conduits.`);
        break;
      case "standby":
        onVoiceTrigger(`${selectedArmor.name} placed in low-power standby. Arc reactor drain reduced to point three percent.`);
        break;
      case "maintenance":
        onVoiceTrigger(`${selectedArmor.name} has been secured in the subterranean gantry. Gantry robotic arms deployed.`);
        break;
    }
  };

  const handleTriggerRepair = () => {
    if (repairing) return;
    setRepairing(true);
    setRepairProgress(0);
    onVoiceTrigger(`Initiating nanotech repair sequence on the ${selectedArmor.name} structural plating and offensive repulsors. Standby for diagnostics.`);

    const interval = setInterval(() => {
      setRepairProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          setRepairing(false);
          // Fully repair and update armor status
          setArmors((prevList) =>
            prevList.map((a) =>
              a.id === selectedArmorId
                ? { ...a, powerLevel: 100, status: "active" }
                : a
            )
          );
          onVoiceTrigger(`Structural reconstruction complete, Sir. Weapon grids of the ${selectedArmor.name} are fully calibrated and responsive. Reactor integrity is back at optimum performance.`);
          return 100;
        }
        return prev + 10;
      });
    }, 400);
  };

  return (
    <div className="bg-slate-900/80 border border-sky-500/20 rounded-xl p-6 shadow-2xl backdrop-blur-md">
      <div className="flex items-center justify-between mb-4 border-b border-sky-500/10 pb-3">
        <h2 className="text-sm font-mono tracking-widest text-sky-400 font-bold uppercase flex items-center gap-2">
          <Cpu className="w-4 h-4 text-sky-400 animate-spin" style={{ animationDuration: "3s" }} />
          STARK ARMOR DIAGNOSTICS & SYSTEM MATRIX
        </h2>
        <span className="text-[10px] font-mono text-emerald-400">GANTRY LINK FEED</span>
      </div>

      {/* Select Mark */}
      <div className="flex flex-wrap gap-2 mb-5">
        {armors.map((armor) => (
          <button
            id={`armor-select-${armor.id}`}
            key={armor.id}
            onClick={() => {
              setSelectedArmorId(armor.id);
              onVoiceTrigger(`Diagnostic feed switched to ${armor.name}. Analyzing custom configuration.`);
            }}
            className={`px-3 py-1.5 rounded text-xs font-mono border transition-all cursor-pointer ${
              selectedArmorId === armor.id
                ? "bg-sky-500/20 text-sky-300 border-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.3)] animate-pulse"
                : "bg-slate-950/40 text-slate-400 border-sky-500/10 hover:border-sky-500/30"
            }`}
          >
            {armor.name}
          </button>
        ))}
      </div>

      {/* Armor detail layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Specifications Column */}
        <div className="space-y-4 font-mono">
          <div className="bg-slate-950/60 rounded-lg p-3.5 border border-sky-500/10">
            <h3 className="text-xs text-sky-400 uppercase font-mono tracking-wider font-bold mb-2">Specifications</h3>
            <div className="grid grid-cols-2 gap-y-2 text-xs">
              <span className="text-slate-500">Classification</span>
              <span className="text-slate-300 text-right">{selectedArmor.generation}</span>
              <span className="text-slate-500">Core Reactor Level</span>
              <span className="text-slate-300 text-right flex items-center justify-end gap-1">
                <Zap className="w-3 h-3 text-amber-400 animate-pulse" />
                {selectedArmor.powerLevel}%
              </span>
              <span className="text-slate-500">Current State</span>
              <span className="text-slate-300 text-right uppercase font-bold text-sky-400">
                {selectedArmor.status}
              </span>
            </div>
          </div>

          {/* Weapon Systems */}
          <div className="bg-slate-950/60 rounded-lg p-3.5 border border-sky-500/10">
            <h3 className="text-xs text-sky-400 uppercase font-mono tracking-wider font-bold mb-1.5">Weapon calibration</h3>
            <div className="flex flex-wrap gap-1.5 mt-1.5">
              {selectedArmor.weapons.map((w, index) => (
                <span key={index} className="text-[10px] bg-slate-900 border border-slate-700 px-2 py-0.5 rounded text-slate-300">
                  {w}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Sliders and Repairs Column */}
        <div className="flex flex-col justify-between space-y-4">
          {/* Thrusters Output Control */}
          <div className="bg-slate-950/60 rounded-lg p-4 border border-sky-500/10 flex-grow font-mono">
            <div className="flex justify-between items-center mb-2">
              <h4 className="text-xs text-sky-400 uppercase font-bold tracking-wider">Flight Thruster Output</h4>
              <span className="text-xs text-sky-300 font-bold">{selectedArmor.thrusterOutput}%</span>
            </div>
            <input
              id="thruster-output-slider"
              type="range"
              min="0"
              max="100"
              value={selectedArmor.thrusterOutput}
              onChange={(e) => handleThrusterChange(parseInt(e.target.value))}
              className="w-full h-1 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-sky-400"
            />
            <div className="flex justify-between text-[9px] text-slate-500 mt-1">
              <span>DEGRADED</span>
              <span>NORMAL</span>
              <span>OVERCLOCK</span>
            </div>
          </div>

          {/* Interactive Repair/Diagnostic Center */}
          <div className="flex flex-col gap-2">
            <div className="flex gap-2">
              <button
                id="toggle-armour-state-btn"
                onClick={handleArmorStateToggle}
                className="flex-1 bg-slate-950 hover:bg-slate-900 text-sky-400 hover:text-sky-300 border border-sky-500/20 py-2.5 rounded text-xs font-mono cursor-pointer transition-all flex items-center justify-center gap-1.5"
              >
                <Activity className="w-3.5 h-3.5" />
                TOGGLE STATE
              </button>

              <button
                id="repair-quantum-matrix-btn"
                onClick={handleTriggerRepair}
                disabled={repairing}
                className="flex-1 bg-sky-500/15 hover:bg-sky-500/25 disabled:bg-slate-800 disabled:text-slate-500 border border-sky-500/30 text-sky-300 disabled:border-slate-800 py-2.5 rounded text-xs font-mono cursor-pointer transition-all flex items-center justify-center gap-1.5 font-bold shadow-[0_0_12px_rgba(56,189,248,0.1)]"
              >
                <Shield className="w-3.5 h-3.5" />
                {repairing ? "RESTRUCTURING..." : "REPAIR QUANTUM"}
              </button>
            </div>

            {/* Repair Progress Bar Overlay */}
            <AnimatePresence>
              {repairing && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="bg-slate-950 border border-sky-500/15 rounded p-2.5 w-full font-mono overflow-hidden"
                >
                  <div className="flex justify-between text-[10px] text-sky-400 mb-1">
                    <span>RECONSTRUCTING NANITE SHIELD MATRIX</span>
                    <span>{repairProgress}%</span>
                  </div>
                  <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden border border-slate-800">
                    <motion.div
                      className="bg-sky-400 h-full rounded-full"
                      initial={{ width: "0%" }}
                      animate={{ width: `${repairProgress}%` }}
                      transition={{ duration: 0.3 }}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
