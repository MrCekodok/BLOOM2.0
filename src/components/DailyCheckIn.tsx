import { useState } from "react";
import { Wind, Cigarette, ArrowRight, Sparkles, AlertCircle, RefreshCw, HandHeart, CheckCircle2, Lock } from "lucide-react";
import { HabitType, LogEntry } from "../types";
import { Language, translate } from "../translations";

interface DailyCheckInProps {
  onLogAdded: (entry: LogEntry) => void;
  currentLogs: LogEntry[];
  language: Language;
  activeUser: string | null;
  currentDateStr: string;
}

export default function DailyCheckIn({ onLogAdded, currentLogs, language, activeUser, currentDateStr }: DailyCheckInProps) {
  const [selectedHabit, setSelectedHabit] = useState<HabitType | null>(null);
  const [step, setStep] = useState<"select" | "ask_consumed" | "ask_reason" | "loading" | "solution">("select");
  const [didConsume, setDidConsume] = useState<boolean | null>(null);
  const [reasonText, setReasonText] = useState("");
  const [generatedSolution, setGeneratedSolution] = useState("");
  const [errorText, setErrorText] = useState("");

  const habitsList = [
    {
      id: "vape" as HabitType,
      title: translate(language, "vape"),
      desc: "",
      icon: Wind,
      emoji: "💨",
      pastelTag: "",
      unloggedClass: "bg-[#1F4E79] border-[#2980B9] text-[#EBF5FB] hover:bg-[#1A4367] hover:border-[#3498DB] shadow-md",
      loggedClass: "bg-[#112F4C] border-2 border-[#1B4F72] text-[#EBF5FB] shadow-lg font-bold",
      circleClass: "border-[#EBF5FB]/30 group-hover:border-[#EBF5FB]",
      tagClass: "bg-[#EBF5FB]/20 text-[#EBF5FB]",
      badgeClass: "bg-[#2980B9]"
    },
    {
      id: "cigarettes" as HabitType,
      title: translate(language, "cigarette"),
      desc: "",
      icon: Cigarette,
      emoji: "🚬",
      pastelTag: "",
      unloggedClass: "bg-[#4D5656] border-[#7F8C8D] text-[#F2F4F4] hover:bg-[#404848] hover:border-[#95A5A6] shadow-md",
      loggedClass: "bg-[#2C3030] border-2 border-[#5D6D7E] text-[#F2F4F4] shadow-lg font-bold",
      circleClass: "border-[#F2F4F4]/30 group-hover:border-[#F2F4F4]",
      tagClass: "bg-[#F2F4F4]/20 text-[#F2F4F4]",
      badgeClass: "bg-[#7F8C8D]"
    }
  ];

  const handleHabitSelect = (habit: HabitType) => {
    setSelectedHabit(habit);
    setReasonText("");
    setErrorText("");
    setDidConsume(null);
    setGeneratedSolution("");
    
    // Check if there is already a log for today.
    const today = currentDateStr;
    const existing = currentLogs.find(l => l.date === today && l.habit === habit);
    
    if (existing) {
      if (existing.consumed) {
        setStep("solution");
        setGeneratedSolution(existing.solution || "");
        setReasonText(existing.reason || "");
      } else {
        setStep("ask_consumed");
        setDidConsume(false);
      }
    } else {
      setStep("ask_consumed");
    }
  };

  const handleConsumedAnswer = (consumed: boolean) => {
    setDidConsume(consumed);
    const today = currentDateStr;
    if (!consumed) {
      // Create clean day log immediately
      const entry: LogEntry = {
        id: `log-${Date.now()}`,
        date: today,
        habit: selectedHabit!,
        consumed: false,
        timestamp: new Date().toISOString(),
      };
      
      onLogAdded(entry);
      setStep("solution"); // It will show positive encouragement screen instead
    } else {
      // Create consumed day log immediately so the calendar turns dark red instantly
      const entry: LogEntry = {
        id: `log-${Date.now()}`,
        date: today,
        habit: selectedHabit!,
        consumed: true,
        reason: "",
        solution: translate(language, "checkInGetSolution"),
        timestamp: new Date().toISOString(),
      };
      
      onLogAdded(entry);
      setStep("ask_reason");
    }
  };

  const submitReason = async () => {
    if (!reasonText.trim()) {
      setErrorText(translate(language, "checkInErrWord"));
      return;
    }
    
    setErrorText("");
    setStep("loading");

    try {
      const response = await fetch("/api/bloom-solution", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          habit: selectedHabit,
          reason: reasonText,
          lang: language
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to consult Bloom expert.");
      }

      const data = await response.json();
      const solutionText = data.solution;
      setGeneratedSolution(solutionText);

      // Save log entry to calendar state
      const today = currentDateStr;
      const entry: LogEntry = {
        id: `log-${Date.now()}`,
        date: today,
        habit: selectedHabit!,
        consumed: true,
        reason: reasonText,
        solution: solutionText,
        timestamp: new Date().toISOString()
      };
      
      onLogAdded(entry);
      setStep("solution");
    } catch (err: any) {
      console.error(err);
      setErrorText(translate(language, "checkInErrServer"));
      setStep("ask_reason");
    }
  };

  // Helper to convert Markdown to basic JSX tags cleanly to avoid npm depend issues
  const parseMarkdown = (text: string) => {
    const lines = text.split("\n");
    return lines.map((line, idx) => {
      // Header level 3
      if (line.startsWith("### ")) {
        return (
          <h4 key={idx} className="text-lg font-serif font-bold text-rose-dark mt-4 mb-2">
            {line.replace("### ", "")}
          </h4>
        );
      }
      // Header level 4
      if (line.startsWith("#### ")) {
        return (
          <h5 key={idx} className="text-base font-bold text-brown-muted mt-3 mb-1">
            {line.replace("#### ", "")}
          </h5>
        );
      }
      // Bullet list items
      if (line.trim().startsWith("* ") || line.trim().startsWith("• ") || line.trim().startsWith("- ")) {
        const cleanContent = line.replace(/^[\s*•-]+/, "").trim();
        // Look for bold elements within bullet
        return (
          <li key={idx} className="ml-4 pl-1 list-disc text-sm text-brown-muted/90 leading-relaxed mb-2.5">
            {renderWithBolds(cleanContent)}
          </li>
        );
      }
      // Regular text or empty lines
      if (!line.trim()) return <div key={idx} className="h-2" />;
      
      return (
        <p key={idx} className="text-sm text-brown-muted/95 leading-relaxed mb-2">
          {renderWithBolds(line)}
        </p>
      );
    });
  };

  const renderWithBolds = (inputText: string) => {
    const parts = inputText.split(/\*\*(.*?)\*\*/g);
    return parts.map((part, i) => {
      if (i % 2 === 1) {
        return <strong key={i} className="font-semibold text-rose-dark">{part}</strong>;
      }
      return part;
    });
  };

  const activeHabitDetails = habitsList.find(h => h.id === selectedHabit);

  return (
    <div id="dailycheckin-card" className="select-none transition-all duration-300 h-full flex flex-col relative justify-start min-h-0 z-10 p-4 sm:p-5">
      
      {/* Account Lock Overlay */}
      {!activeUser && (
        <div className="absolute inset-0 bg-white/95 rounded-[2rem] flex flex-col justify-center items-center text-center p-6 z-40 animate-fade-in select-none">
          <div className="w-16 h-16 rounded-full bg-emerald-100 border border-emerald-200/80 flex items-center justify-center mb-4 shadow-xs">
            <Lock className="w-6 h-6 text-emerald-700 animate-pulse" />
          </div>
          <h3 className="text-lg font-serif font-bold text-[#2C3E50]">
            {language === "ko" ? "🔒 회원님 전용의 회복 기록판" :
             language === "zh" ? "🔒 您专属的恢复仪表盘" :
             language === "ms" ? "🔒 Papan Rekod Pemulihan Peribadi" :
             "🔒 Private Recovery Log"}
          </h3>
          <p className="text-xs text-[#566573]/80 mt-2 max-w-[280px] leading-relaxed font-bold">
            {language === "ko" ? "회복 상태를 기록하고 AI 조언을 받으시려면 상단에서 생성 혹은 로그인을 해주세요." :
             language === "zh" ? "请在上方注册或登录账户，以便记录每日情况并获取智能分析。" :
             language === "ms" ? "Sila daftar atau daftar masuk ke akaun anda di atas untuk merekodkan pemulihan dan mendapatkan nasihat." :
             "Register or sign in to your Bloom account above to start checking in and receiving personalized recovery strategies."}
          </p>
        </div>
      )}
      
      {/* 1. SELECT HABIT STAGE */}
      {step === "select" && (
        <div className="flex flex-col justify-between h-full flex-1 py-1 sm:py-2">
          <h2 className="text-lg sm:text-xl md:text-2xl font-serif font-black text-emerald-950 mb-3 sm:mb-5 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-emerald-700" />
            {translate(language, "checkInTitle")}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 my-auto pt-1 sm:pt-2">
            {habitsList.map((hab) => {
              // Check if already logged today
              const today = currentDateStr;
              const loggedToday = currentLogs.find(l => l.date === today && l.habit === hab.id);

              return (
                <button
                  id={`habit-card-${hab.id}`}
                  key={hab.id}
                  onClick={() => handleHabitSelect(hab.id)}
                  className={`relative group flex flex-col items-center justify-center p-3 sm:p-4 md:p-5 w-full max-w-sm h-24 sm:h-28 md:h-36 lg:h-44 rounded-2xl transition-all duration-300 text-center border cursor-pointer ${
                    loggedToday 
                      ? hab.loggedClass 
                      : hab.unloggedClass
                  }`}
                >
                  <div className={`w-10 h-10 sm:w-12 sm:h-12 md:w-14 md:h-14 lg:w-16 lg:h-16 rounded-full bg-white flex items-center justify-center text-xl sm:text-2xl md:text-3xl shadow-xs transition-transform group-hover:scale-110 border ${hab.circleClass}`}>
                    <span className="filter drop-shadow-sm select-none">{hab.emoji}</span>
                  </div>

                  <div className="mt-1.5 sm:mt-2 md:mt-3">
                    <span className="font-bold text-xs sm:text-sm md:text-base block tracking-tight">
                      {hab.title}
                    </span>
                  </div>

                  {loggedToday && (
                    <div className={`absolute top-2 right-2 sm:top-3 sm:right-3 text-white text-[9px] md:text-xs px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full font-bold ${hab.badgeClass}`}>
                      {loggedToday.consumed ? translate(language, "checkInLoggedLabel") : translate(language, "checkInCleanLabel")}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. ASK IF CONSUMED STAGE */}
      {step === "ask_consumed" && activeHabitDetails && (
        <div className="animate-soft-pulse flex flex-col justify-between h-full flex-1 py-1 sm:py-2">
          <h2 className="text-lg sm:text-2xl md:text-3xl font-serif font-black text-emerald-950 mb-3 sm:mb-6 flex items-center gap-2 sm:gap-3 select-none leading-tight">
            <span className="text-2xl sm:text-3xl md:text-4xl filter drop-shadow-md">{activeHabitDetails.emoji}</span>
            {translate(language, "checkInAskConsumed", { habit: activeHabitDetails.title })}
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4 my-auto">
            {/* Yes, consumed option */}
            <button
              id="confirm-consumed-yes"
              onClick={() => handleConsumedAnswer(true)}
              className="relative group flex flex-col items-center justify-center p-3 sm:p-4 h-24 sm:h-28 md:h-[130px] rounded-xl transition-all duration-300 text-center border cursor-pointer bg-red-50 hover:bg-red-100/90 border-red-200 text-red-700 shadow-md transform hover:scale-102 active:scale-98"
            >
              <div className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 rounded-full bg-white flex items-center justify-center text-lg sm:text-xl md:text-2xl shadow-xs border border-red-200 transition-transform group-hover:scale-110 border-dashed">
                <span className="filter drop-shadow-sm select-none">⚠️</span>
              </div>
              <div className="mt-1 sm:mt-2">
                <span className="font-extrabold text-xs sm:text-sm md:text-base block tracking-tight">
                  {translate(language, "checkInYes")}
                </span>
                <span className="text-[8px] sm:text-[10px] text-red-500 font-bold uppercase tracking-wider block">
                  {language === "ko" ? "기록 및 대처" : language === "zh" ? "记录与应对" : language === "ms" ? "Log & Atasi" : "Log & Cope"}
                </span>
              </div>
            </button>

            {/* No, clean option */}
            <button
              id="confirm-consumed-no"
              onClick={() => handleConsumedAnswer(false)}
              className="relative group flex flex-col items-center justify-center p-3 sm:p-4 h-24 sm:h-28 md:h-[130px] rounded-xl transition-all duration-300 text-center border cursor-pointer bg-emerald-50 hover:bg-emerald-100/90 border-emerald-200 text-emerald-800 shadow-md transform hover:scale-102 active:scale-98"
            >
              <div className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 rounded-full bg-white flex items-center justify-center text-lg sm:text-xl md:text-2xl shadow-xs border border-emerald-200 transition-transform group-hover:scale-110 border-dashed">
                <span className="filter drop-shadow-sm select-none">🌸</span>
              </div>
              <div className="mt-1 sm:mt-2">
                <span className="font-extrabold text-xs sm:text-sm md:text-base block tracking-tight">
                  {translate(language, "checkInNo")}
                </span>
                <span className="text-[8px] sm:text-[10px] text-emerald-600 font-bold uppercase tracking-wider block">
                  {language === "ko" ? "성장 유지" : language === "zh" ? "持续成长" : language === "ms" ? "Kekal Bersih" : "Stay Clean"}
                </span>
              </div>
            </button>
          </div>

          {/* Simple elegantly designed wider back option at bottom */}
          <button
            id="confirm-consumed-back"
            onClick={() => setStep("select")}
            className="w-full relative group flex items-center justify-center gap-2 sm:gap-3 p-2 sm:p-2.5 mt-2 sm:mt-3 rounded-xl transition-all duration-300 border cursor-pointer bg-stone-50 hover:bg-stone-100 border-stone-200 text-stone-500 shadow-xs transform hover:scale-101 active:scale-99"
          >
            <div className="w-8 h-8 sm:w-10 sm:h-10 rounded-full bg-white flex items-center justify-center text-base sm:text-lg shadow-xs border border-stone-100 transition-all group-hover:scale-105">
              <span>↩️</span>
            </div>
            <div className="text-left">
              <span className="font-bold text-xs sm:text-sm block tracking-tight">
                {translate(language, "back")}
              </span>
              <span className="text-[8px] sm:text-[9px] text-stone-400 font-semibold uppercase tracking-wider block">
                {language === "ko" ? "취소하고 돌아가기" : language === "zh" ? "返回选择" : language === "ms" ? "Kembali ke pilihan" : "Go back to habit screen"}
              </span>
            </div>
          </button>
        </div>
      )}

      {/* 3. ASK FOR REASON STAGE */}
      {step === "ask_reason" && activeHabitDetails && (
        <div className="flex flex-col justify-between h-full flex-1 py-2">
          <div>
            <h3 className="text-xl md:text-2xl font-serif font-black text-emerald-950 mb-4 flex items-center gap-2">
              <span className="text-2xl md:text-3xl filter drop-shadow-sm">{activeHabitDetails.emoji}</span>
              {translate(language, "checkInWhatTrigger")}
            </h3>

            <div className="space-y-2">
              <textarea
                id="reason-textarea"
                value={reasonText}
                onChange={(e) => setReasonText(e.target.value)}
                placeholder={translate(language, "checkInTriggerPlaceholder")}
                rows={3}
                maxLength={400}
                className="w-full p-4 rounded-2xl bg-emerald-50/30 border border-[#C8E6C9] text-xs md:text-sm text-[#1E3F20] focus:outline-none focus:ring-2 focus:ring-emerald-700/30 focus:bg-white transition-all resize-none shadow-md min-h-[90px] md:min-h-[110px]"
              />
              
              {errorText && (
                <div className="p-4 bg-emerald-50/55 text-emerald-900 text-sm font-semibold rounded-2xl flex items-center gap-2 border border-emerald-200">
                  <AlertCircle className="w-5 h-5 text-emerald-700" />
                  <span>{errorText}</span>
                </div>
              )}
            </div>
          </div>

          <div className="flex justify-between items-center pt-3 mt-auto">
            <button
              onClick={() => setStep("ask_consumed")}
              className="text-xs text-emerald-800 hover:text-[#1E3F20] hover:underline cursor-pointer font-bold flex items-center gap-1"
            >
              <span>↩️</span> {translate(language, "checkInBackOptions")}
            </button>
            
            <button
              id="submit-reason-btn"
              onClick={submitReason}
              className="py-2.5 px-5 rounded-full bg-emerald-700 text-white font-black text-xs tracking-wider uppercase flex items-center gap-2 shadow-md hover:bg-emerald-850 cursor-pointer hover:scale-102 active:scale-98 transition-all border-none"
            >
              {translate(language, "checkInGetSolution")} <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* 4. LOADING STAGE */}
      {step === "loading" && (
        <div className="flex flex-col justify-center items-center text-center h-full flex-1 py-12">
          <div className="w-20 h-20 border-8 border-emerald-100 border-t-emerald-700 rounded-full animate-spin mb-6"></div>
          
          <h4 className="text-2xl md:text-3xl font-serif font-black text-emerald-950 flex items-center justify-center gap-2 leading-tight">
            {translate(language, "checkInReflecting")} <span className="animate-bounce">🌸</span>
          </h4>
          <p className="text-sm md:text-base text-emerald-800/90 mt-3 font-semibold select-text max-w-sm leading-relaxed">
            {translate(language, "checkInReflectingDesc")}
          </p>
        </div>
      )}

      {/* 5. SOLUTION DISPLAY / POSITIVE REINFORCEMENT */}
      {step === "solution" && activeHabitDetails && (
        <div className="animate-soft-pulse flex flex-col justify-between h-full flex-1 py-1 sm:py-2">
          
          {/* If they logged: DID NOT CONSUME TODAY */}
          {didConsume === false ? (
            <div className="text-center py-2 sm:py-4 max-w-md mx-auto my-auto flex flex-col justify-center items-center">
              <span className="text-4xl sm:text-6xl md:text-7xl block animate-bounce mb-2 sm:mb-4 filter drop-shadow-sm select-none">🎉</span>
               
              <h3 className="text-lg sm:text-2xl md:text-3xl font-serif font-black text-emerald-950 leading-tight">
                {translate(language, "checkInBloomedTitle")}
              </h3>
              
              <p className="text-xs sm:text-sm md:text-base text-emerald-800 mt-1.5 sm:mt-3 leading-relaxed font-semibold select-text">
                {translate(language, "checkInBloomedDesc", { habit: activeHabitDetails.title })}
              </p>

              <div className="mt-4 sm:mt-6 p-4 sm:p-5 bg-emerald-50/80 rounded-[1.5rem] border border-emerald-200 text-left text-emerald-900 text-xs sm:text-sm flex gap-3 sm:gap-4 shadow-sm">
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5 text-emerald-700" />
                <div>
                  <span className="font-extrabold block text-emerald-700 text-sm sm:text-base mb-0.5 sm:mb-1">{translate(language, "checkInLoggedMilestone")}</span>
                  <span className="font-medium text-emerald-950 text-xs sm:text-sm">{translate(language, "checkInLoggedMilestoneDesc")}</span>
                </div>
              </div>

              <div className="flex justify-center gap-3 mt-4 sm:mt-6 w-full">
                <button
                  id="log-another-button"
                  onClick={() => setStep("select")}
                  className="w-full py-2.5 sm:py-3.5 px-5 sm:px-6 rounded-full bg-white hover:bg-emerald-50 text-emerald-800 border border-emerald-200 font-black text-xs sm:text-sm cursor-pointer transition-all shadow-xs hover:scale-102 active:scale-98"
                >
                  {translate(language, "checkInLogAnother")}
                </button>
              </div>
            </div>
          ) : (
            /* If they logged: CONSUMED and got solutions */
            <div className="space-y-3 sm:space-y-4 flex flex-col justify-between h-full flex-1">
              <div className="p-4 sm:p-5 bg-emerald-50/40 rounded-[1.5rem] border border-emerald-100 flex-1 flex flex-col justify-between overflow-y-auto max-h-[180px] sm:max-h-[250px] md:max-h-[350px] lg:max-h-[420px]">
                <div>
                  <div className="flex justify-between items-center pb-2.5 border-b border-emerald-100 mb-3 text-[10px] sm:text-xs md:text-sm text-emerald-900">
                    <span className="uppercase tracking-wider font-extrabold text-emerald-700 flex items-center gap-1 select-none">
                      🌱 {translate(language, "checkInCatalyst", { habit: activeHabitDetails.title })}
                    </span>
                    <span className="italic block max-w-[150px] sm:max-w-[200px] text-right truncate select-text font-bold text-emerald-850">
                      " {reasonText} "
                    </span>
                  </div>

                  <div className="solution-markdown select-text prose max-w-none text-xs sm:text-sm">
                    {parseMarkdown(generatedSolution)}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-stone-100">
                <p className="text-[10px] sm:text-xs text-emerald-800/80 font-bold select-none">
                  {translate(language, "checkInTipCopy")}
                </p>

                <button
                  id="checkin-reset-btn"
                  onClick={() => setStep("select")}
                  className="py-2.5 px-4 sm:py-3 sm:px-6 rounded-full bg-emerald-700 text-white font-black text-xs sm:text-sm flex items-center gap-2 hover:bg-emerald-850 cursor-pointer shadow-md transition-all hover:scale-102 active:scale-98 border-none"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> {translate(language, "checkInLogAnotherShort")}
                </button>
              </div>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
