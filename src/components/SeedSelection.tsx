import { useState } from "react";
import { motion } from "motion/react";
import { Language } from "../translations";
import { Leaf, ArrowRight } from "lucide-react";

interface SeedOption {
  id: "strawberry" | "grape" | "tomato" | "mango" | "lemon" | "pear";
  emoji: string;
  seedEmoji: string;
  colorClass: string;
  bgClass: string;
  borderClass: string;
  glowClass: string;
  names: Record<Language, string>;
  tags: Record<Language, string>;
}

const SEED_OPTIONS: SeedOption[] = [
  {
    id: "strawberry",
    emoji: "🍓",
    seedEmoji: "🍓",
    colorClass: "text-red-600",
    bgClass: "bg-red-50/70",
    borderClass: "border-red-200",
    glowClass: "shadow-red-100",
    names: {
      en: "Strawberry Seeds",
      ms: "Biji Stroberi",
      zh: "草莓种子",
      ko: "딸기 씨앗",
    },
    tags: {
      en: "Sweetness & Patience",
      ms: "Kemanisan & Kesabaran",
      zh: "甜蜜与耐心",
      ko: "달콤함과 인내심",
    }
  },
  {
    id: "grape",
    emoji: "🍇",
    seedEmoji: "🍇",
    colorClass: "text-purple-600",
    bgClass: "bg-purple-50/70",
    borderClass: "border-purple-200",
    glowClass: "shadow-purple-100",
    names: {
      en: "Grape Seeds",
      ms: "Biji Anggur",
      zh: "葡萄种子",
      ko: "포도 씨앗",
    },
    tags: {
      en: "Connection & Resilience",
      ms: "Hubungan & Ketahanan",
      zh: "联结与坚韧",
      ko: "유대감과 강인함",
    }
  },
  {
    id: "tomato",
    emoji: "🍅",
    seedEmoji: "🍅",
    colorClass: "text-emerald-700",
    bgClass: "bg-emerald-50/60",
    borderClass: "border-emerald-200",
    glowClass: "shadow-emerald-100",
    names: {
      en: "Tomato Seeds",
      ms: "Biji Tomato",
      zh: "番茄种子",
      ko: "토마토 씨앗",
    },
    tags: {
      en: "Warmth & Steady Growth",
      ms: "Kehangatan & Kemajuan",
      zh: "温暖与稳步成长",
      ko: "따뜻함과 꾸준한 성장",
    }
  },
  {
    id: "mango",
    emoji: "🥭",
    seedEmoji: "🥭",
    colorClass: "text-amber-600",
    bgClass: "bg-amber-50/70",
    borderClass: "border-amber-200",
    glowClass: "shadow-amber-100",
    names: {
      en: "Mango Seeds",
      ms: "Biji Mangga",
      zh: "芒果种子",
      ko: "망고 씨앗",
    },
    tags: {
      en: "Nobility & Deep Roots",
      ms: "Kemuliaan & Akar Mendalam",
      zh: "高贵与深固根基",
      ko: "고귀함과 깊은 뿌리",
    }
  },
  {
    id: "lemon",
    emoji: "🍋",
    seedEmoji: "🍋",
    colorClass: "text-yellow-600",
    bgClass: "bg-yellow-50/70",
    borderClass: "border-yellow-200",
    glowClass: "shadow-yellow-100",
    names: {
      en: "Lemon Seeds",
      ms: "Biji Lemon",
      zh: "柠檬种子",
      ko: "레몬 씨앗",
    },
    tags: {
      en: "Zest & Fresh Energy",
      ms: "Tenaga Segar & Semangat",
      zh: "活力与清新能量",
      ko: "상큼함과 신선한 에너지",
    }
  },
  {
    id: "pear",
    emoji: "🍐",
    seedEmoji: "🍐",
    colorClass: "text-green-700",
    bgClass: "bg-green-50/60",
    borderClass: "border-green-200",
    glowClass: "shadow-green-100",
    names: {
      en: "Pear Seeds",
      ms: "Biji Pir",
      zh: "梨子种子",
      ko: "배 씨앗",
    },
    tags: {
      en: "Peace & Pure Grace",
      ms: "Kedamaian & Keanggunan",
      zh: "宁静与纯洁优雅",
      ko: "평온함과 순수한 품격",
    }
  }
];

