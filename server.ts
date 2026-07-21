import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import fs from "fs";
import webPush from "web-push";

dotenv.config();

const DB_FILE = path.join(process.cwd(), "bloom-db.json");

// Helper to load database
function loadDB() {
  if (!fs.existsSync(DB_FILE)) {
    return { users: {}, userData: {} };
  }
  try {
    const raw = fs.readFileSync(DB_FILE, "utf-8");
    return JSON.parse(raw);
  } catch (err) {
    console.error("Error reading database file, returning empty", err);
    return { users: {}, userData: {} };
  }
}

// Helper to save database
function saveDB(data: any) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf-8");
  } catch (err) {
    console.error("Error writing database file", err);
  }
}

// Hand-crafted fallback solutions in case Gemini API is not configured or fails
function getFallbackSolution(habit: string, reason: string, lang: string = "en"): string {
  const normalized = reason.toLowerCase();
  
  if (lang === "ms") {
    let title = "Kami mendengar anda. Ia amat wajar.";
    let habitName = habit === "cigarettes" ? "Rokok" : "Vape";
    let intro = `Ia memerlukan keberanian untuk mengakui anda menggunakan **${habitName}** kerana: *"${reason}"*. Pemulihan adalah suatu perjalanan, bukan garisan lurus!`;
    let copingMechanism = "";
    if (normalized.includes("stres") || normalized.includes("stress") || normalized.includes("bimbang") || normalized.includes("anxious") || normalized.includes("peperiksaan") || normalized.includes("study") || normalized.includes("sedih") || normalized.includes("depressed")) {
      copingMechanism = `
* 💨 **🧘 Pernafasan Dalam 4-7-8**: Tarik nafas 4s, tahan 7s, hembus perlahan 8s untuk menenangkan saraf serta-merta.
* 🎧 **🎵 Rehat Muzik**: Pasang lagu kegemaran anda, tutup mata, dan fokus sepenuhnya pada melodi.
* 🧘 **🤸 Regangan Badan**: Goyangkan tangan dan kaki anda atau lakukan 5 regangan lembut ke atas.`;
    } else if (normalized.includes("bor") || normalized.includes("bosan") || normalized.includes("idle") || normalized.includes("free") || normalized.includes("chill") || normalized.includes("nothing")) {
      copingMechanism = `
* 🧊 **💦 Kejutan Suhu**: Minum air sejuk ais atau basuh muka untuk mematikan kitaran keinginan minda.
* 🎮 **🧩 Gangguan Pantas**: Main Tetris atau selesaikan teka-teki selama 3 minit.
* ✏️ **🎨 Alatan Ganti**: Pastikan tangan anda sibuk dengan melipat kertas, melakar atau memusing pen.`;
    } else if (normalized.includes("kawan") || normalized.includes("rakan") || normalized.includes("party") || normalized.includes("sosial") || normalized.includes("peer") || normalized.includes("biasa") || normalized.includes("cool")) {
      copingMechanism = `
* 🤫 **🗣️ Alasan Bersedia**: Katakan lembut, "Saya sakit tekak hari ini, jadi saya langkau dulu."
* 🥤 **🍹 Pegang Minuman**: Pegang tin air sejuk. Tangan yang penuh menghalang orang lain menawarkan tabiat.
* 🚶 **🚪 Udara Segar**: Keluar sebentar untuk mengambil udara segar selama 2 minit.`;
    } else if (normalized.includes("tire") || normalized.includes("sleep") || normalized.includes("lazy") || normalized.includes("exhaust") || normalized.includes("letih") || normalized.includes("penat") || normalized.includes("tidur")) {
      copingMechanism = `
* 💦 **🚿 Percikan Air**: Percikkan air sejuk ke muka untuk menyegarkan sistem saraf anda serta-merta.
* 🙆 **🤸 Regangan Badan**: Regangkan tangan ke atas siling dan tarik 3 nafas perut yang dalam dan bersih.
* 🍬 **🍏 Snek Rangup**: Kunyah ais atau gula-gula pudina yang kuat untuk merangsang pengaliran darah.`;
    } else {
      copingMechanism = `
* 🍬 **🍋 Gula-gula Masam**: Makan gula-gula masam atau gula-gula getah untuk mengalihkan tabiat fizikal.
* ⏱️ **⏳ Tunda 5 Minit**: Beritahu diri anda untuk menunggu 5 minit. Keinginan memuncak biasanya berlalu dalam 180 saat.
* 👁️ **🌲 Fokus Deria**: Cari 5 benda yang anda boleh lihat, 4 boleh disentuh, dan 3 boleh didengar sekarang.`;
    }
    return `### 🌱 ${title}

${intro}

**3 kunci pantas untuk dicuba sekarang:**
${copingMechanism}

Bloom ada di sini bersama anda. Satu kitaran pernafasan pada satu masa! 🌸`;
  }

  if (lang === "zh") {
    let title = "我们听到了，这完全没有关系。";
    let habitName = habit === "cigarettes" ? "香烟" : "电子烟";
    let intro = `能坦白承认您是因为 *"${reason}"* 而使用了 **${habitName}**，这需要极大的勇气。康复是一场旅程，而不是一条直线！`;
    let copingMechanism = "";
    if (normalized.includes("stres") || normalized.includes("stress") || normalized.includes("焦虑") || normalized.includes("压力") || normalized.includes("考试") || normalized.includes("学习") || normalized.includes("伤心") || normalized.includes("难过") || normalized.includes("anxious") || normalized.includes("depressed")) {
      copingMechanism = `
* 💨 **🧘 4-7-8 深呼吸**: 吸气4秒、屏气7秒、慢呼8秒，瞬间安抚紧张神经。
* 🎧 **🎵 音乐放松**: 戴上耳机听最喜欢的歌，闭上眼睛，专注于每一个节拍。
* 🧘 **🤸 舒展四肢**: 抖抖手脚，或者站起来做5个温和的向上伸展动作。`;
    } else if (normalized.includes("bor") || normalized.includes("无聊") || normalized.includes("闲") || normalized.includes("没劲") || normalized.includes("nothing") || normalized.includes("free")) {
      copingMechanism = `
* 🧊 **💦 冷水温度冲击**: 喝一口冰水或用冷水拍脸，瞬间打破大脑对欲望的反馈环。
* 🎮 **🧩 快速分心**: 玩3分钟俄罗斯方块或解一解拼图，转移动作。
* ✏️ **🎨 让手忙起来**: 试着折个千纸鹤、涂鸦，或者转转笔。`;
    } else if (normalized.includes("kawan") || normalized.includes("朋友") || normalized.includes("聚会") || normalized.includes("社交") || normalized.includes("同学") || normalized.includes("peer") || normalized.includes("party")) {
      copingMechanism = `
* 🤫 **🗣️ 备好借口**: 委婉地拒绝说：“我今天嗓子有点不舒服，先不用啦。”
* 🥤 **🍹 手拿饮品**: 手里拿一罐冰气泡水。手不空闲，别人就不容易递给你。
* 🚶 **🚪 换个环境**: 借口去洗手间或出门透透气，进行2分钟的呼吸调整。`;
    } else if (normalized.includes("tire") || normalized.includes("sleep") || normalized.includes("lazy") || normalized.includes("exhaust") || normalized.includes("累") || normalized.includes("困") || normalized.includes("疲倦") || normalized.includes("睡觉")) {
      copingMechanism = `
* 💦 **🚿 冰爽拍脸**: 用冷水泼脸，立即唤醒您的神经系统。
* 🙆 **🤸 伸展全身**: 双手向上伸直，深呼吸3次，带入新鲜氧气。
* 🍬 **🍏 脆口零食**: 嚼冰块、强效薄荷糖，刺激血液循环，恢复清醒。`;
    } else {
      copingMechanism = `
* 🍬 **🍋 酸味刺激**: 雕个强效酸糖、薄荷糖或无糖口香糖，重新定向身体习惯。
* ⏱️ **⏳ 延迟5分钟**: 告诉自己先等整整5分钟。渴望的巅峰通常在180秒内就会消退。
* 👁️ **🌲 五感专注**: 观察周围5个能看到的、4个能触摸的、3个能听到的东西。`;
    }
    return `### 🌱 ${title}

${intro}

**现在可以尝试的 3 个快捷方法：**
${copingMechanism}

Bloom 会一直陪在您身边。让我们一呼一吸地稳步前进！ 🌸`;
  }

  if (lang === "ko") {
    let title = "이야기를 듣게 되어 다행이에요. 괜찮습니다.";
    let habitName = habit === "cigarettes" ? "담배" : "베이프";
    let intro = `기분이 *"${reason}"*인 이유로 **${habitName}**을(를) 사용했다고 솔직하게 인정한 것은 아주 용기 있는 행동입니다. 회복은 직선이 아니라 하나의 긴 여정이에요!`;
    let copingMechanism = "";
    if (normalized.includes("stres") || normalized.includes("stress") || normalized.includes("스트레스") || normalized.includes("불안") || normalized.includes("걱정") || normalized.includes("시험") || normalized.includes("공부") || normalized.includes("슬픔") || normalized.includes("anxious") || normalized.includes("depressed")) {
      copingMechanism = `
* 💨 **🧘 4-7-8 호흡법**: 4초 들이마시고, 7초 멈추고, 8초 동안 길게 내쉬며 긴장을 푸세요.
* 🎧 **🎵 음악 감상**: 가장 좋아하는 음원을 틀고 눈을 감은 채 비트에만 집중해 봅니다.
* 🧘 **🤸 가벼운 스트레칭**: 손발을 가볍게 털어주거나 가볍게 기지개를 5초 동안 켜보세요.`;
    } else if (normalized.includes("bor") || normalized.includes("지루") || normalized.includes("심심") || normalized.includes("할 일") || normalized.includes("nothing") || normalized.includes("free")) {
      copingMechanism = `
* 🧊 **💦 찬물 세안**: 시원한 얼음물을 마시거나 얼굴에 찬물을 뿌려 욕구 자극 루프를 끊으세요.
* 🎮 **🧩 가벼운 몰입**: 3분 동안 테트리스나 미니 퍼즐을 하며 생각을 전환해 봅니다.
* ✏️ **🎨 손가락 꼼지락**: 펜을 돌리거나 종이접기, 간단한 낙서로 손의 심심함을 채워주세요.`;
    } else if (normalized.includes("kawan") || normalized.includes("친구") || normalized.includes("파티") || normalized.includes("모임") || normalized.includes("사교") || normalized.includes("peer") || normalized.includes("party")) {
      copingMechanism = `
* 🤫 **🗣️ 다정한 거절**: "나 오늘 목 상태가 좀 안 좋아서 안 하려고" 같은 핑계를 미리 준비해 보세요.
* 🥤 **🍹 음료수 쥐고 있기**: 시원한 탄산음료나 물 캔을 손에 쥐어 행동의 여지를 줄입니다.
* 🚶 **🚪 잠시 환기**: "바람 쐬러 가자" 하며 2분 동안 밖으로 나오거나 화장실에서 쉬다 옵니다.`;
    } else if (normalized.includes("tire") || normalized.includes("sleep") || normalized.includes("lazy") || normalized.includes("exhaust") || normalized.includes("피곤") || normalized.includes("졸려") || normalized.includes("피로")) {
      copingMechanism = `
* 💦 **🚿 찬물 세수**: 얼굴에 찬물을 뿌려 자극을 주고 졸음을 즉시 깨우세요.
* 🙆 **🤸 기지개 켜기**: 양손을 천장으로 길게 뻗어 몸을 펴고 3번 복식 호흡을 하세요.
* 🍬 **🍏 아삭한 간식**: 얼음이나 아주 매운 민트를 씹거나 아삭한 간식으로 정신을 깨우세요.`;
    } else {
      copingMechanism = `
* 🍬 **🍋 신맛 각성**: 신맛이 강한 캔디나 껌, 강력한 민트향 제품으로 입맛의 감각을 환기시킵니다.
* ⏱️ **⏳ 5분만 기다리기**: 딱 5분만 참아봅니다. 대부분의 강력한 갈망은 180초 내로 완전히 가라앉아요.
* 👁️ **🌲 마음 챙김 감각**: 방 안에서 볼 수 있는 것 5개, 만질 수 있는 것 4개, 들리는 것 3개에 집중해 봅니다.`;
    }
    return `### 🌱 ${title}

${intro}

**지금 바로 시도해 볼 수 있는 3가지 팁:**
${copingMechanism}

Bloom은 늘 당신 곁에 있습니다. 한 호흡씩 천천히 나아가요! 🌸`;
  }

  let title = "We hear you. It's totally okay.";
  let habitName = habit === "cigarettes" ? "cigarette" : "vape";
  let intro = `It's brave to acknowledge that you used **${habitName}** for: *"${reason}"*. Healing is a journey, not a straight line!`;
  
  let copingMechanism = "";
  if (normalized.includes("stress") || normalized.includes("anxious") || normalized.includes("worry") || normalized.includes("exam") || normalized.includes("study") || normalized.includes("school") || normalized.includes("sad") || normalized.includes("depressed")) {
    copingMechanism = `
* 💨 **🧘 4-7-8 Deep breath**: Inhale 4s, hold 7s, exhale slowly 8s to calm your nerves instantly.
* 🎧 **🎵 Music break**: Put on your absolute favorite track, close your eyes, and focus purely on the beat.
* 🧘 **🤸 Release adrenaline**: Shake your hands and feet or stand up and do 5 gentle stretching reaches.`;
  } else if (normalized.includes("bore") || normalized.includes("nothing") || normalized.includes("idle") || normalized.includes("chill") || normalized.includes("free")) {
    copingMechanism = `
* 🧊 **💦 Temperature shock**: Sip ice-cold water or splash it on your face to break the brain's craving loop.
* 🎮 **🧩 Quick distraction**: Spend 3 minutes playing Tetris or checking a fun puzzle app.
* ✏️ **🎨 Fidget swap**: Keep your hands busy by folding a paper crane, doodling, or spinning a pen.`;
  } else if (normalized.includes("peer") || normalized.includes("friend") || normalized.includes("party") || normalized.includes("social") || normalized.includes("fit in") || normalized.includes("cool") || normalized.includes("everyone")) {
    copingMechanism = `
* 🤫 **🗣️ Ready excuse**: Quietly say, "I'm having a weird cough/sore throat today, so I'm skipping it."
* 🥤 **🍹 Drink mimic**: Hold a cool can of soda or water. Keeping hands full stops others from offering.
* 🚶 **🚪 Stealth breather**: Step outside for "fresh air" or go to the restroom for a 2-minute reset.`;
  } else if (normalized.includes("tire") || normalized.includes("sleep") || normalized.includes("lazy") || normalized.includes("exhaust")) {
    copingMechanism = `
* 💦 **🚿 Face splash**: Splash cold water to immediately wake up your nervous system.
* 🙆 **🤸 Stretch reach**: Stretch arms straight up to the ceiling and take 3 deep, clean belly breaths.
* 🍬 **🍏 Crunchy snack**: Chew ice, a strong mint, or crunchy snack to stimulate blood flow and wake up.`;
  } else {
    copingMechanism = `
* 🍬 **🍋 Mouth distraction**: Pop a strong sour candy, mint, or bold-flavored gum to redirect the physical habit.
* ⏱️ **⏳ 5-Minute delay**: Tell yourself you'll wait exactly 5 minutes. The peak craving usually passes in 180 seconds.
* 👁️ **🌲 Sensory focus**: Find 5 things you can see, 4 you can touch, and 3 you can hear around you right now.`;
  }

  return `### 🌱 ${title}

${intro}

**3 quick keys to try right now:**
${copingMechanism}

Bloom is right here with you. One breathing cycle at a time! 🌸`;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Ensure VAPID keys on startup
  const startupDb = loadDB();
  if (!startupDb.vapidKeys) {
    try {
      startupDb.vapidKeys = webPush.generateVAPIDKeys();
      saveDB(startupDb);
      console.log("Generated and saved new VAPID keys on startup.");
    } catch (err) {
      console.error("Error generating VAPID keys on startup:", err);
    }
  }

  if (startupDb.vapidKeys) {
    webPush.setVapidDetails(
      "mailto:amberchai717@gmail.com",
      startupDb.vapidKeys.publicKey,
      startupDb.vapidKeys.privateKey
    );
  }

  app.use(express.json());

  // API endpoints FIRST

  // 1. SIGNUP ENDPOINT
  app.post("/api/auth/signup", (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: "Username and password required" });
    }

    const db = loadDB();
    const key = username.toLowerCase().trim();

    if (db.users[key]) {
      return res.status(400).json({ error: "Username already taken" });
    }

    // Save password
    db.users[key] = password;
    db.userData[key] = { logs: [], journals: [] };
    saveDB(db);

    res.json({ success: true, username: username.trim() });
  });

  // 2. LOGIN ENDPOINT
  app.post("/api/auth/login", (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
      return res.status(400).json({ error: "Username and password required" });
    }

    const db = loadDB();
    const key = username.toLowerCase().trim();

    if (!db.users[key] || db.users[key] !== password) {
      return res.status(401).json({ error: "Invalid username or password" });
    }

    // Retrieve synced data
    const userPayload = db.userData[key] || { logs: [], journals: [], seedType: "" };
    res.json({
      success: true,
      username: username.trim(),
      logs: userPayload.logs || [],
      journals: userPayload.journals || [],
      seedType: userPayload.seedType || "",
      notificationSettings: userPayload.notificationSettings || null
    });
  });

  // 3. SYNC PUSH ENDPOINT
  app.post("/api/sync/push", (req, res) => {
    const { username, logs, journals, seedType } = req.body;
    if (!username) {
      return res.status(400).json({ error: "Username required" });
    }

    const db = loadDB();
    const key = username.toLowerCase().trim();

    if (!db.users[key]) {
      return res.status(404).json({ error: "User not found" });
    }

    // Store user data
    db.userData[key] = {
      logs: logs || [],
      journals: journals || [],
      seedType: seedType || "",
      notificationSettings: db.userData[key]?.notificationSettings || null
    };
    saveDB(db);

    res.json({ success: true });
  });

  // 4. SYNC PULL ENDPOINT
  app.post("/api/sync/pull", (req, res) => {
    const { username } = req.body;
    if (!username) {
      return res.status(400).json({ error: "Username required" });
    }

    const db = loadDB();
    const key = username.toLowerCase().trim();

    if (!db.users[key]) {
      return res.status(404).json({ error: "User not found" });
    }

    const userPayload = db.userData[key] || { logs: [], journals: [], seedType: "" };
    res.json({
      success: true,
      logs: userPayload.logs || [],
      journals: userPayload.journals || [],
      seedType: userPayload.seedType || "",
      notificationSettings: userPayload.notificationSettings || null
    });
  });

  // 5. NOTIFICATION ENDPOINTS
  app.get("/api/notifications/vapid-public-key", (req, res) => {
    const db = loadDB();
    if (db.vapidKeys && db.vapidKeys.publicKey) {
      res.json({ publicKey: db.vapidKeys.publicKey });
    } else {
      res.status(500).json({ error: "VAPID keys not configured" });
    }
  });

  app.post("/api/notifications/subscribe", (req, res) => {
    const { username, subscription, enabled, time, timezone } = req.body;
    if (!username) {
      return res.status(400).json({ error: "Username required" });
    }

    const db = loadDB();
    const key = username.toLowerCase().trim();

    if (!db.users[key]) {
      return res.status(404).json({ error: "User not found" });
    }

    if (!db.userData[key]) {
      db.userData[key] = { logs: [], journals: [] };
    }

    db.userData[key].notificationSettings = {
      enabled: enabled !== undefined ? enabled : true,
      time: time || "19:00",
      timezone: timezone || "UTC",
      subscription: subscription || db.userData[key]?.notificationSettings?.subscription || null,
      lastSentDate: db.userData[key]?.notificationSettings?.lastSentDate || ""
    };

    saveDB(db);
    res.json({ success: true, settings: db.userData[key].notificationSettings });
  });

  app.post("/api/notifications/get-settings", (req, res) => {
    const { username } = req.body;
    if (!username) {
      return res.status(400).json({ error: "Username required" });
    }

    const db = loadDB();
    const key = username.toLowerCase().trim();

    if (!db.users[key]) {
      return res.status(404).json({ error: "User not found" });
    }

    const settings = db.userData[key]?.notificationSettings || {
      enabled: false,
      time: "19:00",
      timezone: "UTC",
      subscription: null
    };

    res.json({ success: true, settings });
  });

  app.post("/api/notifications/test-send", async (req, res) => {
    const { username, subscription } = req.body;
    if (!username && !subscription) {
      return res.status(400).json({ error: "Username or subscription required" });
    }

    let sub = subscription;
    if (!sub && username) {
      const db = loadDB();
      const key = username.toLowerCase().trim();
      sub = db.userData[key]?.notificationSettings?.subscription;
    }

    if (!sub) {
      return res.status(404).json({ error: "No subscription found to test" });
    }

    const payload = JSON.stringify({
      title: "Bloom Test 🌸",
      body: "🌱 Testing, testing! Your Bloom reminders are ready to help you thrive.",
      data: { url: "/" }
    });

    try {
      await webPush.sendNotification(sub, payload);
      res.json({ success: true, message: "Test notification sent successfully" });
    } catch (err: any) {
      console.error("Error sending test notification:", err);
      res.status(500).json({ error: "Failed to send notification", details: err.message });
    }
  });

  app.post("/api/bloom-solution", async (req, res) => {
    try {
      const { habit, reason, lang } = req.body;
      if (!habit || !reason) {
        return res.status(400).json({ error: "Missing habit or reason" });
      }

      const selectedLang = lang || "en";
      const langNameMap: Record<string, string> = {
        en: "English",
        ms: "Malay (Bahasa Melayu)",
        zh: "Simplified Chinese (简体中文)",
        ko: "Korean (한국어)",
      };
      const languageName = langNameMap[selectedLang] || "English";

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey || apiKey === "MY_GEMINI_API_KEY" || apiKey.trim() === "") {
        console.log("Gemini API key is not configured or is default placeholder. Serving fallback advice.");
        return res.json({
          solution: getFallbackSolution(habit, reason, selectedLang),
          isFallback: true
        });
      }

      const ai = new GoogleGenAI({
        apiKey: apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      });

      const prompt = `You are "Bloom", a warm, empathetic, non-judgmental companion for teenagers trying to reduce habits like vaping or smoking.

The user logged that they used "${habit}" today. Trigger/reason is: "${reason}".

You MUST write the entire response in "${languageName}".
Please write a highly supportive, practical response in Markdown.
Your response MUST be extremely short, clean, and punchy:
1. Validate their feelings instantly in exactly 1 or 2 warm, short sentences in "${languageName}" (Max 30 words total). Never be preachy, clinical, or scold.
2. Provide exactly 3 short, punchy, and super simple action steps they can do right now to overcome this trigger (e.g. stress, boredom) in "${languageName}". Keep each bullet point to a maximum of 12-15 words so they are instantly easy to understand. Each bullet point MUST begin with a relevant active emoji representing that specific solution step (e.g. 🧘, 🎧, 🧊, ✍️, 🤫, etc.) followed by the bolded action name.
3. Conclude with exactly one short, encouraging closing sentence in "${languageName}" (Max 10 words).
4. Use 2-3 cozy emojis at the end. Keep formatting extremely tidy with simple lists and line breaks. No long blocks of text.
`;

      let systemInstruction = "You are Bloom, a comforting, teen-friendly recovery companion that gives gentle, helpful, and highly actionable solutions to cravings and habits without any judgment.";
      if (selectedLang === "ms") {
        systemInstruction = "Anda adalah Bloom, peneman pemulihan mesra remaja yang memberikan jalan penyelesaian yang lembut, selamat, dan sangat praktikal untuk menangani keinginan tanpa sebarang penghakiman.";
      } else if (selectedLang === "zh") {
        systemInstruction = "你是 Bloom，一个温馨、对青少年友好的康复伴侣，不带任何偏见地为应对欲望和不良习惯提供温和、有益且高度可行的方案。";
      } else if (selectedLang === "ko") {
        systemInstruction = "당신은 Bloom입니다. 판단 없이 슬픔이나 갈망을 겪는 청소년들에게 따뜻하고 안전하며 실용적인 대처법을 전달하는 다정한 회복 동반자입니다.";
      }

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: prompt,
        config: {
          systemInstruction: systemInstruction,
          temperature: 0.8,
        }
      });

      const text = response.text || "I'm right here with you, and you are doing so well. Let's take it one step at a time.";
      res.json({ solution: text, isFallback: false });
    } catch (error: any) {
      console.error("Error generating solution:", error);
      res.json({
        solution: getFallbackSolution(req.body.habit || "vape", req.body.reason || "", req.body.lang || "en"),
        isFallback: true,
        error: error.message
      });
    }
  });

  // Serve the Service Worker dynamically with push capability
  app.get("/sw.js", (req, res) => {
    res.setHeader("Content-Type", "application/javascript");
    res.send(`
self.addEventListener('push', function(event) {
  let data = {};
  if (event.data) {
    try {
      data = event.data.json();
    } catch (e) {
      data = { title: '🌱 Bloom Check-in', body: event.data.text() };
    }
  }

  const title = data.title || '🌱 Bloom Check-in';
  const options = {
    body: data.body || 'Time for your daily Bloom check-in! Keep your streak growing. 🌸',
    icon: '/favicon.ico',
    badge: '/favicon.ico',
    tag: 'bloom-daily-reminder',
    renotify: true,
    data: data.data || {}
  };

  event.waitUntil(
    self.registration.showNotification(title, options)
  );
});

self.addEventListener('notificationclick', function(event) {
  event.notification.close();
  event.waitUntil(
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(function(clientList) {
      for (var i = 0; i < clientList.length; i++) {
        var client = clientList[i];
        if (client.url.indexOf(self.location.origin) !== -1 && 'focus' in client) {
          return client.focus();
        }
      }
      if (clients.openWindow) {
        return clients.openWindow('/');
      }
    })
  );
});
    `);
  });

  // Background notification check-in job (every 60 seconds)
  setInterval(() => {
    try {
      const db = loadDB();
      const now = new Date();

      Object.keys(db.userData).forEach(async (usernameKey) => {
        const userPayload = db.userData[usernameKey];
        const settings = userPayload?.notificationSettings;

        if (settings && settings.enabled === true && settings.subscription) {
          const timezone = settings.timezone || "UTC";
          try {
            // Get local hour and minute in the user's specific timezone
            const options = {
              timeZone: timezone,
              hour: 'numeric',
              minute: 'numeric',
              hour12: false
            } as const;
            
            const formatter = new Intl.DateTimeFormat('en-US', options);
            const parts = formatter.formatToParts(now);
            const hourVal = parts.find(p => p.type === 'hour')?.value;
            const minVal = parts.find(p => p.type === 'minute')?.value;

            if (hourVal && minVal) {
              const localTimeStr = `${hourVal.padStart(2, "0")}:${minVal.padStart(2, "0")}`; // "HH:MM"
              
              if (localTimeStr === settings.time) {
                // Get local date in their timezone to check if already sent today
                const dateOptions = {
                  timeZone: timezone,
                  year: 'numeric',
                  month: 'numeric',
                  day: 'numeric'
                } as const;
                const dateFormatter = new Intl.DateTimeFormat('en-US', dateOptions);
                const localDateStr = dateFormatter.format(now); // e.g. "7/20/2026"

                if (settings.lastSentDate !== localDateStr) {
                  // Message choices:
                  const messages = [
                    "🌱 Time for your daily Bloom check-in!",
                    "🌸 Keep your streak growing—visit Bloom today!",
                    "💧 Take a moment to care for yourself today."
                  ];
                  const randomMsg = messages[Math.floor(Math.random() * messages.length)];

                  const payload = JSON.stringify({
                    title: "Bloom Daily Check-in 🌸",
                    body: randomMsg,
                    data: { url: "/" }
                  });

                  // Update database immediately before sending to prevent double-sends
                  settings.lastSentDate = localDateStr;
                  userPayload.notificationSettings = settings;
                  saveDB(db);

                  try {
                    await webPush.sendNotification(settings.subscription, payload);
                    console.log(`Successfully sent scheduled daily notification to user ${usernameKey}`);
                  } catch (pushErr: any) {
                    console.error(`Error sending push notification to user ${usernameKey}:`, pushErr);
                    // Handle expired subscription (410 Gone / 404 Not Found)
                    if (pushErr.statusCode === 410 || pushErr.statusCode === 404) {
                      console.log(`Subscription for user ${usernameKey} is inactive. Disabling daily reminders.`);
                      settings.enabled = false;
                      userPayload.notificationSettings = settings;
                      saveDB(db);
                    }
                  }
                }
              }
            }
          } catch (tzErr) {
            console.error(`Timezone formatting error for user ${usernameKey} with timezone ${timezone}:`, tzErr);
          }
        }
      });
    } catch (dbErr) {
      console.error("Error in background check-in timer job:", dbErr);
    }
  }, 60000); // every 1 minute

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Bloom Server running on http://localhost:${PORT}`);
  });
}

startServer();
