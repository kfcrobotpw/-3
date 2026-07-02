import React, { useState, useEffect, useRef } from "react";
import { Message, Diagnostics, ArmorMark, Protocol } from "./types";
import ArcReactor from "./components/ArcReactor";
import ChatPanel from "./components/ChatPanel";
import SystemDiagnostics from "./components/SystemDiagnostics";
import ProtocolPanel from "./components/ProtocolPanel";
import ArmorPanel from "./components/ArmorPanel";
import { motion, AnimatePresence } from "motion/react";
import { Shield, Radio, Terminal, Settings2 } from "lucide-react";

// Initialize browser SpeechRecognition
const SpeechRecognitionClass =
  (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "init",
      sender: "jarvis",
      content: "Good morning, Sir. All auxiliary Stark HUD systems are online and fully integrated. Neural cognitive cores are executing at optimum performance. Standing by for instructions.",
      timestamp: new Date().toLocaleTimeString(),
    },
  ]);

  const [inputValue, setInputValue] = useState("");
  const [thinking, setThinking] = useState(false);
  const [arcStatus, setArcStatus] = useState<"idle" | "listening" | "thinking" | "speaking" | "error">("idle");
  
  // Voice State variables
  const [voiceActive, setVoiceActive] = useState(false);
  const [speechMuted, setSpeechMuted] = useState(false);
  const [speechRate, setSpeechRate] = useState(1.1);
  const [speechPitch, setSpeechPitch] = useState(0.95);
  const [voiceLang, setVoiceLang] = useState<"ko-KR" | "en-US">("ko-KR");
  
  const [diagInfo, setDiagInfo] = useState<Diagnostics | null>(null);

  // References for active closures
  const speechRateRef = useRef(speechRate);
  const speechPitchRef = useRef(speechPitch);
  const speechMutedRef = useRef(speechMuted);

  useEffect(() => {
    speechRateRef.current = speechRate;
    speechPitchRef.current = speechPitch;
    speechMutedRef.current = speechMuted;
  }, [speechRate, speechPitch, speechMuted]);

  const recognitionRef = useRef<any>(null);

  // Initialize Speech Synthesizer voices hook
  useEffect(() => {
    if (window.speechSynthesis) {
      // Force trigger chrome/safari voice allocation
      window.speechSynthesis.getVoices();
    }
  }, []);

  // Standard Voice Synthesis Speaker
  const triggerJarvisSpeak = (text: string) => {
    if (speechMutedRef.current) return;
    if (!window.speechSynthesis) return;

    // Filter out common markdown symbols for a clean vocal performance
    const cleanSpeech = text
      .replace(/[*_`#\-]/g, " ")
      .replace(/Sir\./gi, "Sir, ")
      .replace(/Ma'am\./gi, "Ma'am, ")
      .trim();

    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(cleanSpeech);
    utterance.rate = speechRateRef.current;
    utterance.pitch = speechPitchRef.current;

    const voices = window.speechSynthesis.getVoices();
    const containsKorean = /[\uac00-\ud7af\u1100-\u11ff\u3130-\u318f]/.test(cleanSpeech);

    if (containsKorean) {
      utterance.lang = "ko-KR";
      const koreanVoice = voices.find((v) =>
        v.lang.startsWith("ko") ||
        v.name.includes("Yuna") ||
        v.name.includes("Korean") ||
        v.name.includes("ko-KR")
      );
      if (koreanVoice) {
        utterance.voice = koreanVoice;
      }
    } else {
      utterance.lang = "en-GB";
      // Search for British Male voice (preferred J.A.R.V.I.S)
      const britishMaleVoice = voices.find((v) =>
        v.lang.startsWith("en-GB") ||
        v.name.includes("Google UK English Male") ||
        v.name.includes("Daniel") ||
        v.name.includes("British") ||
        v.name.includes("Male")
      ) || voices.find((v) => v.lang.startsWith("en-"));

      if (britishMaleVoice) {
        utterance.voice = britishMaleVoice;
      }
    }

    utterance.onstart = () => {
      setArcStatus("speaking");
    };
    utterance.onend = () => {
      setArcStatus("idle");
    };
    utterance.onerror = () => {
      setArcStatus("idle");
    };

    window.speechSynthesis.speak(utterance);
  };

  // Helper to append a system/or J.A.R.V.I.S vocal message local
  const addJarvisMessage = (content: string) => {
    const newMessage: Message = {
      id: Math.random().toString(36).substring(2, 9),
      sender: "jarvis",
      content,
      timestamp: new Date().toLocaleTimeString(),
    };
    setMessages((prev) => [...prev, newMessage]);
    triggerJarvisSpeak(content);
  };

  // Add system notifications
  const addSystemMessage = (content: string) => {
    const newMessage: Message = {
      id: Math.random().toString(36).substring(2, 9),
      sender: "jarvis",
      content: `[SYSTEM DIAG: ${content}]`,
      timestamp: new Date().toLocaleTimeString(),
    };
    setMessages((prev) => [...prev, newMessage]);
  };

  // Web Speech recognition initializer
  useEffect(() => {
    if (SpeechRecognitionClass) {
      const rec = new SpeechRecognitionClass();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = "en-US";

      rec.onstart = () => {
        setVoiceActive(true);
        setArcStatus("listening");
      };

      rec.onresult = (e: any) => {
        const transcript = e.results[0][0].transcript;
        if (transcript) {
          // Set inputs and submit
          setInputValue("");
          handleQuerySubmit(transcript, true);
        }
      };

      rec.onerror = (err: any) => {
        console.error("Speech Recognition Error", err);
        setVoiceActive(false);
        setArcStatus("idle");
        if (err.error === "not-allowed") {
          addSystemMessage("Microphone allocation was denied by client. Defaulting to keyboard consoles.");
        }
      };

      rec.onend = () => {
        setVoiceActive(false);
        // Only reset arc to idle if we aren't currently thinking or speaking
        setArcStatus((prev) => (prev === "listening" ? "idle" : prev));
      };

      recognitionRef.current = rec;
    }
  }, []);

  const handleToggleVoice = () => {
    if (!SpeechRecognitionClass) {
      addSystemMessage("Web Speech Dictation Matrix is unsupported on this browser console.");
      return;
    }

    if (voiceActive) {
      recognitionRef.current?.stop();
    } else {
      // Stop speech synthesis if speaking so J.A.R.V.I.S isn't hearing himself
      if (window.speechSynthesis?.speaking) {
        window.speechSynthesis.cancel();
        setArcStatus("idle");
      }
      try {
        if (recognitionRef.current) {
          recognitionRef.current.lang = voiceLang;
        }
        recognitionRef.current?.start();
      } catch (e) {
        console.warn("Failed to activate listener", e);
      }
    }
  };

  // Post chat query to full-stack Express server
  const handleQuerySubmit = async (queryText: string, isVoice = false) => {
    if (!queryText.trim() || thinking) return;

    setThinking(true);
    setArcStatus("thinking");

    // Push client message
    const userMsg: Message = {
      id: Math.random().toString(36).substring(2, 9),
      sender: "user",
      content: queryText,
      timestamp: new Date().toLocaleTimeString(),
      isVoice,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: nextMessages.map((m) => ({
            sender: m.sender,
            content: m.content,
          })),
        }),
      });

      if (!response.ok) {
        throw new Error("Neural transmission breakdown.");
      }

      const data = await response.json();
      setThinking(false);
      setArcStatus("idle");
      addJarvisMessage(data.reply);
    } catch (error: any) {
      console.error(error);
      setThinking(false);
      setArcStatus("error");
      addJarvisMessage("Sir, my connection to the server cognitive processors appears compromised. Systems are presently operating on emergency local offline buffers.");
    }
  };

  const handleManualTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    const query = inputValue;
    setInputValue("");
    handleQuerySubmit(query, false);
  };

  // Armor and protocols presets
  const initialArmors: ArmorMark[] = [
    {
      id: "mk3",
      name: "Mark III (Classic)",
      generation: "Titanium Plated Weaponry",
      powerLevel: 80,
      status: "standby",
      weapons: ["Micro-Missiles", "Dual Repulsors", "Chest Unibeam"],
      thrusterOutput: 0,
      specialAbility: "Manual Flight Overrides",
    },
    {
      id: "mk5",
      name: "Mark V (Emergency)",
      generation: "Collapsible Briefcase Gantry",
      powerLevel: 65,
      status: "maintenance",
      weapons: ["Light Hand Repulsors"],
      thrusterOutput: 0,
      specialAbility: "Ultra-Portable Deployment",
    },
    {
      id: "mk50",
      name: "Mark L (Nano-Pulse)",
      generation: "Skeletal Nanotech Polyalloy",
      powerLevel: 95,
      status: "active",
      weapons: ["Nano-Repulsor Cannons", "Energy Shields", "Micro-thruster Array"],
      thrusterOutput: 40,
      specialAbility: "Instant Gantry Assembly",
    },
    {
      id: "mk85",
      name: "Mark LXXXV (Quantum)",
      generation: "Nano-Carbon Smart-Suit",
      powerLevel: 100,
      status: "active",
      weapons: ["Quantum Blasters", "Tesla Shield Spire", "Lightning Refocusers"],
      thrusterOutput: 75,
      specialAbility: "Quantum Travel Anchor",
    },
  ];

  const protocols: Protocol[] = [
    {
      id: "veronica",
      name: "VERONICA SHELL",
      description: "Positions Hulkbuster modular armor framework from upper orbit.",
      status: "armed",
      type: "support",
      responsePrompt: "Veronica is locked in. High-altitude modular cage deployed and hovering in position, Sir. Just say the word and we drop it.",
    },
    {
      id: "house_party",
      name: "HOUSE PARTY",
      description: "Summons all available subterranean automated Stark armors.",
      status: "idle",
      type: "combat",
      responsePrompt: "The House Party sequence has been keyed. Deploying executive iron legion from the gantry vaults. They will be on your signal, Sir.",
    },
    {
      id: "clean_slate",
      name: "CLEAN SLATE",
      description: "Performs full visual detonation sequence of current armors.",
      status: "idle",
      type: "combat",
      responsePrompt: "Understood, Sir. Clean Slate protocol is armed on my mark. This will dismantle the remaining suits. Safe protocols are overridden.",
    },
    {
      id: "sentry_protocol",
      name: "INTELLI-SENTRY",
      description: "Secures active perimeter defense using localized sonic shields.",
      status: "active",
      type: "defense",
      responsePrompt: "Sentry sub-shields are active, Sir. Ultrasonic perimeters are pinging normal. Any unauthorized entry will be neutralized.",
    },
  ];

  const handleTriggerProtocol = (protocol: Protocol) => {
    addJarvisMessage(protocol.responsePrompt);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans cyber-grid selection:bg-cyan-500/30 selection:text-cyan-200">
      
      {/* Top HUD Nav */}
      <header className="border-b border-sky-500/10 bg-slate-950/70 backdrop-blur-md px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-4 sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="relative flex items-center justify-center">
            <Shield className="w-5 h-5 text-cyan-400 drop-shadow-[0_0_6px_#06b6d4]" />
            <span className="absolute w-2 h-2 bg-sky-300 rounded-full animate-ping" />
          </div>
          <div>
            <h1 className="text-sm font-mono tracking-[0.25em] font-black text-glow-cyan text-cyan-400">
              J.A.R.V.I.S. // T.S. CORE
            </h1>
            <p className="text-[9px] font-mono tracking-wider text-slate-500 uppercase mt-0.5">
              Secure Intelligence Interface Matrix
            </p>
          </div>
        </div>

        {/* HUD state indicators */}
        <div className="flex items-center gap-5 text-[10px] font-mono text-slate-400">
          <div className="hidden md:flex items-center gap-2">
            <Radio className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            <span>ENCRYPT LINK: ACTIVE</span>
          </div>
          <div className="flex items-center gap-2 border-l border-sky-500/25 pl-4">
            <Terminal className="w-3.5 h-3.5 text-sky-400" />
            <span>STARK INDUSTRIES SEC-V</span>
          </div>
          <div className="flex items-center gap-2 border-l border-sky-500/25 pl-4">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span>LOCAL NODE ACTIVE</span>
          </div>
        </div>
      </header>

      {/* Main Grid HUD Workspace */}
      <main className="max-w-7xl mx-auto p-4 sm:p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Column: Core Neural Heart & Telemetry logs */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          
          {/* Animated Reactor Center */}
          <section id="neural-arc-gantry" className="bg-slate-900/80 border border-sky-500/20 rounded-xl p-6 flex flex-col items-center justify-center shadow-2xl backdrop-blur-md relative overflow-hidden">
            <div className="absolute top-4 left-4 font-mono text-[9px] text-slate-500 uppercase tracking-widest">
              NEURAL TRANSMISSION ENGINE
            </div>
            
            <ArcReactor
              status={arcStatus}
              onClick={handleToggleVoice}
            />
            
            {/* Visual audio feedback note */}
            <div className="w-full flex items-center justify-between border-t border-sky-500/10 mt-2 pt-3 text-[10px] font-mono text-slate-500">
              <span>SYNTH EMISSIONS RATE</span>
              <span className="text-cyan-400 font-bold">{speechRate}x / {speechMuted ? "MUTED" : "UNMUTED"}</span>
            </div>
          </section>

          {/* Diagnostics statistics */}
          <section id="diagnostics-feed-matrix">
            <SystemDiagnostics onDiagnosticsUpdate={(diag) => setDiagInfo(diag)} />
          </section>

        </div>

        {/* Right Column: Active Dialogue console, Gantry systems & controls */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          
          {/* Chat Panel view */}
          <section id="dialogue-matrix-viewport">
            <ChatPanel
              messages={messages}
              inputValue={inputValue}
              onChangeInput={setInputValue}
              onSubmitChat={handleManualTextSubmit}
              thinking={thinking}
              voiceActive={voiceActive}
              onToggleVoice={handleToggleVoice}
              speechMuted={speechMuted}
              onToggleMute={() => setSpeechMuted(!speechMuted)}
              speechRate={speechRate}
              onRateChange={setSpeechRate}
              speechPitch={speechPitch}
              onPitchChange={setSpeechPitch}
              voiceLang={voiceLang}
              onVoiceLangChange={setVoiceLang}
            />
          </section>

          {/* Stark Suits Calibration panel */}
          <section id="armor-gantry-systems">
            <ArmorPanel
              initialArmors={initialArmors}
              onVoiceTrigger={addJarvisMessage}
            />
          </section>

          {/* Stark Executive Protocols list */}
          <section id="chronolog-protocol-matrix">
            <ProtocolPanel
              protocols={protocols}
              onTriggerProtocol={handleTriggerProtocol}
            />
          </section>

        </div>

      </main>

      {/* Footer Credentials */}
      <footer className="border-t border-sky-500/10 bg-slate-950/50 py-6 text-center text-[10px] font-mono text-slate-500 tracking-wider">
        <p>© STARK INDUSTRIES. JARVIS SYSTEM CORE V5.8. ALL ENCRYPTED CHRONO LINKS COMPLIES WITH SHIELD STANDARDS.</p>
      </footer>
    </div>
  );
}