interface SeedSelectionProps {
  onSelectSeed: (seed: string) => void;
  language: Language;
}

export default function SeedSelection({ onSelectSeed, language }: SeedSelectionProps) {
  const [selectedId, setSelectedId] = useState<"strawberry" | "grape" | "tomato" | "mango" | "lemon" | "pear">("tomato");

  const getTitle = () => {
    switch (language) {
      case "ko": return "Select Your Companion Seed";
      case "zh": return "Select Your Companion Seed";
      case "ms": return "Select Your Companion Seed";
      default: return "Select Your Companion Seed";
    }
  };

  const getBtnText = () => {
    switch (language) {
      case "ko": return "Plant Seed & Start 🌸";
      case "zh": return "Plant Seed & Start 🌸";
      case "ms": return "Plant Seed & Start 🌸";
      default: return "Plant Seed & Start 🌸";
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="bg-white/85 backdrop-blur-md rounded-[2.5rem] p-6 sm:p-8 border border-white/55 shadow-2xl max-w-2xl mx-auto w-full relative z-10 select-none"
    >
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center">
          <Leaf className="w-5 h-5 text-emerald-700 animate-bounce" />
        </div>
        <div>
          <h2 className="text-xl sm:text-2xl font-serif font-black text-emerald-950 flex items-center gap-1.5">
            {getTitle()}
          </h2>
        </div>
      </div>

      {/* Grid of seeds */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
        {SEED_OPTIONS.map((opt) => {
          const isSelected = selectedId === opt.id;
          return (
            <button
              key={opt.id}
              onClick={() => setSelectedId(opt.id)}
              className={`w-full text-left p-4.5 rounded-2xl border transition-all duration-300 relative cursor-pointer flex gap-4 items-center ${
                isSelected
                  ? `bg-white border-2 ${opt.borderClass} shadow-lg ${opt.glowClass} scale-[1.02]`
                  : "bg-stone-50/40 hover:bg-stone-100/30 border-stone-200/60"
              }`}
            >
              {/* Seed / Icon container */}
              <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-3xl shrink-0 ${opt.bgClass} border border-white/40 shadow-xs`}>
                <motion.span
                  animate={isSelected ? { scale: [1, 1.15, 1], rotate: [0, 10, -10, 0] } : {}}
                  transition={{ repeat: isSelected ? Infinity : 0, duration: 2, repeatDelay: 1 }}
                >
                  {opt.emoji}
                </motion.span>
              </div>

              {/* Text content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="font-serif font-black text-sm text-emerald-950 truncate">
                    {opt.names[language]}
                  </span>
                  {isSelected && (
                    <span className="w-2.5 h-2.5 bg-emerald-700 rounded-full animate-ping shrink-0" />
                  )}
                </div>
                <div className={`text-[10px] font-black uppercase tracking-wider mt-0.5 ${opt.colorClass}`}>
                  {opt.tags[language]}
                </div>
              </div>
            </button>
          );
        })}
      </div>

      {/* Plant/Action Button */}
      <div className="flex justify-end pt-2 border-t border-emerald-100/60">
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={() => onSelectSeed(selectedId)}
          className="px-6 py-3.5 bg-emerald-700 hover:bg-emerald-850 text-white font-black text-xs rounded-full flex items-center gap-2 transition-all cursor-pointer shadow-md shadow-emerald-700/10 border-none uppercase tracking-wider"
        >
          {getBtnText()} <ArrowRight className="w-4 h-4" />
        </motion.button>
      </div>
    </motion.div>
  );
}
