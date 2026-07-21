import { useState } from "react";
import { motion } from "motion/react";
import { LogEntry } from "../types";
import { Language } from "../translations";
import { Flame, Info, Sparkles } from "lucide-react";

interface FlowerPotProps {
  logs: LogEntry[];
  currentDateStr: string;
  language: Language;
  seedType?: string;
}

const GLITTER_PARTICLES = [
  { id: 1, left: "28.1%", top: "18.4%", color: "#FFF2CC", size: 5 },
  { id: 2, left: "40.6%", top: "13.2%", color: "#FFFFFF", size: 4 },
  { id: 3, left: "56.3%", top: "10.5%", color: "#FAD7A0", size: 6 },
  { id: 4, left: "71.9%", top: "19.7%", color: "#FFFFFF", size: 5 },
  { id: 5, left: "31.3%", top: "31.6%", color: "#FFFFFF", size: 4 },
  { id: 6, left: "68.8%", top: "28.9%", color: "#FAD7A0", size: 5 },
  { id: 7, left: "43.8%", top: "21.1%", color: "#FAD7A0", size: 6 },
  { id: 8, left: "54.7%", top: "23.7%", color: "#FFFFFF", size: 4 },
  { id: 9, left: "34.4%", top: "39.5%", color: "#FFF2CC", size: 5 },
  { id: 10, left: "62.5%", top: "36.8%", color: "#FFFFFF", size: 4 },
  { id: 11, left: "46.9%", top: "34.2%", color: "#FFFFFF", size: 5 },
  { id: 12, left: "51.6%", top: "15.8%", color: "#FAD7A0", size: 4 },
];

const BUTTERFLY_1_PATH = {
  left: ["6.2%", "18.7%", "31.2%", "42.1%", "42.1%", "42.1%", "50.0%", "62.5%", "71.8%", "71.8%", "71.8%", "56.2%", "34.3%", "15.6%", "6.2%"],
  top: ["15.7%", "21.0%", "23.6%", "27.6%", "27.6%", "27.6%", "21.0%", "17.1%", "22.3%", "22.3%", "22.3%", "31.5%", "36.8%", "28.9%", "15.7%"],
  rotate: [15, 25, 10, -5, -5, -5, 30, 15, -10, -10, -10, 45, -20, -35, 15]
};

const BUTTERFLY_2_PATH = {
  left: ["87.5%", "71.8%", "57.8%", "54.6%", "54.6%", "54.6%", "40.6%", "28.1%", "18.7%", "18.7%", "18.7%", "37.5%", "59.3%", "78.1%", "87.5%"],
  top: ["18.4%", "23.6%", "28.9%", "27.6%", "27.6%", "27.6%", "19.7%", "15.7%", "25.0%", "25.0%", "25.0%", "34.2%", "39.4%", "28.9%", "18.4%"],
  rotate: [-10, -25, 0, 5, 5, 5, -20, -15, 30, 30, 30, -45, 15, 10, -10]
};

function Butterfly({ path, color, delay }: { path: typeof BUTTERFLY_1_PATH; color: string; delay: number }) {
  return (
    <motion.div
      animate={{
        left: path.left,
        top: path.top,
        rotate: path.rotate,
      }}
      transition={{
        duration: 25,
        repeat: Infinity,
        ease: "easeInOut",
        delay: delay,
      }}
      className="absolute pointer-events-none z-30"
      style={{ width: 22, height: 22 }}
    >
      <div className="relative w-full h-full flex items-center justify-center">
        {/* Left Wing */}
        <motion.div
          animate={{ rotateY: [0, 75, 0] }}
          transition={{ duration: 0.35, repeat: Infinity, ease: "easeInOut" }}
          className="absolute right-[11px] w-[9px] h-[11px] rounded-l-full origin-right"
          style={{ backgroundColor: color, border: "0.5px solid #1C2833" }}
        />
        {/* Right Wing */}
        <motion.div
          animate={{ rotateY: [0, 75, 0] }}
          transition={{ duration: 0.35, repeat: Infinity, ease: "easeInOut" }}
          className="absolute left-[11px] w-[9px] h-[11px] rounded-r-full origin-left"
          style={{ backgroundColor: color, border: "0.5px solid #1C2833" }}
        />
        {/* Body */}
        <div className="absolute w-[1.5px] h-[12px] bg-slate-800 rounded-full" />
      </div>
    </motion.div>
  );
}

interface StageDetail {
  title: Record<Language, string>;
  desc: Record<Language, string>;
}

const STAGES_DETAILS: Record<number, { new: StageDetail; broken: StageDetail } | StageDetail> = {
  0: {
    new: {
      title: {
        en: "Freshly Planted Seed",
        ms: "Biji Benih Baru Ditanam",
        zh: "刚播下的种子",
        ko: "방금 심은 씨앗",
      },
      desc: {
        en: "Your seed is sleeping in cozy warm soil. Checking in clean tomorrow will water it and help it germinate!",
        ms: "Biji benih anda sedang tidur di tanah hangat yang selesa. Daftar masuk bersih esok untuk menyiram dan membantunya bercambah!",
        zh: "您的种子正在温暖舒适的泥土中沉睡。明天的健康打卡将会灌溉它，帮助它顺利萌芽！",
        ko: "당신의 씨앗이 따뜻하고 포근한 흙 속에서 잠을 자고 있습니다. 내일 클린 일지를 기록해 물을 주면 싹이 트기 시작할 거예요!",
      }
    },
    broken: {
      title: {
        en: "Dormant / Resting",
        ms: "Dorman / Berehat",
        zh: "休眠的种子",
        ko: "잠들어 있는 씨앗",
      },
      desc: {
        en: "Your plant is resting. Overcome your cravings and record a clean check-in tomorrow to wake it back up!",
        ms: "Tumbuhan anda sedang berehat. Atasi keinginan anda dan rekod daftar masuk bersih esok untuk mengejutkannya semula!",
        zh: "您的植物正在休眠中。克服触因并记录明天的无吸食打卡，就能唤醒它重新发芽！",
        ko: "식물이 잠시 쉬어가고 있습니다. 갈망 유혹을 극복하고 내일 클린 일지를 기록해 식물을 다시 깨워주세요!",
      }
    }
  },
  1: {
    title: {
      en: "Stage 1: Germination",
      ms: "Tahap 1: Percambahan",
      zh: "阶段 1：萌芽期",
      ko: "1단계: 발아 (싹트기)",
    },
    desc: {
      en: "",
      ms: "",
      zh: "",
      ko: "",
    }
  },
  2: {
    title: {
      en: "Stage 2: Seedling Stage",
      ms: "Tahap 2: Anak Benih",
      zh: "阶段 2：幼苗期",
      ko: "2단계: 유묘기 (어린 잎)",
    },
    desc: {
      en: "",
      ms: "",
      zh: "",
      ko: "",
    }
  },
  3: {
    title: {
      en: "Stage 3: Vegetative Growth",
      ms: "Tahap 3: Pertumbuhan Vegetatif",
      zh: "阶段 3：生长期",
      ko: "3단계: 영양 성장 (줄기 & 잎)",
    },
    desc: {
      en: "",
      ms: "",
      zh: "",
      ko: "",
    }
  },
  4: {
    title: {
      en: "Stage 4: Budding & Flowering",
      ms: "Tahap 4: Bertunas & Berbunga",
      zh: "阶段 4：开花期",
      ko: "4단계: 개화기 (꽃망울)",
    },
    desc: {
      en: "",
      ms: "",
      zh: "",
      ko: "",
    }
  },
  5: {
    title: {
      en: "Stage 5: Pollination & Fertilization",
      ms: "Tahap 5: Pendebungaan & Persenyawaan",
      zh: "阶段 5：授粉结果期",
      ko: "5단계: 수정 & 결실기 (아기 열매)",
    },
    desc: {
      en: "",
      ms: "",
      zh: "",
      ko: "",
    }
  },
  6: {
    title: {
      en: "Stage 6: Fruit & Seed Formation",
      ms: "Tahap 6: Pembentukan Buah & Biji",
      zh: "阶段 6：果实成熟期",
      ko: "6단계: 최종 수확 (열매 성숙)",
    },
    desc: {
      en: "",
      ms: "",
      zh: "",
      ko: "",
    }
  }
};

