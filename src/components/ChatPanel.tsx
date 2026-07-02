import React, { useState, useEffect, useRef } from "react";
import { Message } from "../types";
import { motion, AnimatePresence } from "motion/react";
import { Send, Volume2, VolumeX, Sliders, Mic, Keyboard } from "lucide-react";

interface ChatPanelProps {
  messages: Message[];
  inputValue: string;
  onChangeInput: (val: string) => void;
  onSubmitChat: (e: React.FormEvent) => void;
  thinking: boolean;
  voiceActive: boolean;
  onToggleVoice: () => void;
  speechMuted: boolean;
  onToggleMute: () => void;
  speechRate: number;
  onRateChange: (rate: number) => void;
  speechPitch: number;
  onPitchChange: (pitch: number) => void;
  voiceLang: "ko-KR" | "en-US";
  onVoiceLangChange: (lang: "ko-KR" | "en-US") => void;
}

export default function ChatPanel({
  messages,
  inputValue,
  onChangeInput,
  onSubmitChat,
  thinking,
  voiceActive,
  onToggleVoice,
  speechMuted,
  onToggleMute,
  speechRate,
  onRateChange,
  speechPitch,
  onPitchChange,
  voiceLang,
  onVoiceLangChange,
}: ChatPanelProps) {
  const [showSettings, setShowSettings] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll on new messages
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, thinking]);

  return (
    <div className="bg-slate-900/80 border border-sky-500/20 rounded-xl flex flex-col h-[520px] shadow-2xl backdrop-blur-md overflow-hidden">
      {/* Header Bar */}
      <div className="bg-slate-950/90 border-b border-sky-500/10 px-5 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
          <h2 className="text-sm font-mono tracking-widest text-sky-400 font-bold uppercase">
            J.A.R.V.I.S Dialogue Interface
          </h2>
        </div>

        {/* Action controls */}
        <div className="flex items-center gap-1.5 font-mono text-[10px]">
          <button
            id="toggle-speech-settings-btn"
            onClick={() => setShowSettings(!showSettings)}
            className={`p-1.5 rounded border transition-colors cursor-pointer ${
              showSettings
                ? "bg-sky-500/15 text-sky-300 border-sky-500/30"
                : "bg-transparent text-slate-400 border-transparent hover:border-sky-500/10"
            }`}
            title="Audio Matrix Settings"
          >
            <Sliders className="w-3.5 h-3.5" />
          </button>

          <button
            id="toggle-mute-btn"
            onClick={onToggleMute}
            className={`p-1.5 rounded border transition-all cursor-pointer ${
              speechMuted
                ? "bg-rose-500/15 text-rose-400 border-rose-500/30"
                : "bg-sky-500/10 text-sky-300 border-sky-500/20"
            }`}
          >
            {speechMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {/* Voice adjustments drawer */}
      <AnimatePresence>
        {showSettings && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-slate-950/95 border-b border-sky-500/15 p-4 font-mono text-xs text-slate-300 space-y-3 overflow-hidden"
          >
            <div className="flex justify-between items-center pb-1 border-b border-sky-500/5">
              <span className="text-sky-400 font-bold tracking-wider text-[10px] uppercase">Vocal Synthesizer Tuning</span>
              <span className="text-[9px] text-slate-500">BROWSER SPEECH SYNTHESIS</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Language Selector */}
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] mb-1">
                  <span>Recognition / TTS Lang</span>
                </div>
                <div className="flex gap-1">
                  <button
                    id="lang-select-ko"
                    type="button"
                    onClick={() => onVoiceLangChange("ko-KR")}
                    className={`flex-1 py-1 rounded text-[10px] font-bold border transition-all cursor-pointer ${
                      voiceLang === "ko-KR"
                        ? "bg-sky-500/20 text-sky-300 border-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.2)]"
                        : "bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700"
                    }`}
                  >
                    한국어 (ko-KR)
                  </button>
                  <button
                    id="lang-select-en"
                    type="button"
                    onClick={() => onVoiceLangChange("en-US")}
                    className={`flex-1 py-1 rounded text-[10px] font-bold border transition-all cursor-pointer ${
                      voiceLang === "en-US"
                        ? "bg-sky-500/20 text-sky-300 border-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.2)]"
                        : "bg-slate-900 text-slate-400 border-slate-800 hover:border-slate-700"
                    }`}
                  >
                    English (en-US)
                  </button>
                </div>
              </div>

              {/* Speed rate slider */}
              <div className="space-y-1">
                <div className="flex justify-between text-[10px]">
                  <span>Vocal Speed Rate</span>
                  <span className="text-sky-300 font-bold">{speechRate}x</span>
                </div>
                <input
                  id="speech-rate-slider"
                  type="range"
                  min="0.5"
                  max="2"
                  step="0.1"
                  value={speechRate}
                  onChange={(e) => onRateChange(parseFloat(e.target.value))}
                  className="w-full shrink-0 h-1 bg-slate-800 rounded appearance-none cursor-pointer accent-sky-400"
                />
              </div>

              {/* Pitch modification slider */}
              <div className="space-y-1">
                <div className="flex justify-between text-[10px]">
                  <span>Vocal Pitch Tone</span>
                  <span className="text-sky-300 font-bold">{speechPitch}x</span>
                </div>
                <input
                  id="speech-pitch-slider"
                  type="range"
                  min="0.5"
                  max="1.5"
                  step="0.1"
                  value={speechPitch}
                  onChange={(e) => onPitchChange(parseFloat(e.target.value))}
                  className="w-full shrink-0 h-1 bg-slate-800 rounded appearance-none cursor-pointer accent-sky-400"
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Conversation timeline */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto p-5 space-y-4 scroll-smooth bg-slate-950/30"
      >
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              id={`message-${msg.id}`}
              key={msg.id}
              initial={{ opacity: 0, y: 10, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, transition: { duration: 0.15 } }}
              className={`flex flex-col max-w-[85%] ${
                msg.sender === "user" ? "ml-auto items-end" : "mr-auto items-start"
              }`}
            >
              {/* Sender label and stamp */}
              <div className="flex items-center gap-1.5 mb-1 font-mono text-[9px] text-slate-500">
                {msg.sender === "user" ? (
                  <>
                    {msg.isVoice ? (
                      <span className="text-emerald-400 flex items-center gap-0.5">
                        <Mic className="w-2.5 h-2.5" /> VOICE
                      </span>
                    ) : (
                      <span className="text-sky-400 flex items-center gap-0.5">
                        <Keyboard className="w-2.5 h-2.5" /> KEYBOARD
                      </span>
                    )}
                    <span>• {msg.timestamp}</span>
                  </>
                ) : (
                  <>
                    <span className="text-cyan-400 font-bold">J.A.R.V.I.S.</span>
                    <span>• {msg.timestamp}</span>
                  </>
                )}
              </div>

              {/* Message Bubble text */}
              <div
                className={`p-3.5 rounded-xl border font-mono text-xs leading-relaxed shadow-lg ${
                  msg.sender === "user"
                    ? "bg-sky-500/10 text-sky-200 border-sky-500/20 rounded-tr-none"
                    : "bg-slate-900 border-sky-500/10 text-slate-200 rounded-tl-none select-text"
                }`}
              >
                {msg.content}
              </div>
            </motion.div>
          ))}

          {/* Neural generation thinking dot status */}
          {thinking && (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col items-start mr-auto max-w-[80%]"
            >
              <div className="flex items-center gap-1 mb-1 font-mono text-[9px] text-slate-500">
                <span className="text-amber-400 animate-pulse font-bold">JARVIS COGNITIVE CHANNELS</span>
              </div>
              <div className="bg-slate-900 border border-amber-500/20 text-slate-300 p-3.5 rounded-xl rounded-tl-none flex items-center gap-2">
                <div className="flex items-center gap-1">
                  <div className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-bounce [animation-delay:-0.3s]" />
                  <div className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-bounce [animation-delay:-0.15s]" />
                  <div className="w-1.5 h-1.5 bg-amber-400 rounded-full animate-bounce" />
                </div>
                <span className="text-[10px] font-mono text-amber-400/80 uppercase tracking-widest">Querying Gemini Core...</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Input query field form */}
      <form
        onSubmit={onSubmitChat}
        className="bg-slate-950/90 border-t border-sky-500/10 p-3.5 flex items-center gap-2"
      >
        {/* Toggle voice recognition key */}
        <button
          id="toggle-speak-listen-btn"
          type="button"
          onClick={onToggleVoice}
          className={`p-2.5 rounded-lg border cursor-pointer transition-all ${
            voiceActive
              ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/50 shadow-[0_0_12px_rgba(16,185,129,0.3)] animate-pulse"
              : "bg-slate-900 text-slate-400 border-sky-500/10 hover:border-sky-500/30"
          }`}
          title={voiceActive ? "Listening actively... click to stop" : "Initiate voice dictation matrix"}
        >
          <Mic className="w-4 h-4" />
        </button>

        {/* Input area */}
        <input
          id="chat-query-input"
          type="text"
          value={inputValue}
          onChange={(e) => onChangeInput(e.target.value)}
          disabled={thinking}
          placeholder={voiceActive ? "Awaiting vocal prompt input..." : "Address J.A.R.V.I.S., Sir..."}
          className="flex-1 bg-slate-900 border border-sky-500/10 focus:border-sky-500/40 outline-none rounded-lg px-4 py-2.5 text-xs font-mono text-sky-100 placeholder-slate-500 transition-all focus:ring-1 focus:ring-sky-500/20 disabled:opacity-50"
          autoComplete="off"
        />

        {/* Submit query */}
        <button
          id="submit-query-btn"
          type="submit"
          disabled={!inputValue.trim() || thinking}
          className="p-2.5 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 border border-sky-500/35 text-sky-300 pointer-events-auto disabled:opacity-30 disabled:hover:bg-slate-900 disabled:border-slate-800 disabled:text-slate-500 transition-all duration-300 cursor-pointer"
        >
          <Send className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
