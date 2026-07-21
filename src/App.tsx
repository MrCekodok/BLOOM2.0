import { useState, useEffect } from "react";
import { LogEntry, JournalEntry } from "./types";
import Header from "./components/Header";
import DailyCheckIn from "./components/DailyCheckIn";
import StreakCalendar from "./components/StreakCalendar";
import TourGuide from "./components/TourGuide";
import BoxBreathing from "./components/BoxBreathing";
import Journal from "./components/Journal";
import UserAccount from "./components/UserAccount";
import FlowerPot from "./components/FlowerPot";
import { Activity, Phone, ChevronRight, ArrowRight, ArrowLeft } from "lucide-react";
import { Language, translate } from "./translations";
import LogoutScreen from "./components/LogoutScreen";
import { motion } from "motion/react";
import SeedSelection from "./components/SeedSelection";

export default function App() {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [journals, setJournals] = useState<JournalEntry[]>([]);
  const [seedType, setSeedType] = useState<string>(() => {
    if (typeof window !== "undefined") {
      const active = localStorage.getItem("bloom_current_user");
      if (active) {
        return localStorage.getItem(`bloom_seed_type_${active}`) || "";
      }
    }
    return "";
  });

  // Local date helper to avoid timezone shifts
  const getLocalDateString = (d: Date = new Date()) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  // Keep track of the actual, live real-world date to detect structural date changes
  const [realLocalDate, setRealLocalDate] = useState<string>(() => getLocalDateString());

  // Simulation/Working tracking day state
  const [currentDateStr, setCurrentDateStr] = useState<string>(() => {
    const liveToday = getLocalDateString();
    if (typeof window !== "undefined") {
      const lastKnownReal = localStorage.getItem("bloom_last_known_real_date");
      if (lastKnownReal && lastKnownReal !== liveToday) {
        // A new day in the normal calendar has arrived! Reset active date back to the exact date
        localStorage.setItem("bloom_last_known_real_date", liveToday);
        localStorage.setItem("bloom_simulated_date", liveToday);
        return liveToday;
      } else {
        localStorage.setItem("bloom_last_known_real_date", liveToday);
      }
      const saved = localStorage.getItem("bloom_simulated_date");
      if (saved) return saved;
    }
    return liveToday;
  });

  const handleCurrentDateChange = (newDate: string) => {
    setCurrentDateStr(newDate);
    localStorage.setItem("bloom_simulated_date", newDate);
  };

  // Periodically check if the physical real-world day has advanced
  useEffect(() => {
    const checkRealDayShift = () => {
      const liveRealDate = getLocalDateString();
      if (liveRealDate !== realLocalDate) {
        // Day changed in normal calendar! Automatically change current day to the exact date
        setRealLocalDate(liveRealDate);
        setCurrentDateStr(liveRealDate);
        localStorage.setItem("bloom_last_known_real_date", liveRealDate);
        localStorage.setItem("bloom_simulated_date", liveRealDate);
      }
    };

    const interval = setInterval(checkRealDayShift, 5000);
    return () => clearInterval(interval);
  }, [realLocalDate]);

  const [currentAvatarId, setCurrentAvatarId] = useState<string>("peony");
  const [confirmWipe, setConfirmWipe] = useState(false);
  const [language, setLanguage] = useState<Language>(
    (localStorage.getItem("bloom_language") as Language) || "en"
  );
  
  const [showLogoutOverlay, setShowLogoutOverlay] = useState(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("bloom_just_logged_out") === "true";
    }
    return false;
  });

  const handleCloseLogoutOverlay = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("bloom_just_logged_out");
    }
    setShowLogoutOverlay(false);
  };

  const handleLanguageChange = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem("bloom_language", lang);
  };

  // Safely restore user logs & journal entries from localStorage on load
  const [activeUser, setActiveUser] = useState<string | null>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("bloom_current_user") || null;
    }
    return null;
  });

  const [currentPage, setCurrentPage] = useState<"did_consume" | "plant_progress" | "home">(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("bloom_current_page");
      if (saved === "did_consume" || saved === "plant_progress" || saved === "home") {
        return saved;
      }
    }
    return "did_consume";
  });

  const handleSetCurrentPage = (page: "did_consume" | "plant_progress" | "home") => {
    setCurrentPage(page);
    localStorage.setItem("bloom_current_page", page);
  };

  useEffect(() => {
    // Proactively delete older data versions to ensure a completely fresh start
    localStorage.removeItem("bloom_recovery_logs_raw");
    localStorage.removeItem("bloom_recovery_logs");
    localStorage.removeItem("bloom_recovery_logs_v2");
    
    if (activeUser) {
      const savedSeedType = localStorage.getItem(`bloom_seed_type_${activeUser}`);
      setSeedType(savedSeedType || "");

      const saved = localStorage.getItem(`bloom_recovery_logs_v4_${activeUser}`);
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          setLogs(parsed);
        } catch (err) {
          console.error("Error parsing saved recovery logs:", err);
          setLogs([]);
        }
      } else {
        // Import legacy global logs if they exist during initial migration
        const oldLogs = localStorage.getItem("bloom_recovery_logs_v4");
        if (oldLogs) {
          try {
            const parsed = JSON.parse(oldLogs);
            setLogs(parsed);
            localStorage.setItem(`bloom_recovery_logs_v4_${activeUser}`, oldLogs);
          } catch (e) {
            setLogs([]);
          }
        } else {
          setLogs([]);
        }
      }

      const savedJournals = localStorage.getItem(`bloom_journal_entries_v4_${activeUser}`);
      if (savedJournals) {
        try {
          setJournals(JSON.parse(savedJournals));
        } catch (err) {
          console.error("Error parsing saved journals:", err);
          setJournals([]);
        }
      } else {
        const oldJournals = localStorage.getItem("bloom_journal_entries_v4");
        if (oldJournals) {
          try {
            const parsed = JSON.parse(oldJournals);
            setJournals(parsed);
            localStorage.setItem(`bloom_journal_entries_v4_${activeUser}`, oldJournals);
          } catch (e) {
            setJournals([]);
          }
        } else {
          setJournals([]);
        }
      }
    } else {
      // If user logs out, all data completely vanishes
      setLogs([]);
      setJournals([]);
      setSeedType("");
    }
  }, [activeUser]);



  // Synchronize changes to cloud backend DB for instant cross-device access!
  useEffect(() => {
    if (!activeUser) return;

    const syncToCloud = async () => {
      try {
        await fetch("/api/sync/push", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            username: activeUser,
            logs,
            journals,
            seedType
          })
        });
      } catch (err) {
        console.warn("Auto-sync could not reach server. Updates stored locally.", err);
      }
    };

    const timer = setTimeout(() => {
      syncToCloud();
    }, 1200);

    return () => clearTimeout(timer);
  }, [logs, journals, activeUser, seedType]);

  // Register Service Worker and proactively ask for notification permission on first load if logged in
  useEffect(() => {
    if ("serviceWorker" in navigator && "PushManager" in window) {
      // Register service worker
      navigator.serviceWorker.register("/sw.js")
        .then((reg) => {
          console.log("Service Worker registered successfully:", reg);
        })
        .catch((err) => {
          console.error("Service Worker registration failed:", err);
        });
    }
  }, []);

  // Request notification permission on first load if logged in and permission is default
  useEffect(() => {
    if (!activeUser) return;
    if (!("Notification" in window) || !("serviceWorker" in navigator) || !("PushManager" in window)) return;

    if (Notification.permission === "default") {
      const askPermission = async () => {
        try {
          const permission = await Notification.requestPermission();
          if (permission === "granted") {
            const registration = await navigator.serviceWorker.ready;
            
            // Get VAPID public key
            const keyRes = await fetch("/api/notifications/vapid-public-key");
            const keyData = await keyRes.json();
            if (keyData.publicKey) {
              // Convert base64
              const padding = "=".repeat((4 - (keyData.publicKey.length % 4)) % 4);
              const base64 = (keyData.publicKey + padding).replace(/\-/g, "+").replace(/_/g, "/");
              const rawData = window.atob(base64);
              const convertedVapidKey = new Uint8Array(rawData.length);
              for (let i = 0; i < rawData.length; ++i) {
                convertedVapidKey[i] = rawData.charCodeAt(i);
              }

              const subscription = await registration.pushManager.subscribe({
                userVisibleOnly: true,
                applicationServerKey: convertedVapidKey
              });

              // Register on backend
              const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC";
              await fetch("/api/notifications/subscribe", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  username: activeUser,
                  subscription,
                  enabled: true,
                  time: "19:00",
                  timezone
                })
              });
            }
          }
        } catch (err) {
          console.error("Error auto-prompting push notification subscription:", err);
        }
      };

      // Delay prompt slightly so it doesn't pop up instantly, making it feel organic and warm
      const promptTimer = setTimeout(() => {
        askPermission();
      }, 3000);
      return () => clearTimeout(promptTimer);
    }
  }, [activeUser]);

  const handleClearAll = () => {
    // Clear all recovery data versions
    localStorage.removeItem("bloom_recovery_logs_raw");
    localStorage.removeItem("bloom_recovery_logs");
    localStorage.removeItem("bloom_recovery_logs_v2");
    localStorage.removeItem("bloom_recovery_logs_v4");

    if (activeUser) {
      localStorage.removeItem(`bloom_recovery_logs_v4_${activeUser}`);
      localStorage.removeItem(`bloom_journal_entries_v4_${activeUser}`);
      localStorage.removeItem(`bloom_seed_type_${activeUser}`);
    }
    
    // Clear all general journals
    localStorage.removeItem("bloom_journal_entries_v4");
    
    // Clear background notifications preference state
    localStorage.removeItem("bloom_reminders_enabled");
    localStorage.removeItem("bloom_reminder_time");
    localStorage.removeItem("bloom_last_notified_date");

    setLogs([]);
    setJournals([]);
    
    // Reload dynamically to apply changes. Since we do not delete bloom_current_user or bloom_registered_users, they remain logged in!
    window.location.reload();
  };

  const handleAddJournal = (text: string) => {
    const TODAY_STR = currentDateStr;
    const newEntry: JournalEntry = {
      id: `journal-${Date.now()}`,
      date: TODAY_STR,
      text: text,
      timestamp: new Date().toISOString()
    };
    setJournals((prev) => {
      const updated = [...prev, newEntry];
      if (activeUser) {
        localStorage.setItem(`bloom_journal_entries_v4_${activeUser}`, JSON.stringify(updated));
      }
      localStorage.setItem("bloom_journal_entries_v4", JSON.stringify(updated));
      return updated;
    });
  };

  const handleDeleteJournal = (id: string) => {
    setJournals((prev) => {
      const updated = prev.filter(item => item.id !== id);
      if (activeUser) {
        localStorage.setItem(`bloom_journal_entries_v4_${activeUser}`, JSON.stringify(updated));
      }
      localStorage.setItem("bloom_journal_entries_v4", JSON.stringify(updated));
      return updated;
    });
  };

  const handleLogAdded = (newEntry: LogEntry) => {
    setLogs((prev) => {
      // Avoid duplicates for same habit on same date
      const filtered = prev.filter(l => !(l.date === newEntry.date && l.habit === newEntry.habit));
      const updated = [...filtered, newEntry];
      if (activeUser) {
        localStorage.setItem(`bloom_recovery_logs_v4_${activeUser}`, JSON.stringify(updated));
      }
      localStorage.setItem("bloom_recovery_logs_v4", JSON.stringify(updated));
      return updated;
    });
  };

  const handleToggleDay = (
    dateString: string, 
    consumed: boolean, 
    habit: any, 
    reason?: string, 
    solution?: string
  ) => {
    setLogs((prev) => {
      // Remove previous entry for same date and habit
      const filtered = prev.filter(l => !(l.date === dateString && l.habit === habit));
      
      const newLog: LogEntry = {
        id: `retro-${Date.now()}`,
        date: dateString,
        habit: habit || "vape",
        consumed: consumed,
        reason: reason,
        solution: solution,
        timestamp: new Date().toISOString()
      };

      const updated = [...filtered, newLog];
      if (activeUser) {
        localStorage.setItem(`bloom_recovery_logs_v4_${activeUser}`, JSON.stringify(updated));
      }
      localStorage.setItem("bloom_recovery_logs_v4", JSON.stringify(updated));
      return updated;
    });
  };

  // Habit metrics calculator for analytical self-awareness
  const getTriggerStats = () => {
    const consumedLogs = logs.filter(l => l.consumed && l.reason);
    const triggers: { [key: string]: number } = {};
    
    consumedLogs.forEach(entry => {
      const text = entry.reason?.toLowerCase() || "";
      if (text.includes("stress") || text.includes("anxious") || text.includes("exam") || text.includes("study") || text.includes("school")) {
        triggers["Deep Stress / Exams"] = (triggers["Deep Stress / Exams"] || 0) + 1;
      } else if (text.includes("friend") || text.includes("peer") || text.includes("party") || text.includes("social") || text.includes("cool")) {
        triggers["Peer Environment"] = (triggers["Peer Environment"] || 0) + 1;
      } else if (text.includes("bore") || text.includes("nothing") || text.includes("idle")) {
        triggers["Boredom & Free Time"] = (triggers["Boredom & Free Time"] || 0) + 1;
      } else {
        triggers["Fatigue & Others"] = (triggers["Fatigue & Others"] || 0) + 1;
      }
    });

    const total = Object.values(triggers).reduce((sum, val) => sum + val, 0);
    return Object.entries(triggers).map(([category, count]) => ({
      category,
      percentage: total > 0 ? Math.round((count / total) * 100) : 0,
      count
    })).sort((a,b) => b.percentage - a.percentage);
  };

  const stats = getTriggerStats();

  const handleLogout = () => {
    localStorage.removeItem("bloom_current_user");
    localStorage.setItem("bloom_just_logged_out", "true");
    setActiveUser(null);
    window.location.reload();
  };

  const isCompactPage = !activeUser || currentPage !== "home";

  return (
    <div className={`min-h-screen ${isCompactPage ? "h-screen h-[100dvh] overflow-hidden py-2 sm:py-3 md:py-4 flex flex-col justify-between" : "pb-12 pt-6"} px-4 sm:px-6 bg-gradient-to-br from-[#E2ECE9] via-[#D3E4DE] to-[#C2D6CE] relative overflow-hidden`}>
      {/* Sunlit Greenhouse Conservatory Backdrop SVG Background */}
      <div className="absolute inset-0 pointer-events-none opacity-30 select-none z-0">
        <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
          {/* Glass pane division frames */}
          <line x1="-100" y1="0" x2="800" y2="900" stroke="#FFFFFF" strokeWidth="8" opacity="0.6" />
          <line x1="200" y1="-100" x2="1100" y2="800" stroke="#FFFFFF" strokeWidth="8" opacity="0.6" />
          <line x1="500" y1="-100" x2="1400" y2="800" stroke="#FFFFFF" strokeWidth="8" opacity="0.6" />
          
          <line x1="0" y1="600" x2="1800" y2="600" stroke="#FFFFFF" strokeWidth="5" opacity="0.6" />
          <line x1="0" y1="250" x2="1800" y2="250" stroke="#FFFFFF" strokeWidth="5" opacity="0.6" />

          {/* Glowing Sunlight flares */}
          <circle cx="200" cy="50" r="180" fill="url(#glass-sunlight)" />
          <circle cx="950" cy="180" r="220" fill="url(#glass-sunlight)" />
          
          {/* Climbing conservatory hanging leaves/vines at top corners */}
          <path d="M0,0 Q180,60 250,-10 M0,80 Q140,110 200,40 M0,160 Q100,140 120,90" fill="none" stroke="#2D5A27" strokeWidth="3" opacity="0.45" />
          <path d="M1200,0 Q1050,80 980,-20 M1200,90 Q1110,120 1060,50" fill="none" stroke="#2D5A27" strokeWidth="3" opacity="0.45" />
          
          {/* Subtle leaves silhouetted */}
          <path d="M40,25 C25,50 60,60 50,25 Z" fill="#1E3F20" opacity="0.15" />
          <path d="M140,40 C125,70 170,80 155,40 Z" fill="#2E5A27" opacity="0.12" />
          <path d="M1040,30 C1025,60 1070,70 1055,30 Z" fill="#2E5A27" opacity="0.12" />
        </svg>
      </div>

      <div className={`max-w-4xl mx-auto ${isCompactPage ? "space-y-3 flex-1 flex flex-col justify-center py-1 lg:py-2 max-h-full overflow-hidden" : "space-y-6"} relative z-10 w-full`}>
        
        {/* Serene Floating Header with glassmorphic design - Only on Home page when authenticated */}
        {activeUser && currentPage === "home" && (
          <div className="bg-white/85 backdrop-blur-md border border-white/55 shadow-xl relative z-10 rounded-[2rem] p-6">
            <Header onAvatarChanged={(avatarId) => setCurrentAvatarId(avatarId)} logs={logs} activeUser={activeUser} language={language} currentDateStr={currentDateStr} onLogout={handleLogout} compact={false} />
          </div>
        )}

        {activeUser && currentPage === "home" && (
          /* Modern visual stepper for navigation */
          <div className="flex flex-wrap justify-center items-center gap-2 md:gap-4 bg-white/85 backdrop-blur-md border border-white/55 shadow-md relative z-10 w-full animate-fade-in select-none rounded-[2rem] px-4 py-3">
            {/* Step 1: Check-in */}
            <button
              onClick={() => handleSetCurrentPage("did_consume")}
              className={`flex items-center gap-2 px-4.5 py-2 rounded-full text-xs font-black transition-all cursor-pointer ${
                currentPage === "did_consume"
                  ? "bg-emerald-700 text-white shadow-sm hover:bg-emerald-750"
                  : "text-emerald-950 hover:bg-emerald-50/80"
              }`}
            >
              <span className={`flex items-center justify-center w-5 h-5 rounded-full text-[10px] font-black border ${currentPage === "did_consume" ? "bg-white/20 border-white text-white" : "bg-emerald-100 border-emerald-200 text-emerald-800"}`}>1</span>
              {translate(language, "navCheckIn")}
            </button>

            {/* Divider */}
            <ChevronRight className="w-4 h-4 text-emerald-800/40 hidden sm:block" />

            {/* Step 2: Digital Plant */}
            <button
              onClick={() => handleSetCurrentPage("plant_progress")}
              className={`flex items-center gap-2 px-4.5 py-2 rounded-full text-xs font-black transition-all cursor-pointer ${
                currentPage === "plant_progress"
                  ? "bg-emerald-700 text-white shadow-sm hover:bg-emerald-750"
                  : "text-emerald-950 hover:bg-emerald-50/80"
              }`}
            >
              <span className={`flex items-center justify-center w-5 h-5 rounded-full text-[10px] font-black border ${currentPage === "plant_progress" ? "bg-white/20 border-white text-white" : "bg-emerald-100 border-emerald-200 text-emerald-800"}`}>2</span>
              {translate(language, "navPlant")}
            </button>

            {/* Divider */}
            <ChevronRight className="w-4 h-4 text-emerald-800/40 hidden sm:block" />

            {/* Step 3: Home Dashboard */}
            <button
              onClick={() => handleSetCurrentPage("home")}
              className={`flex items-center gap-2 px-4.5 py-2 rounded-full text-xs font-black transition-all cursor-pointer ${
                currentPage === "home"
                  ? "bg-emerald-700 text-white shadow-sm hover:bg-emerald-750"
                  : "text-emerald-950 hover:bg-emerald-50/80"
              }`}
            >
              <span className={`flex items-center justify-center w-5 h-5 rounded-full text-[10px] font-black border ${currentPage === "home" ? "bg-white/20 border-white text-white" : "bg-emerald-100 border-emerald-200 text-emerald-800"}`}>3</span>
              {translate(language, "navHome")}
            </button>
          </div>
        )}

        {!activeUser ? (
          /* PAGE 1: Authentication & Onboarding Sign Up / Sign In Screen */
          <div className="flex justify-center w-full relative z-10 pt-2 pb-4">
            <div className="w-full max-w-lg relative px-4 md:px-0">
              
              {/* Left Side Entertaining Companion: Swaying Happy Sprout growing on Grass */}
              <div className="absolute -left-16 sm:-left-20 md:-left-24 lg:-left-32 bottom-2 w-14 sm:w-16 md:w-24 pointer-events-none select-none z-10 hidden sm:flex flex-col items-center">
                <motion.div
                  animate={{ y: [0, -3, 0] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  className="w-full flex flex-col items-center"
                >
                  {/* Floating Heart / Bloom Particle */}
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.5 }}
                    animate={{ opacity: [0, 0.9, 0], y: [-15, -45, -60], x: [0, -10, 10, 0], scale: [0.8, 1.2, 0.9] }}
                    transition={{ repeat: Infinity, duration: 4, ease: "easeOut" }}
                    className="absolute top-0 text-[#E74C3C] text-xs sm:text-sm font-bold drop-shadow-xs"
                  >
                    🌸
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.5 }}
                    animate={{ opacity: [0, 0.8, 0], y: [-10, -35, -50], x: [10, 5, -10, 5], scale: [0.6, 1, 0.7] }}
                    transition={{ repeat: Infinity, duration: 4.5, delay: 1.5, ease: "easeOut" }}
                    className="absolute top-0 text-amber-400 text-xs sm:text-xs font-bold drop-shadow-xs"
                  >
                    ✨
                  </motion.div>

                  <svg viewBox="0 0 100 120" className="w-full h-auto drop-shadow-md">
                    {/* Glowing halo background */}
                    <circle cx="50" cy="55" r="30" fill="#EAFAF1" opacity="0.65" />
                    
                    {/* Quiet Cute Grass Mound instead of flower pot */}
                    <ellipse cx="50" cy="108" rx="24" ry="8" fill="#503A2E" />
                    <ellipse cx="50" cy="104" rx="22" ry="6" fill="#1E5C2F" />
                    <path d="M28,102 Q50,94 72,102 Q60,110 50,110 Q40,110 28,102 Z" fill="#2ECC71" />
                    <circle cx="36" cy="98" r="2" fill="#F4D03F" />
                    <circle cx="64" cy="99" r="1.5" fill="#F4D03F" />

                    {/* Swaying Stem and Sprout Body */}
                    <motion.g
                      animate={{ rotate: [-4, 4, -4] }}
                      transition={{ repeat: Infinity, duration: 3.5, ease: "easeInOut" }}
                      className="origin-[50px_100px]"
                    >
                      {/* Stem */}
                      <path
                        d="M50,96 Q48,70 50,45"
                        fill="none"
                        stroke="#27AE60"
                        strokeWidth="4"
                        strokeLinecap="round"
                      />

                      {/* Cute Swaying Left Leaf */}
                      <motion.path
                        d="M48,75 Q32,70 28,80 Q40,88 48,77"
                        fill="#2ECC71"
                        animate={{ rotate: [-8, 8, -8] }}
                        transition={{ repeat: Infinity, duration: 2.8, ease: "easeInOut" }}
                        className="origin-[48px_75px]"
                      />

                      {/* Cute Swaying Right Leaf */}
                      <motion.path
                        d="M52,65 Q68,60 72,70 Q60,78 52,67"
                        fill="#2ECC71"
                        animate={{ rotate: [6, -6, 6] }}
                        transition={{ repeat: Infinity, duration: 3.2, ease: "easeInOut" }}
                        className="origin-[52px_65px]"
                      />

                      {/* Chubby Sprout Head / Cute Face */}
                      <g transform="translate(50, 42)">
                        {/* Bulb head */}
                        <circle cx="0" cy="0" r="18" fill="#58D68D" />
                        <circle cx="0" cy="0" r="16" fill="#82E0AA" />

                        {/* Blinking Smiling Eyes */}
                        <motion.g
                          animate={{ scaleY: [1, 0.1, 1, 1, 0.1, 1] }}
                          transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
                          className="origin-center"
                        >
                          {/* Eyes */}
                          <circle cx="-6" cy="-2" r="2" fill="#2C3E50" />
                          <circle cx="6" cy="-2" r="2" fill="#2C3E50" />
                          
                          {/* Highlights */}
                          <circle cx="-7" cy="-3" r="0.7" fill="#FFF" />
                          <circle cx="5" cy="-3" r="0.7" fill="#FFF" />
                        </motion.g>

                        {/* Happy rosy cheeks */}
                        <circle cx="-11" cy="3" r="2.5" fill="#E74C3C" opacity="0.6" />
                        <circle cx="11" cy="3" r="2.5" fill="#E74C3C" opacity="0.6" />

                        {/* Content little smile */}
                        <path d="M-3,3 Q0,6 3,3" fill="none" stroke="#2C3E50" strokeWidth="1.2" strokeLinecap="round" />

                        {/* Playful yellow bloom crown on top of the head */}
                        <path d="M-4,-16 Q0,-24 4,-16" fill="#F4D03F" stroke="#F1C40F" strokeWidth="1" />
                        <circle cx="0" cy="-22" r="2.5" fill="#F39C12" className="animate-ping [animation-duration:2s]" />
                        <circle cx="0" cy="-22" r="2" fill="#F1C40F" />
                      </g>
                    </motion.g>
                  </svg>
                  <span className="hidden md:inline-block text-[9px] font-mono font-bold text-emerald-800/90 mt-1 bg-emerald-100/60 px-2.5 py-0.5 rounded-full border border-emerald-200/50 uppercase tracking-wider">
                    {language === "ko" ? "새싹이" : language === "zh" ? "小芽" : language === "ms" ? "Tunas" : "Budding"}
                  </span>
                </motion.div>
              </div>

              <UserAccount onLoginStateChange={(username) => setActiveUser(username)} language={language} />

              {/* Right Side Entertaining Companion: Floating Wing-Flapping Butterfly and Blooming Tulip growing on Grass */}
              <div className="absolute -right-16 sm:-right-20 md:-right-24 lg:-right-32 bottom-2 w-14 sm:w-16 md:w-24 pointer-events-none select-none z-10 hidden sm:flex flex-col items-center">
                <motion.div
                  animate={{ y: [0, 4, 0] }}
                  transition={{ duration: 3.5, repeat: Infinity, ease: "easeInOut" }}
                  className="w-full flex flex-col items-center relative"
                >
                  {/* Floating Flapping Paper Butterfly */}
                  <motion.div
                    animate={{
                      y: [-12, -26, -12],
                      x: [-4, 6, -4],
                      rotate: [-8, 8, -8]
                    }}
                    transition={{
                      repeat: Infinity,
                      duration: 5,
                      ease: "easeInOut"
                    }}
                    className="absolute w-8 h-8 -top-8 z-20 flex items-center justify-center"
                  >
                    <svg viewBox="0 0 40 40" className="w-full h-full drop-shadow-xs">
                      {/* Butterfly Body */}
                      <rect x="19" y="8" width="2" height="16" rx="1" fill="#5B2C6F" />
                      <line x1="19" y1="8" x2="15" y2="3" stroke="#5B2C6F" strokeWidth="0.8" />
                      <line x1="21" y1="8" x2="25" y2="3" stroke="#5B2C6F" strokeWidth="0.8" />
                      
                      {/* Left Flapping Wing */}
                      <motion.path
                        d="M19,16 C12,10 6,12 8,18 C10,24 18,20 19,16 Z"
                        fill="#9B59B6"
                        animate={{ scaleX: [1, 0.2, 1] }}
                        transition={{ repeat: Infinity, duration: 0.22, ease: "linear" }}
                        className="origin-right"
                      />
                      <motion.path
                        d="M19,16 C13,20 8,24 11,26 C14,28 17,20 19,16 Z"
                        fill="#8E44AD"
                        animate={{ scaleX: [1, 0.2, 1] }}
                        transition={{ repeat: Infinity, duration: 0.22, ease: "linear" }}
                        className="origin-right"
                      />

                      {/* Right Flapping Wing */}
                      <motion.path
                        d="M21,16 C28,10 34,12 32,18 C30,24 22,20 21,16 Z"
                        fill="#EB984E"
                        animate={{ scaleX: [1, 0.2, 1] }}
                        transition={{ repeat: Infinity, duration: 0.22, ease: "linear" }}
                        className="origin-left"
                      />
                      <motion.path
                        d="M21,16 C27,20 32,24 29,26 C26,28 23,20 21,16 Z"
                        fill="#F39C12"
                        animate={{ scaleX: [1, 0.2, 1] }}
                        transition={{ repeat: Infinity, duration: 0.22, ease: "linear" }}
                        className="origin-left"
                      />
                    </svg>
                  </motion.div>

                  {/* Sparkling dust popping up below butterfly */}
                  <motion.div
                    initial={{ opacity: 0, scale: 0.4 }}
                    animate={{ opacity: [0, 1, 0], scale: [0.5, 1.2, 0.6], y: [10, -5, 15] }}
                    transition={{ repeat: Infinity, duration: 2.5, ease: "easeOut" }}
                    className="absolute top-[-10px] text-[8px]"
                  >
                    🌟
                  </motion.div>

                  <svg viewBox="0 0 100 120" className="w-full h-auto drop-shadow-md">
                    {/* Glowing halo background */}
                    <circle cx="50" cy="55" r="30" fill="#FEF9E7" opacity="0.65" />
                    
                    {/* Cozy Grass Patch instead of elegant plant pot */}
                    <ellipse cx="50" cy="108" rx="24" ry="8" fill="#503A2E" />
                    <ellipse cx="50" cy="104" rx="22" ry="6" fill="#1E5C2F" />
                    <path d="M28,102 Q50,94 72,102 Q60,110 50,110 Q40,110 28,102 Z" fill="#2ECC71" />
                    <circle cx="35" cy="99" r="1.5" fill="#E74C3C" />
                    <circle cx="62" cy="98" r="2" fill="#E74C3C" />

                    {/* Swaying Tulip/Flower Stem */}
                    <motion.g
                      animate={{ rotate: [4, -4, 4] }}
                      transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                      className="origin-[50px_100px]"
                    >
                      {/* Stem */}
                      <path
                        d="M50,96 Q52,70 50,44"
                        fill="none"
                        stroke="#27AE60"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                      />

                      {/* Leaves */}
                      <path d="M48,82 Q34,80 32,73 Q44,72 48,82 Z" fill="#2ECC71" />
                      <path d="M52,70 Q66,66 68,58 Q60,62 52,70 Z" fill="#2ECC71" />

                      {/* Cozy Blooming Petal Cup */}
                      <g transform="translate(50, 42)">
                        {/* Back Petals */}
                        <path d="M-10,0 C-16,-16 -4,-22 0,-10 C4,-22 16,-16 10,0 Z" fill="#F1948A" />
                        
                        {/* Center tulip cup */}
                        <path d="M-8,-2 C-14,-14 -12,-20 -5,-14 C2,-8 -2,-25 0,-12 Q0,-12 5,-14 C12,-20 14,-14 8,-2 Z" fill="#EC7163" />
                        
                        {/* Foreground lovely petals */}
                        <path d="M-10,0 C-5,-12 5,-12 10,0 C6,4 -6,4 -10,0 Z" fill="#E74C3C" />

                        {/* Blinking Crown Crown Sparkle */}
                        <ellipse cx="0" cy="-6" rx="5" ry="3.5" fill="#FFF" opacity="0.4" />
                        
                        {/* Cute smiley face inside the tulip petal */}
                        <circle cx="-4" cy="-4" r="1.2" fill="#FFFFFF" />
                        <circle cx="4" cy="-4" r="1.2" fill="#FFFFFF" />
                        <path d="M-2,-2 Q0,0 2,-2" fill="none" stroke="#FFFFFF" strokeWidth="1" strokeLinecap="round" />
                      </g>
                    </motion.g>
                  </svg>
                  <span className="hidden md:inline-block text-[9px] font-mono font-bold text-rose-800/90 mt-1 bg-rose-100/60 px-2.5 py-0.5 rounded-full border border-rose-200/50 uppercase tracking-wider">
                    {language === "ko" ? "희망이" : language === "zh" ? "希望" : language === "ms" ? "Harapan" : "Hope"}
                  </span>
                </motion.div>
              </div>

            </div>
          </div>
        ) : !seedType ? (
          /* NEW: SEED SELECTION PAGE (Must choose a seed before starting the garden!) */
          <div className="flex justify-center w-full relative z-10 pt-2 pb-4">
            <SeedSelection 
              language={language} 
              onSelectSeed={(selectedSeed) => {
                setSeedType(selectedSeed);
                localStorage.setItem(`bloom_seed_type_${activeUser}`, selectedSeed);
              }} 
            />
          </div>
        ) : (
          /* FULLY AUTHENTICATED STEP-BY-STEP FLOWS */
          <>
            {/* PAGE 2: Did you consume any of it today? */}
            {currentPage === "did_consume" && (
              <div className="space-y-2 sm:space-y-4 animate-fade-in relative z-10 w-full">
                <div className="max-w-2xl mx-auto w-full">
                  <DailyCheckIn 
                    onLogAdded={handleLogAdded} 
                    currentLogs={logs} 
                    language={language} 
                    activeUser={activeUser} 
                    currentDateStr={currentDateStr} 
                  />
                  
                  {/* Step Buttons */}
                  <div className="flex justify-end mt-2 sm:mt-4">
                    <button
                      onClick={() => handleSetCurrentPage("plant_progress")}
                      className="px-6 py-3 bg-emerald-700 hover:bg-emerald-850 text-white font-black text-xs rounded-full flex items-center gap-2 hover:scale-102 active:scale-98 transition-all cursor-pointer shadow-md border-none"
                    >
                      {translate(language, "navNext")} <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* PAGE 3: The digital plant (show the progress of the digital plant) */}
            {currentPage === "plant_progress" && (
              <div className="space-y-2 sm:space-y-4 animate-fade-in relative z-10 w-full">
                <div className="max-w-2xl mx-auto p-3 sm:p-5 w-full">
                  <FlowerPot logs={logs} currentDateStr={currentDateStr} language={language} seedType={seedType} />
                  
                  {/* Step Buttons */}
                  <div className="flex justify-between items-center mt-2 sm:mt-4 pt-2.5 sm:pt-3 border-t border-emerald-100">
                    <button
                      onClick={() => handleSetCurrentPage("did_consume")}
                      className="px-5 py-2.5 text-emerald-800 hover:bg-emerald-50 font-bold text-xs rounded-full flex items-center gap-2 hover:scale-102 active:scale-98 transition-all cursor-pointer border border-emerald-200 bg-white"
                    >
                      <ArrowLeft className="w-4 h-4" /> {translate(language, "navBack")}
                    </button>
                    <button
                      onClick={() => handleSetCurrentPage("home")}
                      className="px-6 py-3 bg-emerald-700 hover:bg-emerald-850 text-white font-black text-xs rounded-full flex items-center gap-2 hover:scale-102 active:scale-98 transition-all cursor-pointer shadow-md border-none"
                    >
                      {translate(language, "navNext")} <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* PAGE 4: Home that contains progress tracker, stress-release breathing bubble, recovery journal, and AADK numbers */}
            {currentPage === "home" && (
              <div className="space-y-6 animate-fade-in relative z-10">
                
                {/* Progress Tracker (Streak Calendar) */}
                <div className="grid grid-cols-1 gap-6 relative z-10">
                  <StreakCalendar logs={logs} onToggleDay={handleToggleDay} language={language} activeUser={activeUser} currentDateStr={currentDateStr} onDateChange={handleCurrentDateChange} />
                </div>

                {/* Secondary Wellness Resources (Breathing & Journal & Hotlines) */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative z-10">
                  
                  {/* Left Column: Stress-release Breathing Bubble */}
                  <div className="space-y-6 flex flex-col justify-start">
                    <BoxBreathing language={language} />
                  </div>

                  {/* Right Column: Recovery Journal & AADK numbers */}
                  <div className="space-y-6 flex flex-col justify-start">
                    {/* Recovery Journal */}
                    <Journal 
                      entries={journals} 
                      onAddEntry={handleAddJournal} 
                      onDeleteEntry={handleDeleteJournal} 
                      language={language}
                      activeUser={activeUser}
                    />

                    {/* Professional Help Hotline Card (AADK numbers) */}
                    <div id="professional-help-card" className="bg-white/85 backdrop-blur-md rounded-[2rem] p-6 border border-white/55 shadow-xl flex items-start gap-4 hover:shadow-2xl transition-shadow duration-300 relative z-10">
                      <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center shrink-0">
                        <Phone className="w-5 h-5 text-emerald-700" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h4 className="text-sm font-serif font-bold text-emerald-950 mb-3">
                          {translate(language, "hotlineTitle")}
                        </h4>
                        <a 
                          href="tel:1800-22-2235"
                          className="inline-flex items-center gap-2 px-4.5 py-2.5 bg-emerald-700 hover:bg-emerald-850 text-white font-bold text-xs rounded-full transition-all hover:scale-102 active:scale-98 cursor-pointer shadow-xs"
                        >
                          {translate(language, "hotlineBtn")}
                        </a>
                      </div>
                    </div>

                    {/* Custom Interactive Trigger Analysis (Habit Awareness) with glassmorphic style */}
                    {stats.length > 0 && (
                      <div className="bg-white/85 backdrop-blur-md rounded-[2rem] p-6 border border-white/55 shadow-xl select-none relative z-10">
                        <h4 className="text-sm font-serif font-bold text-emerald-800 uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                          <Activity className="w-4.5 h-4.5 text-emerald-600" />
                          {translate(language, "triggerMapTitle")}
                        </h4>

                        <div className="space-y-3">
                          {stats.map((item, idx) => (
                            <div key={idx} className="space-y-1">
                              <div className="flex justify-between items-center text-xs">
                                <span className="font-semibold text-emerald-950">{item.category}</span>
                                <span className="font-bold text-emerald-700">{item.percentage}%</span>
                              </div>
                              <div className="w-full h-2 bg-emerald-50 border border-emerald-100 rounded-full overflow-hidden">
                                <div 
                                  className="h-full bg-[#16A085] rounded-full transition-all duration-1000" 
                                  style={{ width: `${item.percentage}%` }}
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Back button and Clear option at bottom of Home */}
                <div className="flex flex-col sm:flex-row justify-between items-center gap-4 mt-6">
                  <button
                    onClick={() => handleSetCurrentPage("plant_progress")}
                    className="px-5 py-2.5 text-emerald-800 bg-white hover:bg-emerald-50 font-bold text-xs rounded-full flex items-center gap-2 hover:scale-102 active:scale-98 transition-all cursor-pointer border border-emerald-200 shadow-sm"
                  >
                    <ArrowLeft className="w-4 h-4" /> {translate(language, "navBack")}
                  </button>

                  {/* Delete all records action */}
                  <div>
                    {confirmWipe ? (
                      <div className="flex items-center gap-2 animate-bounce">
                        <button
                          onClick={() => {
                            handleClearAll();
                            setConfirmWipe(false);
                          }}
                          className="text-xs font-extrabold text-white bg-red-600 hover:bg-red-700 px-4 py-2.5 rounded-full shadow-md cursor-pointer transition-all active:scale-95 border-none"
                        >
                          ⚠️ Are you sure? Click to WIPE ALL RECORDS
                        </button>
                        <button
                          onClick={() => setConfirmWipe(false)}
                          className="text-xs font-bold text-stone-500 hover:text-stone-700 bg-stone-100 hover:bg-stone-200 px-3 py-2.5 rounded-full cursor-pointer transition-all"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => setConfirmWipe(true)}
                        className="text-xs font-bold text-emerald-800 hover:text-emerald-950 bg-emerald-100/50 hover:bg-emerald-100 px-4 py-2 rounded-full border border-emerald-200 cursor-pointer transition-all active:scale-95 shadow-xs"
                      >
                        🗑️ Clear All Recovery Records
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
          </>
        )}
 
        {/* Footer info branding */}
        <div className="text-center text-[10px] text-emerald-900/80 font-bold pt-1 select-none relative z-10">
          Bloom • Supporting SDG Goal 3: Ensure healthy lives and promote well-being for all at all ages. 🌱
        </div>
 
      </div>
      
      {/* Interactive Onboarding Tour Guide */}
      <TourGuide language={language} onLanguageSelect={handleLanguageChange} />
 
      {/* Calming Logout Interstitial Page */}
      {showLogoutOverlay && (
        <LogoutScreen language={language} onClose={handleCloseLogoutOverlay} />
      )}
 
    </div>
  );
}
