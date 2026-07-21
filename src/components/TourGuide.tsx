import { useState, useEffect, useRef } from "react";
import { Sparkles, ChevronRight, ChevronLeft, HelpCircle, X, Heart, Globe, Check } from "lucide-react";
import { Language, translate } from "../translations";

interface TourStep {
  title: string;
  content: string;
  selector: string | null;
  placement: "center" | "bottom" | "top" | "side";
  actionHint?: string;
}

interface TourGuideProps {
  onDismiss?: () => void;
  manualTrigger?: boolean;
  language: Language;
  onLanguageSelect: (lang: Language) => void;
}

export default function TourGuide({ onDismiss, manualTrigger, language, onLanguageSelect }: TourGuideProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const [showLanguageSelect, setShowLanguageSelect] = useState(false);

  const [highlightCoords, setHighlightCoords] = useState<{
    top: number;
    left: number;
    width: number;
    height: number;
  } | null>(null);

  const resizeTimerRef = useRef<number | null>(null);

  // Generate localized steps
  const TOUR_STEPS: TourStep[] = [
    {
      title: translate(language, "tourStep1Title"),
      content: translate(language, "tourStep1Content"),
      selector: null,
      placement: "center",
      actionHint: translate(language, "tourStep1Hint")
    },
    {
      title: translate(language, "tourStep2Title"),
      content: translate(language, "tourStep2Content"),
      selector: "#avatar-trigger-btn",
      placement: "bottom",
      actionHint: translate(language, "tourStep2Hint")
    },
    {
      title: translate(language, "tourStep3Title"),
      content: translate(language, "tourStep3Content"),
      selector: "#dailycheckin-card",
      placement: "side",
      actionHint: translate(language, "tourStep3Hint")
    },
    {
      title: translate(language, "tourStep4Title"),
      content: translate(language, "tourStep4Content"),
      selector: "#streakcalendar-card",
      placement: "side",
      actionHint: translate(language, "tourStep4Hint")
    },
    {
      title: translate(language, "tourStep5Title"),
      content: translate(language, "tourStep5Content"),
      selector: null,
      placement: "center",
      actionHint: translate(language, "tourStep5Hint")
    }
  ];

  // Trigger automatically on first visit or manually when requested
  useEffect(() => {
    const tourCompleted = localStorage.getItem("bloom_tour_completed_v3");
    const langSelectedSign = localStorage.getItem("bloom_language_selected_v4");

    if (!langSelectedSign || !tourCompleted || manualTrigger) {
      setIsOpen(true);
      if (!langSelectedSign) {
        setShowLanguageSelect(true);
      } else {
        setShowLanguageSelect(false);
        setCurrentStep(0);
      }
    }
  }, [manualTrigger]);

  const updateHighlightPosition = () => {
    if (showLanguageSelect) {
      setHighlightCoords(null);
      return;
    }

    const step = TOUR_STEPS[currentStep];
    if (!step || !step.selector) {
      setHighlightCoords(null);
      return;
    }

    const element = document.querySelector(step.selector);
    if (element) {
      const rect = element.getBoundingClientRect();
      const scrollY = window.scrollY || window.pageYOffset;
      const scrollX = window.scrollX || window.pageXOffset;

      setHighlightCoords({
        top: rect.top + scrollY,
        left: rect.left + scrollX,
        width: rect.width,
        height: rect.height,
      });

      element.scrollIntoView({ behavior: "smooth", block: "center" });
    } else {
      setHighlightCoords(null);
    }
  };

  useEffect(() => {
    if (isOpen) {
      const timer = setTimeout(() => {
        updateHighlightPosition();
      }, 150);

      const handleResize = () => {
        if (resizeTimerRef.current) {
          window.cancelAnimationFrame(resizeTimerRef.current);
        }
        resizeTimerRef.current = window.requestAnimationFrame(() => {
          updateHighlightPosition();
        });
      };

      window.addEventListener("resize", handleResize);
      window.addEventListener("scroll", handleResize);

      return () => {
        clearTimeout(timer);
        window.removeEventListener("resize", handleResize);
        window.removeEventListener("scroll", handleResize);
      };
    }
  }, [currentStep, isOpen, showLanguageSelect]);

  if (!isOpen) {
    return (
      <button
        onClick={() => {
          setIsOpen(true);
          setShowLanguageSelect(true);
        }}
        className="fixed bottom-4 right-4 z-[40] flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-[#E8F8F5] border border-[#EBDEF0] text-[#8E44AD] text-[11px] font-bold uppercase tracking-wider rounded-xl shadow-md cursor-pointer transition-all hover:scale-105 active:scale-95"
      >
        <Globe className="w-4 h-4 text-[#8E44AD] animate-pulse" />
        Language / Tour Guide
      </button>
    );
  }

  const handleNext = () => {
    if (currentStep < TOUR_STEPS.length - 1) {
      setCurrentStep(prev => prev + 1);
    } else {
      handleClose();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleClose = () => {
    setIsOpen(false);
    setShowLanguageSelect(false);
    localStorage.setItem("bloom_tour_completed_v3", "completed");
    if (onDismiss) onDismiss();
  };

  const selectLanguageOption = (lang: Language) => {
    onLanguageSelect(lang);
  };

  const confirmLanguageChoice = () => {
    localStorage.setItem("bloom_language_selected_v4", "yes");
    setShowLanguageSelect(false);
    setCurrentStep(0);
  };

  return (
    <>
      {/* 1. Backdrop */}
      <div 
        className="fixed inset-0 bg-stone-900/40 backdrop-blur-[2px] z-[49] transition-opacity duration-300"
        onClick={handleClose}
      />

      {/* 2. Spotlight spotlight helper */}
      {highlightCoords && (
        <div 
          className="absolute z-[49] pointer-events-none rounded-2xl border-2 border-[#8E44AD] ring-[999px] ring-stone-900/40 animate-pulse transition-all duration-300"
          style={{
            top: `${highlightCoords.top - 8}px`,
            left: `${highlightCoords.left - 8}px`,
            width: `${highlightCoords.width + 16}px`,
            height: `${highlightCoords.height + 16}px`,
          }}
        />
      )}

      {/* 3. Main Modal Tooltip */}
      <div 
        className="fixed z-[50] bottom-6 left-4 right-4 md:bottom-auto md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2 md:max-w-md w-auto select-none bg-white rounded-[2rem] p-6 shadow-2xl border-2 border-[#EBDEF0] animate-fadeIn"
      >
        <button 
          onClick={handleClose}
          className="absolute top-4 right-4 text-[#566573] hover:text-[#2C3E50] p-1.5 hover:bg-[#E8F8F5] rounded-full transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {showLanguageSelect ? (
          /* OPTIONAL LANGUAGE SELECTION BEFORE THE TOUR GUIDE STAGES */
          <div className="space-y-4">
            <h4 className="text-xl font-serif font-extrabold text-[#2C3E50] flex items-center justify-center gap-1.5 text-center mt-2">
              <Sparkles className="w-5 h-5 text-[#8E44AD] animate-bounce" />
              {translate(language, "langWelcomeTitle")}
            </h4>

            <div className="pt-1">
              <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500 block mb-2 text-center">
                {translate(language, "langPrompt")}
              </span>

              {/* Language Selector buttons list */}
              <div className="space-y-2">
                {/* English button */}
                <button
                  type="button"
                  onClick={() => selectLanguageOption("en")}
                  className={`w-full text-left py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-between border cursor-pointer transition-all duration-300 ${
                    language === "en"
                      ? "bg-purple-50/70 border-2 border-[#8E44AD] text-[#2C3E50]"
                      : "bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className="text-sm">🇬🇧</span> English / English
                  </span>
                  {language === "en" && <Check className="w-4 h-4 text-[#8E44AD]" />}
                </button>

                {/* Korean button */}
                <button
                  type="button"
                  onClick={() => selectLanguageOption("ko")}
                  className={`w-full text-left py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-between border cursor-pointer transition-all duration-300 ${
                    language === "ko"
                      ? "bg-purple-50/70 border-2 border-[#8E44AD] text-[#2C3E50]"
                      : "bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className="text-sm">🇰🇷</span> 한국어 / Korean
                  </span>
                  {language === "ko" && <Check className="w-4 h-4 text-[#8E44AD]" />}
                </button>

                {/* Bahasa Melayu button */}
                <button
                  type="button"
                  onClick={() => selectLanguageOption("ms")}
                  className={`w-full text-left py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-between border cursor-pointer transition-all duration-300 ${
                    language === "ms"
                      ? "bg-purple-50/70 border-2 border-[#8E44AD] text-[#2C3E50]"
                      : "bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className="text-sm">🇲🇾</span> Bahasa Melayu / Malay
                  </span>
                  {language === "ms" && <Check className="w-4 h-4 text-[#8E44AD]" />}
                </button>

                {/* Chinese button */}
                <button
                  type="button"
                  onClick={() => selectLanguageOption("zh")}
                  className={`w-full text-left py-2.5 px-4 rounded-xl text-xs font-bold flex items-center justify-between border cursor-pointer transition-all duration-300 ${
                    language === "zh"
                      ? "bg-purple-50/70 border-2 border-[#8E44AD] text-[#2C3E50]"
                      : "bg-stone-50 border-stone-200 text-stone-600 hover:bg-stone-100"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className="text-sm">🇨🇳</span> 简体中文 / Simplified Chinese
                  </span>
                  {language === "zh" && <Check className="w-4 h-4 text-[#8E44AD]" />}
                </button>
              </div>
            </div>

            {/* Footer controls for Language step */}
            <div className="flex justify-between items-center border-t border-stone-100 pt-4 mt-2">
              <button
                type="button"
                onClick={() => {
                  onLanguageSelect("en");
                  confirmLanguageChoice();
                }}
                className="text-xs font-bold text-stone-500 hover:text-stone-800 transition-colors cursor-pointer"
              >
                {translate(language, "langSkipBtn")}
              </button>

              <button
                type="button"
                onClick={confirmLanguageChoice}
                className="py-2 px-5 bg-[#8E44AD] hover:bg-[#5B2C6F] text-white font-extrabold text-xs rounded-full cursor-pointer transition-all shadow-xs active:scale-95"
              >
                Continue ➜
              </button>
            </div>
          </div>
        ) : (
          /* STANDARD TOUR GUIDE STAGES */
          <>
            {/* Small Progress Dots */}
            <div className="flex justify-between items-center mb-4">
              <div className="flex gap-1">
                {TOUR_STEPS.map((_, i) => (
                  <span 
                    key={i} 
                    className={`w-4 h-1.5 rounded-full transition-all duration-300 ${
                      i === currentStep ? "bg-[#8E44AD] w-6" : "bg-[#EBDEF0]/40"
                    }`}
                  />
                ))}
              </div>
              <span className="text-[10px] uppercase font-extrabold tracking-widest text-[#566573]/70">
                Step {currentStep + 1} of {TOUR_STEPS.length}
              </span>
            </div>

            {/* Header Title */}
            <h4 className="text-lg font-serif font-bold text-[#2C3E50] mb-2.5 flex items-center gap-1.5 pr-6">
              <Sparkles className="w-5 h-5 text-[#8E44AD]" />
              {TOUR_STEPS[currentStep]?.title || ""}
            </h4>

            {/* Content body description */}
            {currentStep === 0 ? (
              <div className="space-y-4 mb-5">
                {/* Visual Illustration */}
                <div className="flex flex-col items-center justify-center py-4 bg-gradient-to-b from-purple-50/50 to-emerald-50/40 rounded-2xl border border-[#EBDEF0] overflow-hidden relative group">
                  {/* Glowing background circles for the illustration */}
                  <div className="absolute w-24 h-24 rounded-full bg-[#E8F8F5]/60 blur-xl animate-pulse" />
                  <div className="absolute w-16 h-16 rounded-full bg-[#F4ECF7]/50 blur-lg -bottom-2 -right-2" />
                  
                  {/* Highly polished SVG Plant Onboarding Illustration */}
                  <svg 
                    viewBox="0 0 100 100" 
                    className="w-24 h-24 drop-shadow-md select-none relative z-10 animate-bounce [animation-duration:3s]"
                  >
                    {/* Pot */}
                    <path d="M35,75 L65,75 A5,5 0 0,0 70,70 L73,58 L27,58 L30,70 A5,5 0 0,0 35,75 Z" fill="#D35400" />
                    <rect x="25" y="52" width="50" height="6" rx="3" fill="#E67E22" />
                    
                    {/* Soil */}
                    <ellipse cx="50" cy="52" rx="22" ry="3" fill="#5c3a21" />
                    
                    {/* Main Stem with smooth curve */}
                    <path d="M50,52 Q48,35 50,18" stroke="#27AE60" strokeWidth="4" strokeLinecap="round" fill="none" />
                    
                    {/* Glowing face details on the plant pot */}
                    <circle cx="43" cy="65" r="1.5" fill="#2C3E50" />
                    <circle cx="57" cy="65" r="1.5" fill="#2C3E50" />
                    <path d="M47,67 Q50,69 53,67" stroke="#2C3E50" strokeWidth="1" strokeLinecap="round" fill="none" />
                    {/* Cheeks */}
                    <circle cx="41" cy="66" r="1.5" fill="#f1948a" />
                    <circle cx="59" cy="66" r="1.5" fill="#f1948a" />
                    
                    {/* Left Leaf */}
                    <path d="M49,38 C40,36 34,42 41,47 C48,52 49,44 49,38" fill="#2ECC71" />
                    
                    {/* Right Leaf */}
                    <path d="M51,32 C60,30 66,36 59,41 C52,46 51,38 51,32" fill="#2ECC71" />
                    
                    {/* Top Flower / Bud blooming */}
                    <g className="animate-pulse">
                      <circle cx="50" cy="18" r="5" fill="#E8F8F5" stroke="#27AE60" strokeWidth="1.5" />
                      {/* Petals */}
                      <circle cx="45" cy="15" r="3" fill="#D7BDE2" />
                      <circle cx="55" cy="15" r="3" fill="#D7BDE2" />
                      <circle cx="45" cy="21" r="3" fill="#D7BDE2" />
                      <circle cx="55" cy="21" r="3" fill="#D7BDE2" />
                      <circle cx="50" cy="13" r="3" fill="#E8F8F5" />
                      <circle cx="50" cy="18" r="2.5" fill="#F4D03F" />
                    </g>
                    
                    {/* Sparkles / Heart popping */}
                    <path 
                      className="animate-ping [animation-duration:2s]" 
                      d="M20,25 Q23,20 26,25 Q29,20 32,25 C32,30 26,34 26,34 C26,34 20,30 20,25 Z" 
                      fill="#E74C3C" 
                      style={{ transformOrigin: 'center', transform: 'scale(0.5) translate(20px, 10px)' }}
                    />
                    <path 
                      className="animate-ping [animation-duration:2.5s]" 
                      d="M72,22 Q75,17 78,22 Q81,17 84,22 C84,27 78,31 78,31 C78,31 72,27 72,22 Z" 
                      fill="#8E44AD" 
                      style={{ transformOrigin: 'center', transform: 'scale(0.4) translate(65px, -10px)' }}
                    />
                  </svg>
                  
                  {/* Slogan */}
                  <span className="text-[10px] text-[#8E44AD] font-mono mt-2 font-bold tracking-widest uppercase animate-pulse">
                    Growing Clean • Feel Better 🌱
                  </span>
                </div>

                {/* Shorter, highly digestible text rendering with custom bullet symbols */}
                <div className="text-xs text-[#566573] leading-relaxed font-semibold space-y-2.5 pb-1">
                  {TOUR_STEPS[currentStep].content.split("\n\n").map((para, pIdx) => {
                    if (para.includes("•")) {
                      return (
                        <div key={pIdx} className="space-y-2 pl-3 py-1 border-l-2 border-[#EBDEF0]/70">
                          {para.split("\n").map((bullet, bIdx) => {
                            if (bullet.trim().startsWith("•")) {
                              const iconMatch = bullet.match(/•\s*([\uD800-\uDBFF][\uDC00-\uDFFF]|\S)\s*(.*)/);
                              const emoji = iconMatch ? iconMatch[1] : "🌸";
                              const desc = iconMatch ? iconMatch[2] : bullet.replace("•", "");
                              return (
                                <div key={bIdx} className="flex items-start gap-2.5 text-stone-700 font-medium">
                                  <span className="text-sm shrink-0">{emoji}</span>
                                  <span>{desc}</span>
                                </div>
                              );
                            }
                            return <p key={bIdx} className="text-stone-600 font-medium">{bullet}</p>;
                          })}
                        </div>
                      );
                    }
                    return <p key={pIdx} className="text-[#2C3E50] font-bold">{para}</p>;
                  })}
                </div>
              </div>
            ) : (
              <div className="text-xs text-[#566573] leading-relaxed mb-5 font-medium">
                {TOUR_STEPS[currentStep]?.content || ""}
              </div>
            )}

            {/* Context interaction level block */}
            {TOUR_STEPS[currentStep]?.actionHint && (
              <div className="mb-5 p-3.5 bg-[#E8F8F5] rounded-xl border border-[#D1F2EB] flex items-center gap-2 text-[11px] font-bold text-[#5B2C6F]">
                <Heart className="w-4 h-4 text-[#8E44AD]" />
                <span>{TOUR_STEPS[currentStep]?.actionHint || ""}</span>
              </div>
            )}

            {/* Footer controls action bar */}
            <div className="flex justify-between items-center border-t border-[#E8F8F5] pt-4">
              <button
                onClick={handleClose}
                className="text-xs font-bold text-[#566573] hover:text-[#2C3E50] px-3 py-1.5 rounded-full hover:bg-stone-50 transition-colors cursor-pointer"
              >
                {translate(language, "skip")}
              </button>

              <div className="flex gap-2">
                {currentStep > 0 && (
                  <button
                    onClick={handleBack}
                    className="flex items-center gap-1 text-xs font-bold text-[#2C3E50] border border-[#EBDEF0] bg-white hover:bg-[#E8F8F5] px-3 py-1.5 rounded-full cursor-pointer transition-all active:scale-95"
                  >
                    <ChevronLeft className="w-4 h-4" />
                    {translate(language, "back")}
                  </button>
                )}

                <button
                  onClick={handleNext}
                  className="flex items-center gap-1 text-xs font-bold text-white bg-[#8E44AD] hover:bg-[#5B2C6F] px-4 py-1.5 rounded-full cursor-pointer transition-all active:scale-95 shadow-sm"
                >
                  {currentStep === TOUR_STEPS.length - 1 ? translate(language, "finish") : translate(language, "next")}
                  {currentStep < TOUR_STEPS.length - 1 && <ChevronRight className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </>
  );
}
