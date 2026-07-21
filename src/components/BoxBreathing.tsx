import { useState, useEffect } from "react";
import { Wind, Play, Pause, RefreshCw } from "lucide-react";
import { Language, translate } from "../translations";

interface BoxBreathingProps {
  language: Language;
}

export default function BoxBreathing({ language }: BoxBreathingProps) {
  const [breathActive, setBreathActive] = useState(false);
  const [breathPhase, setBreathPhase] = useState<"Inhale" | "Hold (In)" | "Exhale" | "Hold (Out)">("Inhale");
  const [breathCount, setBreathCount] = useState(4);

  useEffect(() => {
    let timer: any = null;
    if (breathActive) {
      timer = setInterval(() => {
        setBreathCount((prev) => {
          if (prev === 1) {
            // Transition to next phase of Box Breathing cycle
            setBreathPhase((currentPhase) => {
              switch (currentPhase) {
                case "Inhale": return "Hold (In)";
                case "Hold (In)": return "Exhale";
                case "Exhale": return "Hold (Out)";
                case "Hold (Out)": return "Inhale";
                default: return "Inhale";
              }
            });
            return 4;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      setBreathCount(4);
      setBreathPhase("Inhale");
    }
    return () => clearInterval(timer);
  }, [breathActive]);

  // Translate breathPhase display
  const getPhaseTranslation = (phase: string) => {
    switch (phase) {
      case "Inhale": return translate(language, "breathInhale");
      case "Hold (In)": return translate(language, "breathHoldIn");
      case "Exhale": return translate(language, "breathExhale");
      case "Hold (Out)": return translate(language, "breathHoldOut");
      default: return phase;
    }
  };

  // Determine dynamic bubble dimensions & color mapping
  const getBubbleStyle = () => {
    if (!breathActive) {
      return {
        scale: 1,
        color: "bg-gradient-to-tr from-[#E8F8F5] to-[#D1F2EB] border-[#16A085]/40 text-[#16A085]",
        glow: "shadow-none",
        helper: "Click 'Start' to begin stress-release breathing"
      };
    }

    switch (breathPhase) {
      case "Inhale":
        // Gradually expands
        const inhaleProgress = 4 - breathCount; // 0 to 3
        const inhaleScale = 1.0 + inhaleProgress * 0.12; // 1.0 to 1.36
        return {
          scale: inhaleScale,
          color: "bg-gradient-to-tr from-[#E8F8F5] via-[#D1F2EB] to-[#A3E4D7] border-[#16A085]/60 text-[#16A085] font-extrabold animate-pulse",
          glow: "shadow-[0_0_20px_rgba(22,160,133,0.35)]",
          helper: " breathe in fresh, calm air..."
        };
      case "Hold (In)":
        return {
          scale: 1.4,
          color: "bg-gradient-to-tr from-[#D1F2EB] to-[#A3E4D7] border-[#16A085]/70 text-[#117A65] font-extrabold",
          glow: "shadow-[0_0_30px_rgba(22,160,133,0.5)]",
          helper: "🧘 hold your breath gently..."
        };
      case "Exhale":
        // Gradually contracts
        const exhaleProgress = 4 - breathCount; // 0 to 3
        const exhaleScale = 1.4 - exhaleProgress * 0.12; // 1.4 down to 1.04
        return {
          scale: exhaleScale,
          color: "bg-gradient-to-tr from-[#A3E4D7] via-[#D1F2EB] to-[#E8F8F5] border-[#16A085]/50 text-[#16A085]/90",
          glow: "shadow-[0_0_15px_rgba(22,160,133,0.25)]",
          helper: " release all stressful tension..."
        };
      case "Hold (Out)":
        return {
          scale: 1,
          color: "bg-gradient-to-tr from-[#E8F8F5] to-white border-[#16A085]/30 text-[#16A085]/70",
          glow: "shadow-none",
          helper: "🌸 rest in tranquil pauses..."
        };
    }
  };

  const bubble = getBubbleStyle();

  return (
    <div id="boxbreathing-card" className="bg-white/85 backdrop-blur-md rounded-[2rem] p-6 border border-white/55 shadow-xl select-none transition-all duration-300 relative z-10">
      
      {/* Title */}
      <h3 className="text-sm font-serif font-bold text-[#2C3E50] uppercase tracking-wider mb-2 flex items-center gap-2">
        <Wind className="w-5 h-5 text-emerald-750" />
        {translate(language, "breathTitle")}
      </h3>
      <p className="text-[11px] text-[#566573] mb-5 font-semibold leading-relaxed">
        {translate(language, "breathDesc")}
      </p>

      {/* Interactive Visual Playground */}
      <div className="flex flex-col items-center justify-center py-6 relative">
        
        {/* Breathing Animation Core Bubble container */}
        <div className="h-44 flex items-center justify-center w-full">
          <div 
            className={`w-32 h-32 rounded-full border-2 flex flex-col items-center justify-center transition-all duration-1000 ease-out ${bubble.color} ${bubble.glow} relative`}
            style={{ transform: `scale(${bubble.scale})` }}
          >
            {/* Countdown count */}
            <span className="text-3xl font-extrabold tracking-tight">
              {breathActive ? breathCount : "4"}
            </span>
            {/* Active phase text */}
            <span className="text-[10px] uppercase tracking-wider font-extrabold mt-1 text-stone-700/80">
              {breathActive ? getPhaseTranslation(breathPhase) : translate(language, "breathReady")}
            </span>
          </div>
        </div>

        {/* Breathing Prompt Helper */}
        <p className="text-xs font-extrabold text-emerald-850 mt-4 min-h-[1.5rem] text-center uppercase tracking-wider">
          {breathActive ? getPhaseTranslation(breathPhase) : translate(language, "breathClickToStart")}
        </p>

        {/* Action button controls */}
        <div className="flex gap-3 justify-center mt-6 w-full max-w-xs">
          <button
            id="breathing-toggle-btn"
            onClick={() => setBreathActive(!breathActive)}
            className={`flex-1 py-2 px-4 rounded-full font-bold text-xs flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer shadow-xs border-none ${
              breathActive 
                ? "bg-emerald-100 hover:bg-emerald-200 text-emerald-850" 
                : "bg-emerald-700 hover:bg-emerald-850 text-white"
            }`}
          >
            {breathActive ? (
              <>
                <Pause className="w-3.5 h-3.5 fill-emerald-850 text-emerald-850" />
                {translate(language, "breathPauseBtn")}
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-white" />
                {translate(language, "breathStartBtn")}
              </>
            )}
          </button>

          {breathActive && (
            <button
              onClick={() => {
                setBreathPhase("Inhale");
                setBreathCount(4);
              }}
              className="p-2 bg-stone-50 hover:bg-stone-100 border border-emerald-100 rounded-full transition-colors cursor-pointer text-[#566573]"
              title={translate(language, "breathResetBtn")}
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

      </div>

    </div>
  );
}
