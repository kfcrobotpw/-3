import { useEffect, useState } from "react";
import { Diagnostics } from "../types";
import { Terminal, Activity, Zap, Cpu } from "lucide-react";

interface SystemDiagnosticsProps {
  onDiagnosticsUpdate?: (diag: Diagnostics) => void;
}

export default function SystemDiagnostics({ onDiagnosticsUpdate }: SystemDiagnosticsProps) {
  const [data, setData] = useState<Diagnostics>({
    status: "nominal",
    cpuUsage: 22,
    memoryFree: 4120,
    memoryTotal: 8192,
    coreTemp: 44,
    responseTime: 65,
    timestamp: new Date().toLocaleTimeString(),
  });

  const [history, setHistory] = useState<number[]>([22, 28, 25, 23, 30, 26, 32, 21, 24, 22]);

  useEffect(() => {
    const fetchDiagnostics = async () => {
      try {
        const res = await fetch("/api/system-diagnostics");
        if (res.ok) {
          const diag: Diagnostics = await res.json();
          setData(diag);
          setHistory((prev) => {
            const next = [...prev, diag.cpuUsage];
            if (next.length > 15) {
              next.shift();
            }
            return next;
          });
          if (onDiagnosticsUpdate) {
            onDiagnosticsUpdate(diag);
          }
        }
      } catch (err) {
        console.warn("Diagnostics fetch failed", err);
      }
    };

    fetchDiagnostics();
    const interval = setInterval(fetchDiagnostics, 4000);
    return () => clearInterval(interval);
  }, [onDiagnosticsUpdate]);

  // Translate history into SVG path points
  const getSvgPathPoints = (values: number[]) => {
    const width = 300;
    const height = 60;
    const padding = 10;
    const maxVal = 100;
    
    const count = values.length;
    const step = width / (count - 1 || 1);
    
    return values
      .map((val, idx) => {
        const x = idx * step;
        // Inverse y-axis for standard coordinate system
        const y = height - padding - (val / maxVal) * (height - 2 * padding);
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
  };

  const points = getSvgPathPoints(history);
  const fillPoints = points ? `0,60 ${points} 300,60` : "";

  return (
    <div className="bg-slate-900/80 border border-sky-500/20 rounded-xl p-6 shadow-2xl backdrop-blur-md">
      <div className="flex items-center justify-between mb-4 border-b border-sky-500/10 pb-3">
        <h2 className="text-sm font-mono tracking-widest text-sky-400 font-bold uppercase flex items-center gap-2">
          <Terminal className="w-4 h-4 text-sky-400" />
          SYSTEM DIAGNOSTICS & TELEMETRY
        </h2>
        <span className="flex items-center gap-1.5 text-[9px] font-mono bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded border border-emerald-500/25">
          <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
          ONLINE
        </span>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-4">
        {/* Memory */}
        <div className="bg-slate-950/60 p-3 rounded-lg border border-sky-500/10 font-mono">
          <div className="text-[10px] text-slate-500 uppercase tracking-wider">Storage Memory</div>
          <div className="text-base text-sky-300 font-bold mt-1">
            {((data.memoryTotal - data.memoryFree) / 1024).toFixed(2)} GB
          </div>
          <div className="text-[9px] text-slate-400 mt-0.5">
            Free: {(data.memoryFree / 1024).toFixed(2)} GB
          </div>
          <div className="w-full bg-slate-800 h-1 rounded-full mt-2 overflow-hidden">
            <div
              className="bg-sky-400 h-full rounded-full"
              style={{ width: `${((data.memoryTotal - data.memoryFree) / data.memoryTotal) * 100}%` }}
            />
          </div>
        </div>

        {/* CPU Load */}
        <div className="bg-slate-950/60 p-3 rounded-lg border border-sky-500/10 font-mono">
          <div className="text-[10px] text-slate-500 uppercase tracking-wider">Processor Load</div>
          <div className="text-base text-cyan-400 font-bold mt-1 flex items-center gap-1">
            <Cpu className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            {data.cpuUsage}%
          </div>
          <div className="text-[9px] text-slate-400 mt-0.5">Frequency Optima</div>
          <div className="w-full bg-slate-800 h-1 rounded-full mt-2 overflow-hidden">
            <div
              className={`h-full rounded-full ${data.cpuUsage > 80 ? "bg-rose-500" : "bg-cyan-400"}`}
              style={{ width: `${data.cpuUsage}%` }}
            />
          </div>
        </div>

        {/* Core Temperature */}
        <div className="bg-slate-950/60 p-3 rounded-lg border border-sky-500/10 font-mono">
          <div className="text-[10px] text-slate-500 uppercase tracking-wider">Core Temperature</div>
          <div className="text-base text-amber-400 font-bold mt-1">
            {data.coreTemp}°C
          </div>
          <div className="text-[9px] text-slate-400 mt-0.5">Thermal Conductive Sinks</div>
          <div className="w-full bg-slate-800 h-1 rounded-full mt-2 overflow-hidden">
            <div
              className="bg-amber-400 h-full rounded-full"
              style={{ width: `${(data.coreTemp / 100) * 100}%` }}
            />
          </div>
        </div>

        {/* Neural Network latency */}
        <div className="bg-slate-950/60 p-3 rounded-lg border border-sky-500/10 font-mono">
          <div className="text-[10px] text-slate-500 uppercase tracking-wider">Gateway Latency</div>
          <div className="text-base text-sky-400 font-bold mt-1 flex items-center gap-1">
            <Zap className="w-3.5 h-3.5 text-yellow-400" />
            {data.responseTime} ms
          </div>
          <div className="text-[9px] text-slate-400 mt-0.5">Neural Synchronizer</div>
          <div className="w-full bg-slate-800 h-1 rounded-full mt-2 overflow-hidden">
            <div
              className="bg-yellow-400 h-full rounded-full"
              style={{ width: `${Math.min((data.responseTime / 200) * 100, 100)}%` }}
            />
          </div>
        </div>
      </div>

      {/* Visual Chart timeline */}
      <div className="bg-slate-950/80 p-4 rounded-lg border border-sky-500/15">
        <div className="flex justify-between items-center mb-2 font-mono text-[10px]">
          <span className="text-slate-500 uppercase tracking-wide flex items-center gap-1">
            <Activity className="w-3 h-3 text-cyan-400" /> Live Neural Activity Timelines
          </span>
          <span className="text-sky-400 font-bold">INTERVAL: 4.0s</span>
        </div>

        <div className="relative w-full h-[65px] flex items-end">
          {points && (
            <svg viewBox="0 0 300 60" className="w-[100%] h-full overflow-visible" preserveAspectRatio="none">
              <defs>
                <linearGradient id="chartGlow" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#06b6d4" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#06b6d4" stopOpacity="0" />
                </linearGradient>
              </defs>
              
              {/* Fill Area */}
              <polygon points={fillPoints} fill="url(#chartGlow)" />
              
              {/* Glowing Line */}
              <polyline
                points={points}
                fill="none"
                stroke="#06b6d4"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="drop-shadow-[0_0_4px_rgba(6,182,212,0.8)]"
              />
              
              {/* Point highlights */}
              {history.map((val, idx) => {
                const step = 300 / (history.length - 1 || 1);
                const x = idx * step;
                const y = 60 - 10 - (val / 100) * 40;
                return (
                  <circle
                    key={idx}
                    cx={x}
                    cy={y}
                    r={idx === history.length - 1 ? "2.5" : "1"}
                    fill={idx === history.length - 1 ? "#38bdf8" : "#06b6d4"}
                    className={idx === history.length - 1 ? "animate-pulse" : ""}
                  />
                );
              })}
            </svg>
          )}
        </div>
      </div>
    </div>
  );
}