export default function FlowerPot({ logs, currentDateStr, language, seedType }: FlowerPotProps) {
  const TODAY_STR = currentDateStr || new Date().toISOString().split("T")[0];
  const seed = (seedType || "tomato") as "strawberry" | "grape" | "tomato" | "mango" | "lemon" | "pear";

  const calculateStreak = (): number => {
    let streak = 0;
    let checkDateString = TODAY_STR;
    while (true) {
      const dayLogs = logs.filter((l) => l.date === checkDateString);
      if (dayLogs.length === 0) break;
      if (dayLogs.some((l) => l.consumed)) break;
      streak++;
      const d = new Date(checkDateString);
      d.setDate(d.getDate() - 1);
      checkDateString = d.toISOString().split("T")[0];
    }
    return streak;
  };

  const streak = calculateStreak();
  const isNewUser = logs.length === 0;

  // Map streak to growth stages 0-6
  let currentStageIndex = 0;
  if (streak === 1) currentStageIndex = 1;
  else if (streak === 2) currentStageIndex = 2;
  else if (streak === 3 || streak === 4) currentStageIndex = 3;
  else if (streak === 5) currentStageIndex = 4;
  else if (streak === 6) currentStageIndex = 5;
  else if (streak >= 7) currentStageIndex = 6;

  // Retrieve Stage Text Info
  const stageData = STAGES_DETAILS[currentStageIndex];
  const title = "new" in stageData 
    ? (isNewUser ? stageData.new.title[language] : stageData.broken.title[language])
    : stageData.title[language];
  const description = "new" in stageData 
    ? (isNewUser ? stageData.new.desc[language] : stageData.broken.desc[language])
    : stageData.desc[language];

  const getSeedLocalizedName = () => {
    switch (seed) {
      case "strawberry": return language === "ko" ? "딸기" : language === "zh" ? "草莓" : language === "ms" ? "Stroberi" : "Strawberry";
      case "grape": return language === "ko" ? "포도" : language === "zh" ? "葡萄" : language === "ms" ? "Anggur" : "Grape";
      case "mango": return language === "ko" ? "망고" : language === "zh" ? "芒果" : language === "ms" ? "Mangga" : "Mango";
      case "lemon": return language === "ko" ? "레몬" : language === "zh" ? "柠檬" : language === "ms" ? "Lemon" : "Lemon";
      case "pear": return language === "ko" ? "배" : language === "zh" ? "梨子" : language === "ms" ? "Pir" : "Pear";
      default: return language === "ko" ? "토마토" : language === "zh" ? "番茄" : language === "ms" ? "Tomato" : "Tomato";
    }
  };

  return (
    <div className="w-full mb-3 select-none relative flex flex-col items-center justify-center">
      
      {/* Aspect Ratio SVG Plant Arena */}
      <div className="relative h-[13rem] sm:h-[16rem] md:h-[19rem] w-full flex items-center justify-center overflow-visible py-1">
        <div className="relative h-full aspect-[320/380] flex items-center justify-center">
          
          {/* Ambient Particles & Butterflies for Bloom Stages */}
          {currentStageIndex >= 5 && (
            <>
              {GLITTER_PARTICLES.map((gp) => (
                <motion.div
                  key={gp.id}
                  className="absolute rounded-full pointer-events-none z-20"
                  style={{
                    left: gp.left,
                    top: gp.top,
                    width: gp.size,
                    height: gp.size,
                    backgroundColor: gp.color,
                    boxShadow: `0 0 8px ${gp.color}`,
                  }}
                  animate={{ opacity: [0.15, 0.95, 0.15], scale: [0.8, 1.4, 0.8] }}
                  transition={{
                    duration: 2.2 + (gp.id % 3) * 1.0,
                    repeat: Infinity,
                    delay: (gp.id % 4) * 0.5,
                    ease: "easeInOut",
                  }}
                />
              ))}

              <Butterfly path={BUTTERFLY_1_PATH} color="#E74C3C" delay={0} />
              <Butterfly path={BUTTERFLY_2_PATH} color="#F5B041" delay={4} />
            </>
          )}

          {/* Master Plant SVG Canvas */}
          <svg viewBox="0 0 320 380" className="w-full h-full max-h-full drop-shadow-[0_12px_24px_rgba(91,44,111,0.08)] overflow-visible">
            <defs>
              <linearGradient id="greenhouse-sky" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#DFEBE5" />
                <stop offset="60%" stopColor="#EBF4F0" />
                <stop offset="100%" stopColor="#F5FAF8" />
              </linearGradient>
              <linearGradient id="sunlight-ray" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#FFF9E6" stopOpacity="0.4" />
                <stop offset="40%" stopColor="#FFF9E6" stopOpacity="0.12" />
                <stop offset="100%" stopColor="#FFF9E6" stopOpacity="0" />
              </linearGradient>
              <linearGradient id="grass-gradient-dark" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#1E5C2F" />
                <stop offset="100%" stopColor="#113F1F" />
              </linearGradient>
              <linearGradient id="grass-gradient-medium" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#27AE60" />
                <stop offset="100%" stopColor="#1B7A43" />
              </linearGradient>
              <linearGradient id="grass-gradient-light" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#58D68D" />
                <stop offset="100%" stopColor="#2ECC71" />
              </linearGradient>
              <linearGradient id="rich-soil" x1="0%" y1="0%" x2="0%" y2="100%">
                <stop offset="0%" stopColor="#503A2E" />
                <stop offset="100%" stopColor="#2E1C12" />
              </linearGradient>
              
              {/* Botanical Gradients: Tomato */}
              <linearGradient id="tomato-stem" x1="0%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#2D5A27" />
                <stop offset="60%" stopColor="#4A7C3A" />
                <stop offset="100%" stopColor="#69A253" />
              </linearGradient>
              <linearGradient id="t-leaf-1" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#69A253" /><stop offset="100%" stopColor="#244D1E" />
              </linearGradient>
              <linearGradient id="t-leaf-2" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#7EBA65" /><stop offset="100%" stopColor="#316127" />
              </linearGradient>
              <radialGradient id="tomato-radial" cx="35%" cy="30%" r="65%">
                <stop offset="0%" stopColor="#FF8B74" />
                <stop offset="35%" stopColor="#E74C3C" />
                <stop offset="85%" stopColor="#C0392B" />
                <stop offset="100%" stopColor="#7B1A10" />
              </radialGradient>

              {/* Botanical Gradients: Strawberry */}
              <linearGradient id="strawberry-leaf" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#2ECC71" />
                <stop offset="100%" stopColor="#196F3D" />
              </linearGradient>
              <radialGradient id="strawberry-fruit" cx="35%" cy="30%" r="60%">
                <stop offset="0%" stopColor="#FF7676" />
                <stop offset="40%" stopColor="#E74C3C" />
                <stop offset="90%" stopColor="#922B21" />
              </radialGradient>

              {/* Botanical Gradients: Grape */}
              <linearGradient id="grape-vine" x1="0%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#5E3A19" />
                <stop offset="100%" stopColor="#9C6432" />
              </linearGradient>
              <linearGradient id="grape-leaf" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#1D8348" />
                <stop offset="100%" stopColor="#114F26" />
              </linearGradient>
              <radialGradient id="grape-berry" cx="30%" cy="30%" r="70%">
                <stop offset="0%" stopColor="#D4B2E6" />
                <stop offset="30%" stopColor="#8E44AD" />
                <stop offset="85%" stopColor="#5B2C6F" />
                <stop offset="100%" stopColor="#2C133A" />
              </radialGradient>

              {/* Botanical Gradients: Mango */}
              <linearGradient id="mango-trunk" x1="0%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#4D3319" />
                <stop offset="100%" stopColor="#734D26" />
              </linearGradient>
              <linearGradient id="mango-leaf-mature" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#27AE60" />
                <stop offset="100%" stopColor="#145A32" />
              </linearGradient>
              <linearGradient id="mango-leaf-young" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#D98880" />
                <stop offset="100%" stopColor="#7B241C" />
              </linearGradient>
              <radialGradient id="mango-fruit" cx="35%" cy="30%" r="65%">
                <stop offset="0%" stopColor="#F7DC6F" />
                <stop offset="40%" stopColor="#F39C12" />
                <stop offset="85%" stopColor="#E67E22" />
                <stop offset="100%" stopColor="#C0392B" />
              </radialGradient>

              {/* Botanical Gradients: Lemon */}
              <linearGradient id="lemon-trunk" x1="0%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#2E4A1C" />
                <stop offset="100%" stopColor="#4A752C" />
              </linearGradient>
              <radialGradient id="lemon-fruit" cx="35%" cy="30%" r="65%">
                <stop offset="0%" stopColor="#FFF275" />
                <stop offset="50%" stopColor="#F7E31E" />
                <stop offset="100%" stopColor="#C9A302" />
              </radialGradient>

              {/* Botanical Gradients: Pear */}
              <linearGradient id="pear-trunk" x1="0%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#3E5C25" />
                <stop offset="100%" stopColor="#5E8A37" />
              </linearGradient>
              <radialGradient id="pear-fruit" cx="35%" cy="30%" r="65%">
                <stop offset="0%" stopColor="#C1E170" />
                <stop offset="60%" stopColor="#A4C639" />
                <stop offset="100%" stopColor="#6C8A1B" />
              </radialGradient>

              {/* Withered/Sick Gradients */}
              <linearGradient id="withered-stem" x1="0%" y1="100%" x2="0%" y2="0%">
                <stop offset="0%" stopColor="#5C4033" />
                <stop offset="100%" stopColor="#8B5A2B" />
              </linearGradient>
              <linearGradient id="withered-leaf" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#A0522D" />
                <stop offset="100%" stopColor="#5C4033" />
              </linearGradient>
            </defs>

            {/* ==================== BACKDROP GREENHOUSE STRUCTURE ==================== */}
            <g id="greenhouse-backdrop">
              <rect x="0" y="0" width="320" height="380" rx="20" fill="url(#greenhouse-sky)" />
              <polygon points="60,0 180,0 320,150 320,250 140,380 0,380" fill="url(#sunlight-ray)" opacity="0.6" />
              <path d="M10,380 L10,80 Q160,20 310,80 L310,380" fill="none" stroke="#FFFFFF" strokeWidth="4" opacity="0.6" />
              <line x1="85" y1="380" x2="85" y2="55" stroke="#FFFFFF" strokeWidth="2" opacity="0.5" />
              <line x1="160" y1="380" x2="160" y2="20" stroke="#FFFFFF" strokeWidth="3" opacity="0.5" />
              <line x1="235" y1="380" x2="235" y2="55" stroke="#FFFFFF" strokeWidth="2" opacity="0.5" />
              <path d="M10,140 Q160,95 310,140" fill="none" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.5" />
              <path d="M10,240 Q160,195 310,240" fill="none" stroke="#FFFFFF" strokeWidth="1.5" opacity="0.5" />
            </g>

            {/* ==================== STABLE SOIL & GROUND COVER ==================== */}
            <g id="ground">
              <ellipse cx="160" cy="345" rx="145" ry="32" fill="url(#rich-soil)" />
              <path d="M10,340 Q160,285 310,340 L310,380 L10,380 Z" fill="url(#grass-gradient-dark)" />
              <path d="M15,350 Q160,300 305,350 L305,380 L15,380 Z" fill="url(#grass-gradient-medium)" />
              
              {/* Soil pebbles */}
              <circle cx="90" cy="365" r="2.5" fill="#3E2723" />
              <circle cx="230" cy="362" r="2" fill="#4E342E" />
              <circle cx="120" cy="370" r="1.5" fill="#3E2723" opacity="0.8" />
              <circle cx="200" cy="368" r="2" fill="#5D4037" />

              <path d="M5,358 Q160,312 315,358 L315,380 L5,380 Z" fill="url(#grass-gradient-light)" />
            </g>

            {/* ==================== DRAW DIGITAL SEED / PLANT LAYERS ==================== */}

            {/* CASE 0: STREAK IS ZERO (DORMANT OR PLANTED SEED) */}
            {currentStageIndex === 0 && (
              <g>
                {isNewUser ? (
                  /* FRESH SEED IN COZY SOIL */
                  <g className="origin-[160px_340px]" transform="translate(0, 5)">
                    {/* Glowing seed halo */}
                    <ellipse cx="160" cy="335" rx="10" ry="6" fill="#F4D03F" opacity="0.25" className="animate-ping" />
                    {/* Seed Shape */}
                    <path d="M157,336 C155,331 163,331 165,336 C164,340 158,340 157,336 Z" fill="#D35400" stroke="#5C4033" strokeWidth="0.5" />
                    {/* Tiny hope glow spark */}
                    <circle cx="160" cy="330" r="1.5" fill="#FFF" className="animate-pulse" />
                  </g>
                ) : (
                  /* WITHERED / RESTING STATE (BROKEN STREAK) */
                  <g>
                    {/* Drooping central withered stalk */}
                    <path d="M160,345 C145,290 180,240 135,190" fill="none" stroke="url(#withered-stem)" strokeWidth="4.5" strokeLinecap="round" />
                    {/* Dried Leaves */}
                    <path d="M150,280 C125,295 110,300 100,295 C105,275 125,270 150,280 Z" fill="url(#withered-leaf)" opacity="0.8" />
                    <path d="M162,260 C185,275 200,280 210,275 C200,255 180,250 162,260 Z" fill="url(#withered-leaf)" opacity="0.8" />
                    <circle cx="135" cy="190" r="4" fill="#7E5109" />
                  </g>
                )}
              </g>
            )}

            {/* ==================== SEED 1: STRAWBERRY ==================== */}
            {seed === "strawberry" && currentStageIndex > 0 && (
              <g id="strawberry-plant">
                
                {/* Stage 1: Germination (Single crawling tiny sprout) */}
                {currentStageIndex === 1 && (
                  <g>
                    <path d="M160,345 C158,335 150,330 148,328" fill="none" stroke="#2ECC71" strokeWidth="3" strokeLinecap="round" />
                    <path d="M148,328 C144,328 142,324 146,322 C150,320 151,324 148,328 Z" fill="#58D68D" />
                  </g>
                )}

                {/* Stage 2: Seedling Stage (Short stem with 3 serrated leaves) */}
                {currentStageIndex === 2 && (
                  <g>
                    {/* Lower Stems */}
                    <path d="M160,345 C155,330 140,325 130,325" fill="none" stroke="#27AE60" strokeWidth="3" strokeLinecap="round" />
                    <path d="M160,345 C165,332 180,328 190,330" fill="none" stroke="#27AE60" strokeWidth="3" strokeLinecap="round" />
                    
                    {/* Heart-like leaflets */}
                    <path d="M130,325 C115,315 115,335 130,335 C135,330 135,320 130,325 Z" fill="url(#strawberry-leaf)" />
                    <path d="M190,330 C205,320 205,340 190,340 C185,335 185,325 190,330 Z" fill="url(#strawberry-leaf)" />
                  </g>
                )}

                {/* Stage 3: Vegetative Growth (Bushy rosette close to ground) */}
                {currentStageIndex === 3 && (
                  <g>
                    <path d="M160,345 Q135,320 115,315" fill="none" stroke="#27AE60" strokeWidth="3.5" />
                    <path d="M160,345 Q185,325 205,310" fill="none" stroke="#27AE60" strokeWidth="3.5" />
                    <path d="M160,345 Q155,305 150,290" fill="none" stroke="#27AE60" strokeWidth="3.5" />

                    {/* Rosette Leaf clusters */}
                    <g transform="translate(115, 315) scale(0.9)">
                      <path d="M0,0 C-15,-15 -25,0 -5,10 C15,0 5,-15 0,0 Z" fill="url(#strawberry-leaf)" />
                    </g>
                    <g transform="translate(205, 310) scale(0.9)">
                      <path d="M0,0 C15,-15 25,0 5,10 C-15,0 -5,-15 0,0 Z" fill="url(#strawberry-leaf)" />
                    </g>
                    <g transform="translate(150, 290) scale(0.85)">
                      <path d="M0,0 C-10,-15 10,-15 0,0 Z" fill="url(#strawberry-leaf)" />
                    </g>
                  </g>
                )}

                {/* Stage 4: Budding & Flowering (Leaves + White blossoms) */}
                {currentStageIndex === 4 && (
                  <g>
                    {/* Base leaves */}
                    <path d="M160,345 Q135,320 115,315" fill="none" stroke="#27AE60" strokeWidth="3.5" />
                    <path d="M160,345 Q185,325 205,310" fill="none" stroke="#27AE60" strokeWidth="3.5" />
                    <path d="M160,345 Q150,300 145,275" fill="none" stroke="#27AE60" strokeWidth="3.5" />

                    <g transform="translate(115, 315) scale(0.9)"><path d="M0,0 C-15,-15 -25,0 -5,10 C15,0 5,-15 0,0 Z" fill="url(#strawberry-leaf)" /></g>
                    <g transform="translate(205, 310) scale(0.9)"><path d="M0,0 C15,-15 25,0 5,10 C-15,0 -5,-15 0,0 Z" fill="url(#strawberry-leaf)" /></g>
                    <g transform="translate(145, 275) scale(0.85)"><path d="M0,0 C-10,-15 10,-15 0,0 Z" fill="url(#strawberry-leaf)" /></g>

                    {/* Flower stem and blossoms */}
                    <path d="M160,345 Q130,290 100,280" fill="none" stroke="#1E8449" strokeWidth="2" />
                    <path d="M160,345 Q190,290 215,270" fill="none" stroke="#1E8449" strokeWidth="2" />

                    {/* White Flowers with Yellow centers */}
                    <g transform="translate(100, 280) scale(0.85)">
                      <circle cx="-6" cy="0" r="5" fill="#FFF" />
                      <circle cx="6" cy="0" r="5" fill="#FFF" />
                      <circle cx="0" cy="-6" r="5" fill="#FFF" />
                      <circle cx="0" cy="6" r="5" fill="#FFF" />
                      <circle cx="0" cy="0" r="4.5" fill="#F4D03F" />
                    </g>
                    <g transform="translate(215, 270) scale(0.85)">
                      <circle cx="-6" cy="0" r="5" fill="#FFF" />
                      <circle cx="6" cy="0" r="5" fill="#FFF" />
                      <circle cx="0" cy="-6" r="5" fill="#FFF" />
                      <circle cx="0" cy="6" r="5" fill="#FFF" />
                      <circle cx="0" cy="0" r="4.5" fill="#F4D03F" />
                    </g>
                  </g>
                )}

                {/* Stage 5: Pollination & Fertilization (Flowers lose petals, forming green heart receptacles) */}
                {currentStageIndex === 5 && (
                  <g>
                    {/* Rosette structure */}
                    <path d="M160,345 Q135,320 115,315" fill="none" stroke="#27AE60" strokeWidth="3.5" />
                    <path d="M160,345 Q185,325 205,310" fill="none" stroke="#27AE60" strokeWidth="3.5" />
                    <path d="M160,345 Q150,300 145,275" fill="none" stroke="#27AE60" strokeWidth="3.5" />
                    <g transform="translate(115, 315) scale(0.9)"><path d="M0,0 C-15,-15 -25,0 -5,10 C15,0 5,-15 0,0 Z" fill="url(#strawberry-leaf)" /></g>
                    <g transform="translate(205, 310) scale(0.9)"><path d="M0,0 C15,-15 25,0 5,10 C-15,0 -5,-15 0,0 Z" fill="url(#strawberry-leaf)" /></g>

                    {/* Stems to developing fruits */}
                    <path d="M160,345 Q125,280 95,275" fill="none" stroke="#1E8449" strokeWidth="2.5" />
                    <path d="M160,345 Q195,280 220,265" fill="none" stroke="#1E8449" strokeWidth="2.5" />

                    {/* Developing green-yellow baby strawberries */}
                    <g transform="translate(95, 275)">
                      <path d="M-6,0 C-12,12 12,12 6,0 C3,-5 -3,-5 -6,0 Z" fill="#A9DFBF" />
                      <circle cx="0" cy="-3" r="2.5" fill="#1E8449" />
                      {/* Seed spots */}
                      <circle cx="-2" cy="3" r="0.6" fill="#F4D03F" />
                      <circle cx="2" cy="3" r="0.6" fill="#F4D03F" />
                      <circle cx="0" cy="6" r="0.6" fill="#F4D03F" />
                    </g>
                    <g transform="translate(220, 265)">
                      <path d="M-6,0 C-12,12 12,12 6,0 C3,-5 -3,-5 -6,0 Z" fill="#A9DFBF" />
                      <circle cx="0" cy="-3" r="2.5" fill="#1E8449" />
                      <circle cx="-2" cy="3" r="0.6" fill="#F4D03F" />
                      <circle cx="2" cy="3" r="0.6" fill="#F4D03F" />
                      <circle cx="0" cy="6" r="0.6" fill="#F4D03F" />
                    </g>
                  </g>
                )}

                {/* Stage 6: Fruit & Seed Formation (Gorgeous ripe hanging red strawberries!) */}
                {currentStageIndex === 6 && (
                  <g>
                    {/* Healthy Bushy Rosette */}
                    <path d="M160,345 Q135,320 115,315" fill="none" stroke="#27AE60" strokeWidth="4" />
                    <path d="M160,345 Q185,325 205,310" fill="none" stroke="#27AE60" strokeWidth="4" />
                    <path d="M160,345 Q150,300 145,270" fill="none" stroke="#27AE60" strokeWidth="4" />
                    <g transform="translate(115, 315) scale(0.95)"><path d="M0,0 C-15,-15 -25,0 -5,10 C15,0 5,-15 0,0 Z" fill="url(#strawberry-leaf)" /></g>
                    <g transform="translate(205, 310) scale(0.95)"><path d="M0,0 C15,-15 25,0 5,10 C-15,0 -5,-15 0,0 Z" fill="url(#strawberry-leaf)" /></g>
                    <g transform="translate(145, 270) scale(0.9)"><path d="M0,0 C-10,-15 10,-15 0,0 Z" fill="url(#strawberry-leaf)" /></g>

                    {/* Heavy hanging fruit stems */}
                    <path d="M160,345 Q120,280 85,285" fill="none" stroke="#196F3D" strokeWidth="2.5" />
                    <path d="M160,345 Q195,270 230,280" fill="none" stroke="#196F3D" strokeWidth="2.5" />
                    <path d="M160,345 Q155,270 140,295" fill="none" stroke="#196F3D" strokeWidth="2" />

                    {/* Plump ripe strawberries! */}
                    <g transform="translate(85, 285) scale(1.1)">
                      <path d="M-10,0 C-18,20 18,20 10,0 C5,-8 -5,-8 -10,0 Z" fill="url(#strawberry-fruit)" />
                      {/* Green sepal cap */}
                      <path d="M-10,0 Q-4,-5 0,-1 Q4,-5 10,0 Q0,2 -10,0 Z" fill="#1E8449" />
                      {/* Seed seeds */}
                      <circle cx="-4" cy="4" r="0.8" fill="#F9E79F" />
                      <circle cx="4" cy="4" r="0.8" fill="#F9E79F" />
                      <circle cx="0" cy="8" r="0.8" fill="#F9E79F" />
                      <circle cx="-5" cy="10" r="0.8" fill="#F9E79F" />
                      <circle cx="5" cy="10" r="0.8" fill="#F9E79F" />
                    </g>

                    <g transform="translate(230, 280) scale(1.15)">
                      <path d="M-10,0 C-18,20 18,20 10,0 C5,-8 -5,-8 -10,0 Z" fill="url(#strawberry-fruit)" />
                      <path d="M-10,0 Q-4,-5 0,-1 Q4,-5 10,0 Q0,2 -10,0 Z" fill="#1E8449" />
                      <circle cx="-4" cy="4" r="0.8" fill="#F9E79F" />
                      <circle cx="4" cy="4" r="0.8" fill="#F9E79F" />
                      <circle cx="0" cy="8" r="0.8" fill="#F9E79F" />
                      <circle cx="-5" cy="10" r="0.8" fill="#F9E79F" />
                      <circle cx="5" cy="10" r="0.8" fill="#F9E79F" />
                    </g>

                    <g transform="translate(140, 295) scale(0.9)">
                      <path d="M-10,0 C-18,20 18,20 10,0 C5,-8 -5,-8 -10,0 Z" fill="url(#strawberry-fruit)" />
                      <path d="M-10,0 Q-4,-5 0,-1 Q4,-5 10,0 Q0,2 -10,0 Z" fill="#1E8449" />
                      <circle cx="-4" cy="4" r="0.7" fill="#F9E79F" />
                      <circle cx="4" cy="4" r="0.7" fill="#F9E79F" />
                      <circle cx="0" cy="8" r="0.7" fill="#F9E79F" />
                    </g>
                  </g>
                )}
              </g>
            )}

            {/* ==================== SEED 2: GRAPE ==================== */}
            {seed === "grape" && currentStageIndex > 0 && (
              <g id="grape-plant">
                
                {/* Background Trellis Frame */}
                <g id="trellis" opacity="0.85">
                  {/* Vertical posts */}
                  <rect x="100" y="80" width="8" height="260" fill="#9C6432" rx="2" />
                  <rect x="210" y="80" width="8" height="260" fill="#9C6432" rx="2" />
                  {/* Horizontal wires/bars */}
                  <line x1="90" y1="120" x2="230" y2="120" stroke="#9C6432" strokeWidth="4" />
                  <line x1="90" y1="180" x2="230" y2="180" stroke="#9C6432" strokeWidth="4" />
                  <line x1="90" y1="240" x2="230" y2="240" stroke="#9C6432" strokeWidth="4" />
                </g>

                {/* Stage 1: Germination (Single pale green tendril curling up) */}
                {currentStageIndex === 1 && (
                  <g>
                    <path d="M160,345 C158,332 150,325 152,315" fill="none" stroke="#2ECC71" strokeWidth="3" strokeLinecap="round" />
                    <path d="M152,315 Q145,305 140,312" fill="none" stroke="#58D68D" strokeWidth="1.5" strokeLinecap="round" />
                  </g>
                )}

                {/* Stage 2: Seedling Stage (Slender vine climbing vertical trellis) */}
                {currentStageIndex === 2 && (
                  <g>
                    <path d="M160,345 C150,320 155,290 148,260" fill="none" stroke="url(#grape-vine)" strokeWidth="4.5" strokeLinecap="round" />
                    {/* Tiny early leaves */}
                    <g transform="translate(148, 260) scale(0.6)">
                      <path d="M0,0 C-15,-10 -20,10 -5,15 C5,10 15,10 0,0 Z" fill="url(#grape-leaf)" />
                    </g>
                    <g transform="translate(155, 305) scale(0.65)">
                      <path d="M0,0 C15,-10 20,10 5,15 C-5,10 -15,10 0,0 Z" fill="url(#grape-leaf)" />
                    </g>
                  </g>
                )}

                {/* Stage 3: Vegetative Growth (Robust vine winding trellis with lobed leaves) */}
                {currentStageIndex === 3 && (
                  <g>
                    {/* Winding Grape Vine */}
                    <path d="M160,345 C150,310 170,260 140,210 Q120,180 120,150" fill="none" stroke="url(#grape-vine)" strokeWidth="5.5" strokeLinecap="round" />
                    
                    {/* Lobed Grapes Leaves */}
                    <g transform="translate(140, 210) scale(0.85)"><path d="M0,0 C-18,-15 -25,5 -5,15 C15,5 18,-15 0,0 Z" fill="url(#grape-leaf)" /></g>
                    <g transform="translate(162, 270) scale(0.8)"><path d="M0,0 C18,-15 25,5 5,15 C-15,5 -18,-15 0,0 Z" fill="url(#grape-leaf)" /></g>
                    <g transform="translate(120, 150) scale(0.9)"><path d="M0,0 C-15,-15 15,-15 0,0 Z" fill="url(#grape-leaf)" /></g>
                  </g>
                )}

                {/* Stage 4: Budding & Flowering (Vine + Greenish-yellow flower panicle clusters) */}
                {currentStageIndex === 4 && (
                  <g>
                    <path d="M160,345 C150,310 170,260 140,210 Q120,180 115,140 Q130,100 150,110" fill="none" stroke="url(#grape-vine)" strokeWidth="5.5" strokeLinecap="round" />
                    
                    {/* Leaves */}
                    <g transform="translate(140, 210) scale(0.85)"><path d="M0,0 C-18,-15 -25,5 -5,15 C15,5 18,-15 0,0 Z" fill="url(#grape-leaf)" /></g>
                    <g transform="translate(115, 140) scale(0.9)"><path d="M0,0 C-15,-15 15,-15 0,0 Z" fill="url(#grape-leaf)" /></g>
                    
                    {/* Fluffy greenish grape buds cluster */}
                    <g transform="translate(160, 180) scale(0.85)">
                      <circle cx="0" cy="0" r="3.5" fill="#82E0AA" />
                      <circle cx="-5" cy="5" r="3" fill="#82E0AA" />
                      <circle cx="5" cy="5" r="3" fill="#82E0AA" />
                      <circle cx="-8" cy="11" r="2.5" fill="#82E0AA" />
                      <circle cx="0" cy="12" r="3" fill="#82E0AA" />
                      <circle cx="8" cy="11" r="2.5" fill="#82E0AA" />
                      <circle cx="-4" cy="17" r="2.5" fill="#82E0AA" />
                      <circle cx="4" cy="17" r="2.5" fill="#82E0AA" />
                      <circle cx="0" cy="22" r="2" fill="#82E0AA" />
                    </g>
                  </g>
                )}

                {/* Stage 5: Pollination & Fertilization (Baby green grape bunch forming) */}
                {currentStageIndex === 5 && (
                  <g>
                    <path d="M160,345 C150,310 170,260 140,210 Q120,180 115,140 Q130,100 150,110" fill="none" stroke="url(#grape-vine)" strokeWidth="5.5" strokeLinecap="round" />
                    <g transform="translate(140, 210) scale(0.85)"><path d="M0,0 C-18,-15 -25,5 -5,15 C15,5 18,-15 0,0 Z" fill="url(#grape-leaf)" /></g>
                    <g transform="translate(115, 140) scale(0.9)"><path d="M0,0 C-15,-15 15,-15 0,0 Z" fill="url(#grape-leaf)" /></g>

                    {/* Green grape berries bunch */}
                    <g transform="translate(155, 175) scale(1.1)">
                      <line x1="0" y1="-5" x2="0" y2="0" stroke="#2D5A27" strokeWidth="2" />
                      {/* Cluster arrangement */}
                      <circle cx="0" cy="0" r="4" fill="#2ECC71" />
                      <circle cx="-5" cy="4" r="4" fill="#2ECC71" />
                      <circle cx="5" cy="4" r="4" fill="#2ECC71" />
                      <circle cx="-10" cy="8" r="4" fill="#27AE60" />
                      <circle cx="0" cy="8" r="4.2" fill="#2ECC71" />
                      <circle cx="10" cy="8" r="4" fill="#27AE60" />
                      <circle cx="-5" cy="13" r="4" fill="#27AE60" />
                      <circle cx="5" cy="13" r="4" fill="#27AE60" />
                      <circle cx="0" cy="18" r="3.5" fill="#219F4B" />
                    </g>
                  </g>
                )}

                {/* Stage 6: Fruit & Seed Formation (Magnificent glossy hanging violet grapes!) */}
                {currentStageIndex === 6 && (
                  <g>
                    {/* Fully covered beautiful vine climbing trellis */}
                    <path d="M160,345 C150,310 170,260 140,210 Q120,180 115,140 Q130,100 160,95 Q190,90 205,120" fill="none" stroke="url(#grape-vine)" strokeWidth="6" strokeLinecap="round" />
                    
                    {/* Rich Leaf coverage */}
                    <g transform="translate(140, 210) scale(1.05)"><path d="M0,0 C-18,-15 -25,5 -5,15 C15,5 18,-15 0,0 Z" fill="url(#grape-leaf)" /></g>
                    <g transform="translate(115, 140) scale(1.05)"><path d="M0,0 C-15,-15 15,-15 0,0 Z" fill="url(#grape-leaf)" /></g>
                    <g transform="translate(180, 110) scale(0.95)"><path d="M0,0 C15,-15 25,5 5,15 C-15,5 -18,-15 0,0 Z" fill="url(#grape-leaf)" /></g>

                    {/* Massive glossy purple grapes bunches! */}
                    <g transform="translate(150, 155) scale(1.35)">
                      <line x1="0" y1="-8" x2="0" y2="0" stroke="#7E5109" strokeWidth="2.5" />
                      <circle cx="0" cy="0" r="4.5" fill="url(#grape-berry)" />
                      <circle cx="-5" cy="5" r="4.5" fill="url(#grape-berry)" />
                      <circle cx="5" cy="5" r="4.5" fill="url(#grape-berry)" />
                      <circle cx="-10" cy="10" r="4.5" fill="url(#grape-berry)" />
                      <circle cx="0" cy="10" r="4.8" fill="url(#grape-berry)" />
                      <circle cx="10" cy="10" r="4.5" fill="url(#grape-berry)" />
                      <circle cx="-5" cy="16" r="4.5" fill="url(#grape-berry)" />
                      <circle cx="5" cy="16" r="4.5" fill="url(#grape-berry)" />
                      <circle cx="0" cy="22" r="4" fill="url(#grape-berry)" />
                    </g>

                    <g transform="translate(100, 180) scale(1.15)">
                      <line x1="0" y1="-6" x2="2" y2="0" stroke="#7E5109" strokeWidth="2" />
                      <circle cx="0" cy="0" r="4.2" fill="url(#grape-berry)" />
                      <circle cx="-4" cy="4" r="4.2" fill="url(#grape-berry)" />
                      <circle cx="4" cy="4" r="4.2" fill="url(#grape-berry)" />
                      <circle cx="0" cy="9" r="4.5" fill="url(#grape-berry)" />
                      <circle cx="-4" cy="14" r="4" fill="url(#grape-berry)" />
                      <circle cx="4" cy="14" r="4" fill="url(#grape-berry)" />
                      <circle cx="0" cy="19" r="3.5" fill="url(#grape-berry)" />
                    </g>
                  </g>
                )}
              </g>
            )}

            {/* ==================== SEED 3: TOMATO ==================== */}
            {seed === "tomato" && currentStageIndex > 0 && (
              <g id="tomato-plant">
                
                {/* Main climbing stem inside Tomato style */}
                {currentStageIndex >= 3 && (
                  <motion.path
                    d="M160,345 C148,280 178,165 156,115"
                    fill="none"
                    stroke="url(#tomato-stem)"
                    strokeWidth={currentStageIndex === 6 ? "6.5" : "5"}
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ 
                      pathLength: 
                        currentStageIndex === 3 ? 0.65 :
                        currentStageIndex === 4 ? 0.78 :
                        currentStageIndex === 5 ? 0.90 : 1.0
                    }}
                    transition={{ type: "spring", stiffness: 45, damping: 15 }}
                  />
                )}

                {/* Stage 1: Germination (Single sprout poking out) */}
                {currentStageIndex === 1 && (
                  <g>
                    <path d="M160,345 C158,335 152,328 152,325" fill="none" stroke="url(#tomato-stem)" strokeWidth="3.5" strokeLinecap="round" />
                    <g transform="translate(152, 325) scale(0.6)">
                      <path d="M0,10 C-8,5 -12,-5 0,-10 C12,-5 8,5 0,10 Z" fill="url(#t-leaf-2)" />
                    </g>
                  </g>
                )}

                {/* Stage 2: Seedling Stage (Two young tomato leaves) */}
                {currentStageIndex === 2 && (
                  <g>
                    <path d="M160,345 C154,325 155,310 152,295" fill="none" stroke="url(#tomato-stem)" strokeWidth="4" strokeLinecap="round" />
                    <g transform="translate(142, 310) scale(0.7)">
                      <path d="M10,10 C-5,5 -10,-10 10,-10 Z" fill="url(#t-leaf-1)" />
                    </g>
                    <g transform="translate(162, 305) scale(0.7)">
                      <path d="M-10,10 C5,5 10,-10 -10,-10 Z" fill="url(#t-leaf-2)" />
                    </g>
                  </g>
                )}

                {/* Stage 3: Vegetative Growth (Taller stems with multiple leaves) */}
                {currentStageIndex === 3 && (
                  <g>
                    <g className="origin-[153px_235px]" transform="translate(0, 23)">
                      <path d="M153,235 C132,250 110,245 98,230 C110,210 132,215 153,235 Z" fill="url(#t-leaf-1)" />
                    </g>
                    <g className="origin-[164px_215px]" transform="translate(0, 20)">
                      <path d="M164,215 C185,230 207,225 219,210 C207,190 185,195 164,215 Z" fill="url(#t-leaf-2)" />
                    </g>
                    <g className="origin-[155px_190px]" transform="translate(0, 14)">
                      <path d="M155,190 C136,205 116,200 106,185 C116,165 136,170 155,190 Z" fill="url(#t-leaf-1)" />
                    </g>
                  </g>
                )}

                {/* Stage 4: Budding & Flowering (Yellow flower buds and leaves) */}
                {currentStageIndex === 4 && (
                  <g>
                    {/* Base leaves */}
                    <g className="origin-[153px_235px]" transform="translate(0, 23)">
                      <path d="M153,235 C132,250 110,245 98,230 C110,210 132,215 153,235 Z" fill="url(#t-leaf-1)" />
                    </g>
                    <g className="origin-[164px_215px]" transform="translate(0, 20)">
                      <path d="M164,215 C185,230 207,225 219,210 C207,190 185,195 164,215 Z" fill="url(#t-leaf-2)" />
                    </g>
                    <g className="origin-[162px_160px]" transform="translate(0, 10)">
                      <path d="M162,160 C180,175 198,170 208,155 C198,135 180,140 162,160 Z" fill="url(#t-leaf-1)" />
                    </g>

                    {/* Flower bud branch */}
                    <path d="M155,151 Q135,146 125,154" fill="none" stroke="url(#tomato-stem)" strokeWidth="3" />
                    
                    {/* Star flower bud */}
                    <g transform="translate(125, 154)">
                      <circle cx="0" cy="0" r="8" fill="#4A7C3A" />
                      <circle cx="0" cy="0" r="3.5" fill="#F4D03F" />
                    </g>
                  </g>
                )}

                {/* Stage 5: Pollination & Fertilization (Flowers bloomed and petals slightly falling) */}
                {currentStageIndex === 5 && (
                  <g>
                    {/* Leaves */}
                    <g className="origin-[153px_235px]" transform="translate(0, 23)">
                      <path d="M153,235 C132,250 110,245 98,230 C110,210 132,215 153,235 Z" fill="url(#t-leaf-1)" />
                    </g>
                    <g className="origin-[164px_215px]" transform="translate(0, 20)">
                      <path d="M164,215 C185,230 207,225 219,210 C207,190 185,195 164,215 Z" fill="url(#t-leaf-2)" />
                    </g>

                    {/* Branch for flower */}
                    <path d="M155,151 Q135,146 125,154" fill="none" stroke="url(#tomato-stem)" strokeWidth="3.5" />

                    {/* Fully bloomed Star Flower */}
                    <g transform="translate(125, 154) scale(0.9)">
                      {/* 5 Yellow star petals */}
                      <path d="M0,0 C-5,-12 -10,-24 0,-28 C10,-24 5,-12 0,0 Z" fill="#F4D03F" />
                      <path d="M0,0 C8,-10 20,-18 22,-8 C24,2 12,8 0,0 Z" fill="#F4D03F" />
                      <path d="M0,0 C12,2 22,12 16,22 C10,32 5,16 0,0 Z" fill="#F4D03F" />
                      <path d="M0,0 C-12,2 -22,12 -16,22 C-10,32 -5,16 0,0 Z" fill="#F4D03F" />
                      <path d="M0,0 C-8,-10 -20,-18 -22,-8 C-24,2 -12,8 0,0 Z" fill="#F4D03F" />
                      
                      {/* Green center forming tomato sepal */}
                      <circle cx="0" cy="0" r="4.5" fill="#2ECC71" />
                    </g>
                  </g>
                )}

                {/* Stage 6: Fruit & Seed Formation (Hanging ripe red tomatoes!) */}
                {currentStageIndex === 6 && (
                  <g>
                    {/* Lush leaves canopy */}
                    <g className="origin-[153px_235px]" transform="translate(0, 23)">
                      <path d="M153,235 C132,250 110,245 98,230 C110,210 132,215 153,235 Z" fill="url(#t-leaf-1)" />
                    </g>
                    <g className="origin-[164px_215px]" transform="translate(0, 20)">
                      <path d="M164,215 C185,230 207,225 219,210 C207,190 185,195 164,215 Z" fill="url(#t-leaf-2)" />
                    </g>
                    <g className="origin-[155px_190px]" transform="translate(0, 14)">
                      <path d="M155,190 C136,205 116,200 106,185 C116,165 136,170 155,190 Z" fill="url(#t-leaf-1)" />
                    </g>

                    {/* Hanging Tomato stems */}
                    <path d="M156,130 Q110,122 95,137" fill="none" stroke="url(#tomato-stem)" strokeWidth="4" />
                    <path d="M158,163 Q210,153 225,168" fill="none" stroke="url(#tomato-stem)" strokeWidth="4" />

                    {/* Massive glossy ripe Tomatoes! */}
                    <g transform="translate(95, 137)">
                      <ellipse cx="0" cy="22" rx="20" ry="4" fill="black" opacity="0.15" />
                      <circle cx="0" cy="0" r="21" fill="url(#tomato-radial)" />
                      {/* Sepal cap */}
                      <path d="M-12,-12 L-2,-15 L-8,-6 L1,-12 L10,-11 L2,-15 L5,-18 L-2,-15 L-6,-18 Z" fill="#2ECC71" />
                      <ellipse cx="-7" cy="-7" rx="5" ry="3" transform="rotate(-25 -7 -7)" fill="white" opacity="0.6" />
                    </g>

                    <g transform="translate(225, 168)">
                      <ellipse cx="0" cy="18" rx="17" ry="3" fill="black" opacity="0.12" />
                      <circle cx="0" cy="0" r="17" fill="url(#tomato-radial)" />
                      <path d="M-10,-10 L-2,-13 L-7,-5 L1,-10 L9,-9 L2,-13 L5,-16 L-2,-13 L-5,-16 Z" fill="#2ECC71" />
                      <ellipse cx="-5" cy="-5" rx="4" ry="2.5" transform="rotate(-25 -5 -5)" fill="white" opacity="0.6" />
                    </g>
                  </g>
                )}
              </g>
            )}

            {/* ==================== SEED 4: MANGO ==================== */}
            {seed === "mango" && currentStageIndex > 0 && (
              <g id="mango-plant">
                
                {/* Thick tree trunk inside Mango style */}
                {currentStageIndex >= 3 && (
                  <motion.path
                    d="M160,345 C160,260 155,180 155,130"
                    fill="none"
                    stroke="url(#mango-trunk)"
                    strokeWidth={currentStageIndex === 6 ? "10" : "7.5"}
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ 
                      pathLength: 
                        currentStageIndex === 3 ? 0.70 :
                        currentStageIndex === 4 ? 0.82 :
                        currentStageIndex === 5 ? 0.92 : 1.0
                    }}
                    transition={{ type: "spring", stiffness: 45, damping: 15 }}
                  />
                )}

                {/* Stage 1: Germination (Thick bronze-red shoot) */}
                {currentStageIndex === 1 && (
                  <g>
                    <path d="M160,345 C158,332 154,324 154,320" fill="none" stroke="#D98880" strokeWidth="4.5" strokeLinecap="round" />
                    <g transform="translate(154, 320) scale(0.65)">
                      <path d="M0,0 C-10,-12 10,-12 0,0 Z" fill="url(#mango-leaf-young)" />
                    </g>
                  </g>
                )}

                {/* Stage 2: Seedling Stage (Upright woody stem with long drooping leaves) */}
                {currentStageIndex === 2 && (
                  <g>
                    <path d="M160,345 C158,310 155,285 155,270" fill="none" stroke="url(#mango-trunk)" strokeWidth="5.5" strokeLinecap="round" />
                    
                    {/* Drooping narrow lanceolate leaves */}
                    <g transform="translate(155, 270) scale(0.8) rotate(-35 0 0)">
                      <path d="M0,0 C-6,-25 6,-25 0,0" fill="url(#mango-leaf-young)" />
                    </g>
                    <g transform="translate(155, 270) scale(0.8) rotate(35 0 0)">
                      <path d="M0,0 C-6,-25 6,-25 0,0" fill="url(#mango-leaf-young)" />
                    </g>
                  </g>
                )}

                {/* Stage 3: Vegetative Growth (Sturdy trunk with glossy green/bronze canopy) */}
                {currentStageIndex === 3 && (
                  <g>
                    {/* Branches split */}
                    <path d="M155,180 Q130,140 120,130" fill="none" stroke="url(#mango-trunk)" strokeWidth="5" />
                    <path d="M155,180 Q180,140 190,130" fill="none" stroke="url(#mango-trunk)" strokeWidth="5" />

                    {/* Long Mango leaves */}
                    <g transform="translate(120, 130) scale(0.9) rotate(-65 0 0)"><path d="M0,0 C-6,-30 6,-30 0,0" fill="url(#mango-leaf-mature)" /></g>
                    <g transform="translate(120, 130) scale(0.9) rotate(-15 0 0)"><path d="M0,0 C-6,-30 6,-30 0,0" fill="url(#mango-leaf-young)" /></g>
                    <g transform="translate(190, 130) scale(0.9) rotate(65 0 0)"><path d="M0,0 C-6,-30 6,-30 0,0" fill="url(#mango-leaf-mature)" /></g>
                    <g transform="translate(190, 130) scale(0.9) rotate(15 0 0)"><path d="M0,0 C-6,-30 6,-30 0,0" fill="url(#mango-leaf-young)" /></g>
                  </g>
                )}

                {/* Stage 4: Budding & Flowering (Upright panicles of golden-pink tiny blooms) */}
                {currentStageIndex === 4 && (
                  <g>
                    <path d="M155,180 Q130,140 120,130" fill="none" stroke="url(#mango-trunk)" strokeWidth="5" />
                    <path d="M155,180 Q180,140 190,130" fill="none" stroke="url(#mango-trunk)" strokeWidth="5" />

                    {/* Mature Leaves */}
                    <g transform="translate(120, 130) scale(0.9) rotate(-65 0 0)"><path d="M0,0 C-6,-30 6,-30 0,0" fill="url(#mango-leaf-mature)" /></g>
                    <g transform="translate(190, 130) scale(0.9) rotate(65 0 0)"><path d="M0,0 C-6,-30 6,-30 0,0" fill="url(#mango-leaf-mature)" /></g>

                    {/* Upright golden flower panicles */}
                    <g transform="translate(145, 110) scale(0.9)">
                      {/* Branching panicle lines */}
                      <path d="M10,20 L10,0 L0,-10 L10,0 L20,-10" fill="none" stroke="#F1C40F" strokeWidth="2.5" />
                      {/* Buds dots */}
                      <circle cx="0" cy="-10" r="2.5" fill="#F39C12" />
                      <circle cx="20" cy="-10" r="2.5" fill="#F39C12" />
                      <circle cx="10" cy="-5" r="2" fill="#E67E22" />
                    </g>
                  </g>
                )}

                {/* Stage 5: Pollination & Fertilization (Tiny green mangoes starting to hang) */}
                {currentStageIndex === 5 && (
                  <g>
                    <path d="M155,180 Q130,140 120,130" fill="none" stroke="url(#mango-trunk)" strokeWidth="5" />
                    <path d="M155,180 Q180,140 190,130" fill="none" stroke="url(#mango-trunk)" strokeWidth="5" />
                    <g transform="translate(120, 130) scale(0.9) rotate(-65 0 0)"><path d="M0,0 C-6,-30 6,-30 0,0" fill="url(#mango-leaf-mature)" /></g>
                    <g transform="translate(190, 130) scale(0.9) rotate(65 0 0)"><path d="M0,0 C-6,-30 6,-30 0,0" fill="url(#mango-leaf-mature)" /></g>

                    {/* Hanging long stems for mangoes */}
                    <path d="M115,130 Q100,160 102,185" fill="none" stroke="#734D26" strokeWidth="1.5" />
                    <path d="M195,130 Q210,160 208,185" fill="none" stroke="#734D26" strokeWidth="1.5" />

                    {/* Tiny green kidney mangoes */}
                    <g transform="translate(102, 185) scale(0.75)">
                      <path d="M0,0 C-12,2 -12,20 0,22 C12,20 10,8 0,0 Z" fill="#2ECC71" />
                    </g>
                    <g transform="translate(208, 185) scale(0.75)">
                      <path d="M0,0 C-12,2 -12,20 0,22 C12,20 10,8 0,0 Z" fill="#2ECC71" />
                    </g>
                  </g>
                )}

                {/* Stage 6: Fruit & Seed Formation (Large heavy ripe yellow-red mangoes hanging!) */}
                {currentStageIndex === 6 && (
                  <g>
                    <path d="M155,180 Q130,140 115,120" fill="none" stroke="url(#mango-trunk)" strokeWidth="7" />
                    <path d="M155,180 Q180,140 195,120" fill="none" stroke="url(#mango-trunk)" strokeWidth="7" />
                    
                    {/* Fully developed leaves canopy */}
                    <g transform="translate(115, 120) scale(1) rotate(-65 0 0)"><path d="M0,0 C-6,-35 6,-35 0,0" fill="url(#mango-leaf-mature)" /></g>
                    <g transform="translate(115, 120) scale(0.9) rotate(-25 0 0)"><path d="M0,0 C-6,-35 6,-35 0,0" fill="url(#mango-leaf-young)" /></g>
                    <g transform="translate(195, 120) scale(1) rotate(65 0 0)"><path d="M0,0 C-6,-35 6,-35 0,0" fill="url(#mango-leaf-mature)" /></g>
                    <g transform="translate(195, 120) scale(0.9) rotate(25 0 0)"><path d="M0,0 C-6,-35 6,-35 0,0" fill="url(#mango-leaf-young)" /></g>

                    {/* Thick pendulous mango stems */}
                    <path d="M100,120 Q80,165 85,200" fill="none" stroke="#4D3319" strokeWidth="2.5" />
                    <path d="M210,120 Q230,165 225,200" fill="none" stroke="#4D3319" strokeWidth="2.5" />

                    {/* Plump large Mango fruits! */}
                    <g transform="translate(85, 200) scale(1.1)">
                      <ellipse cx="0" cy="18" rx="14" ry="4" fill="black" opacity="0.1" />
                      {/* Smooth kidney-like mango shape */}
                      <path d="M0,0 C-16,3 -20,32 0,36 C16,34 14,12 0,0" fill="url(#mango-fruit)" />
                      <ellipse cx="-4" cy="8" rx="4" ry="2.2" transform="rotate(-15 -4 8)" fill="white" opacity="0.5" />
                    </g>

                    <g transform="translate(225, 200) scale(1.15)">
                      <ellipse cx="0" cy="18" rx="14" ry="4" fill="black" opacity="0.1" />
                      <path d="M0,0 C-16,3 -20,32 0,36 C16,34 14,12 0,0" fill="url(#mango-fruit)" />
                      <ellipse cx="-4" cy="8" rx="4" ry="2.2" transform="rotate(-15 -4 8)" fill="white" opacity="0.5" />
                    </g>
                  </g>
                )}
              </g>
            )}

            {/* ==================== SEED 5: LEMON ==================== */}
            {seed === "lemon" && currentStageIndex > 0 && (
              <g id="lemon-plant">
                {/* Stage 1: Germination */}
                {currentStageIndex === 1 && (
                  <g>
                    <path d="M160,345 C158,335 152,328 152,325" fill="none" stroke="#2ECC71" strokeWidth="3.5" strokeLinecap="round" />
                    <g transform="translate(152, 325) scale(0.6)">
                      <path d="M0,10 C-8,5 -12,-5 0,-10 C12,-5 8,5 0,10 Z" fill="#2ECC71" />
                    </g>
                  </g>
                )}

                {/* Stage 2: Seedling Stage */}
                {currentStageIndex === 2 && (
                  <g>
                    <path d="M160,345 C155,325 156,305 152,290" fill="none" stroke="url(#lemon-trunk)" strokeWidth="4.5" strokeLinecap="round" />
                    <g transform="translate(142, 305) scale(0.7)">
                      <path d="M10,10 C-5,5 -10,-10 10,-10 Z" fill="#27AE60" />
                    </g>
                    <g transform="translate(162, 300) scale(0.7)">
                      <path d="M-10,10 C5,5 10,-10 -10,-10 Z" fill="#2ECC71" />
                    </g>
                  </g>
                )}

                {/* Stage 3: Vegetative Growth */}
                {currentStageIndex === 3 && (
                  <g>
                    <path d="M160,345 C160,280 152,210 148,170" fill="none" stroke="url(#lemon-trunk)" strokeWidth="5.5" strokeLinecap="round" />
                    <g transform="translate(140, 240) scale(0.8) rotate(-25)"><path d="M0,0 C-15,-10 -20,10 -5,15 C5,10 15,10 0,0 Z" fill="#27AE60" /></g>
                    <g transform="translate(160, 210) scale(0.8) rotate(25)"><path d="M0,0 C15,-10 20,10 5,15 C-5,10 -15,10 0,0 Z" fill="#2ECC71" /></g>
                    <g transform="translate(148, 170) scale(0.7)"><path d="M0,0 C-15,-10 -20,10 -5,15 C5,10 15,10 0,0 Z" fill="#2ECC71" /></g>
                  </g>
                )}

                {/* Stage 4: Budding & Flowering */}
                {currentStageIndex === 4 && (
                  <g>
                    <path d="M160,345 C160,280 152,210 148,170" fill="none" stroke="url(#lemon-trunk)" strokeWidth="5.5" strokeLinecap="round" />
                    <g transform="translate(140, 240) scale(0.8) rotate(-25)"><path d="M0,0 C-15,-10 -20,10 -5,15 C5,10 15,10 0,0 Z" fill="#27AE60" /></g>
                    <g transform="translate(160, 210) scale(0.8) rotate(25)"><path d="M0,0 C15,-10 20,10 5,15 C-5,10 -15,10 0,0 Z" fill="#2ECC71" /></g>
                    <g transform="translate(148, 170) scale(0.85)">
                      <circle cx="-6" cy="0" r="4.5" fill="#FFF" />
                      <circle cx="6" cy="0" r="4.5" fill="#FFF" />
                      <circle cx="0" cy="-6" r="4.5" fill="#FFF" />
                      <circle cx="0" cy="6" r="4.5" fill="#FFF" />
                      <circle cx="0" cy="0" r="4" fill="#F1C40F" />
                    </g>
                  </g>
                )}

                {/* Stage 5: Pollination & Fertilization */}
                {currentStageIndex === 5 && (
                  <g>
                    <path d="M160,345 C160,280 152,210 148,170" fill="none" stroke="url(#lemon-trunk)" strokeWidth="5.5" strokeLinecap="round" />
                    <g transform="translate(140, 240) scale(0.8) rotate(-25)"><path d="M0,0 C-15,-10 -20,10 -5,15 C5,10 15,10 0,0 Z" fill="#27AE60" /></g>
                    <g transform="translate(160, 210) scale(0.8) rotate(25)"><path d="M0,0 C15,-10 20,10 5,15 C-5,10 -15,10 0,0 Z" fill="#2ECC71" /></g>
                    <g transform="translate(148, 170) scale(0.7)">
                      <ellipse cx="0" cy="0" rx="6" ry="10" fill="#27AE60" />
                      <circle cx="0" cy="11" r="2" fill="#27AE60" />
                    </g>
                  </g>
                )}

                {/* Stage 6: Fruit & Seed Formation */}
                {currentStageIndex === 6 && (
                  <g>
                    <path d="M160,345 C160,280 152,210 148,170" fill="none" stroke="url(#lemon-trunk)" strokeWidth="6.5" strokeLinecap="round" />
                    <g transform="translate(140, 240) scale(0.9) rotate(-25)"><path d="M0,0 C-15,-10 -20,10 -5,15 C5,10 15,10 0,0 Z" fill="#1E8449" /></g>
                    <g transform="translate(160, 210) scale(0.9) rotate(25)"><path d="M0,0 C15,-10 20,10 5,15 C-5,10 -15,10 0,0 Z" fill="#27AE60" /></g>
                    <g transform="translate(130, 195) scale(1.15)">
                      <line x1="0" y1="-12" x2="0" y2="0" stroke="#7E5109" strokeWidth="2.5" />
                      <ellipse cx="0" cy="10" rx="11" ry="16" fill="url(#lemon-fruit)" />
                      <circle cx="0" cy="27" r="2.5" fill="#D4AC0D" />
                      <ellipse cx="-4" cy="5" rx="3" ry="1.5" transform="rotate(-15 -4 5)" fill="white" opacity="0.4" />
                    </g>
                    <g transform="translate(180, 230) scale(1.05)">
                      <line x1="0" y1="-12" x2="0" y2="0" stroke="#7E5109" strokeWidth="2" />
                      <ellipse cx="0" cy="10" rx="10" ry="15" fill="url(#lemon-fruit)" />
                      <circle cx="0" cy="26" r="2.2" fill="#D4AC0D" />
                      <ellipse cx="-3" cy="5" rx="2.5" ry="1.2" transform="rotate(-15 -3 5)" fill="white" opacity="0.4" />
                    </g>
                  </g>
                )}
              </g>
            )}

            {/* ==================== SEED 6: PEAR ==================== */}
            {seed === "pear" && currentStageIndex > 0 && (
              <g id="pear-plant">
                {/* Stage 1: Germination */}
                {currentStageIndex === 1 && (
                  <g>
                    <path d="M160,345 C158,335 152,328 152,325" fill="none" stroke="#2ECC71" strokeWidth="3.5" strokeLinecap="round" />
                    <g transform="translate(152, 325) scale(0.6)">
                      <path d="M0,10 C-8,5 -12,-5 0,-10 C12,-5 8,5 0,10 Z" fill="#2ECC71" />
                    </g>
                  </g>
                )}

                {/* Stage 2: Seedling Stage */}
                {currentStageIndex === 2 && (
                  <g>
                    <path d="M160,345 C155,325 156,305 152,290" fill="none" stroke="url(#pear-trunk)" strokeWidth="4.5" strokeLinecap="round" />
                    <g transform="translate(142, 305) scale(0.7)">
                      <path d="M10,10 C-5,5 -10,-10 10,-10 Z" fill="#196F3D" />
                    </g>
                    <g transform="translate(162, 300) scale(0.7)">
                      <path d="M-10,10 C5,5 10,-10 -10,-10 Z" fill="#2ECC71" />
                    </g>
                  </g>
                )}

                {/* Stage 3: Vegetative Growth */}
                {currentStageIndex === 3 && (
                  <g>
                    <path d="M160,345 C160,280 152,210 148,170" fill="none" stroke="url(#pear-trunk)" strokeWidth="5.5" strokeLinecap="round" />
                    <g transform="translate(140, 240) scale(0.8) rotate(-25)"><path d="M0,0 C-15,-10 -20,10 -5,15 C5,10 15,10 0,0 Z" fill="#196F3D" /></g>
                    <g transform="translate(160, 210) scale(0.8) rotate(25)"><path d="M0,0 C15,-10 20,10 5,15 C-5,10 -15,10 0,0 Z" fill="#2ECC71" /></g>
                    <g transform="translate(148, 170) scale(0.7)"><path d="M0,0 C-15,-10 -20,10 -5,15 C5,10 15,10 0,0 Z" fill="#2ECC71" /></g>
                  </g>
                )}

                {/* Stage 4: Budding & Flowering */}
                {currentStageIndex === 4 && (
                  <g>
                    <path d="M160,345 C160,280 152,210 148,170" fill="none" stroke="url(#pear-trunk)" strokeWidth="5.5" strokeLinecap="round" />
                    <g transform="translate(140, 240) scale(0.8) rotate(-25)"><path d="M0,0 C-15,-10 -20,10 -5,15 C5,10 15,10 0,0 Z" fill="#196F3D" /></g>
                    <g transform="translate(160, 210) scale(0.8) rotate(25)"><path d="M0,0 C15,-10 20,10 5,15 C-5,10 -15,10 0,0 Z" fill="#2ECC71" /></g>
                    <g transform="translate(148, 170) scale(0.85)">
                      <circle cx="-6" cy="0" r="4.5" fill="#FADBD8" />
                      <circle cx="6" cy="0" r="4.5" fill="#FADBD8" />
                      <circle cx="0" cy="-6" r="4.5" fill="#FADBD8" />
                      <circle cx="0" cy="6" r="4.5" fill="#FADBD8" />
                      <circle cx="0" cy="0" r="4" fill="#C0392B" />
                    </g>
                  </g>
                )}

                {/* Stage 5: Pollination & Fertilization */}
                {currentStageIndex === 5 && (
                  <g>
                    <path d="M160,345 C160,280 152,210 148,170" fill="none" stroke="url(#pear-trunk)" strokeWidth="5.5" strokeLinecap="round" />
                    <g transform="translate(140, 240) scale(0.8) rotate(-25)"><path d="M0,0 C-15,-10 -20,10 -5,15 C5,10 15,10 0,0 Z" fill="#196F3D" /></g>
                    <g transform="translate(160, 210) scale(0.8) rotate(25)"><path d="M0,0 C15,-10 20,10 5,15 C-5,10 -15,10 0,0 Z" fill="#2ECC71" /></g>
                    <g transform="translate(148, 170) scale(0.7)">
                      <path d="M-4,0 C-3,-6 3,-6 4,0 C5,6 10,8 6,15 C2,22 -2,22 -6,15 C-10,8 -5,6 -4,0 Z" fill="#27AE60" />
                    </g>
                  </g>
                )}

                {/* Stage 6: Fruit & Seed Formation */}
                {currentStageIndex === 6 && (
                  <g>
                    <path d="M160,345 C160,280 152,210 148,170" fill="none" stroke="url(#pear-trunk)" strokeWidth="6.5" strokeLinecap="round" />
                    <g transform="translate(140, 240) scale(0.9) rotate(-25)"><path d="M0,0 C-15,-10 -20,10 -5,15 C5,10 15,10 0,0 Z" fill="#115E2E" /></g>
                    <g transform="translate(160, 210) scale(0.9) rotate(25)"><path d="M0,0 C15,-10 20,10 5,15 C-5,10 -15,10 0,0 Z" fill="#1E8449" /></g>
                    <g transform="translate(125, 190) scale(1.1)">
                      <line x1="0" y1="-12" x2="0" y2="0" stroke="#7E5109" strokeWidth="2.5" />
                      <path d="M-6,0 C-4,-8 4,-8 6,0 C8,8 15,12 11,24 C7,35 -7,35 -11,24 C-15,12 -8,8 -6,0 Z" fill="url(#pear-fruit)" />
                      <ellipse cx="-4" cy="12" rx="4" ry="2.2" transform="rotate(-15 -4 12)" fill="white" opacity="0.45" />
                    </g>
                    <g transform="translate(180, 220) scale(1.0)">
                      <line x1="0" y1="-12" x2="0" y2="0" stroke="#7E5109" strokeWidth="2" />
                      <path d="M-5,0 C-3,-7 3,-7 5,0 C7,7 13,10 9,21 C5,30 -5,30 -9,21 C-13,10 -7,7 -5,0 Z" fill="url(#pear-fruit)" />
                      <ellipse cx="-3" cy="10" rx="3.5" ry="2.0" transform="rotate(-15 -3 10)" fill="white" opacity="0.4" />
                    </g>
                  </g>
                )}
              </g>
            )}

            {/* ==================== FRONT DECORATION: WILD FLOWERS AND GRASS OVERLAYS ==================== */}
            <g id="front-decorations">
              {/* Sprouted base grass overlay for plant root stability */}
              <ellipse cx="160" cy="342" rx="35" ry="8" fill="#1B4F1C" opacity="0.12" />
              
              {/* Wildflowers */}
              <g transform="translate(70, 345) scale(0.7)">
                <line x1="0" y1="0" x2="0" y2="25" stroke="#1B4F1C" strokeWidth="2" />
                <circle cx="-5" cy="-5" r="4" fill="#FFF9E6" />
                <circle cx="5" cy="-5" r="4" fill="#FFF9E6" />
                <circle cx="-5" cy="5" r="4" fill="#FFF9E6" />
                <circle cx="5" cy="5" r="4" fill="#FFF9E6" />
                <circle cx="0" cy="0" r="3.5" fill="#F4D03F" />
              </g>

              <g transform="translate(250, 350) scale(0.65)">
                <line x1="0" y1="0" x2="2" y2="25" stroke="#1B4F1C" strokeWidth="2" />
                <circle cx="-6" cy="0" r="4.5" fill="#FADBD8" />
                <circle cx="6" cy="0" r="4.5" fill="#FADBD8" />
                <circle cx="0" cy="-6" r="4.5" fill="#FADBD8" />
                <circle cx="0" cy="6" r="4.5" fill="#FADBD8" />
                <circle cx="0" cy="0" r="4" fill="#E74C3C" />
              </g>
            </g>
          </svg>
        </div>
      </div>

      {/* ==================== ACTIVE GROWTH STAGE INFORMATION PANEL ==================== */}
      <div className="w-full max-w-md bg-white/85 backdrop-blur-md border border-emerald-100 rounded-[2rem] p-5 shadow-xl mt-3 animate-fade-in relative z-10 flex flex-col sm:flex-row items-start gap-4">
        
        {/* Dynamic icon box based on streak */}
        <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center shrink-0">
          {streak > 0 ? (
            <Flame className="w-6 h-6 text-emerald-700 animate-pulse" />
          ) : (
            <Info className="w-6 h-6 text-stone-400" />
          )}
        </div>

        {/* Text Area */}
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center justify-between gap-1 mb-1">
            <h4 className="text-sm font-serif font-black text-emerald-950 flex items-center gap-1">
              {title}
            </h4>
            <span className="text-[10px] font-black uppercase bg-emerald-100 text-emerald-800 px-2.5 py-0.5 rounded-full shadow-xs">
              {getSeedLocalizedName()}
            </span>
          </div>

          {description && (
            <p className="text-xs text-stone-600 leading-relaxed font-semibold mt-1">
              {description}
            </p>
          )}

          {/* Stepper progress dots */}
          <div className="flex items-center gap-1.5 mt-3 pt-2.5 border-t border-emerald-50">
            {[0, 1, 2, 3, 4, 5, 6].map((i) => {
              const isActive = currentStageIndex >= i;
              const isCurrent = currentStageIndex === i;
              return (
                <div 
                  key={i} 
                  className={`h-1.5 rounded-full transition-all duration-500 ${
                    isCurrent 
                      ? "w-6 bg-emerald-700" 
                      : isActive 
                        ? "w-2 bg-emerald-700/60" 
                        : "w-2 bg-stone-200"
                  }`} 
                  title={`Stage ${i}`}
                />
              );
            })}
            <span className="text-[9px] font-bold text-stone-400 ml-auto flex items-center gap-0.5">
              <Sparkles className="w-3 h-3 text-emerald-600" /> {streak} day streak
            </span>
          </div>
        </div>
      </div>

    </div>
  );
}
