/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";
import nodemailer from "nodemailer";

dotenv.config();

const app = express();
const PORT = 3000;

// Increase JSON payload limit for client base64 images
app.use(express.json({ limit: "20mb" }));
app.use(express.urlencoded({ extended: true, limit: "20mb" }));

// Local JSON Database file path
const DB_PATH = path.join(process.cwd(), "db.json");

// Define Mock Users
const INITIAL_USERS = [
  {
    id: "user_wong",
    email: "wong_ms@gm.cneccc.edu.hk",
    name: "Ms. Wong (黃老師)",
    role: "teacher",
    class: "English Dept",
    studentId: "T103",
    avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&q=80",
    bio: "英文科主任、安柱辯論隊指導老師。📖 知識改變命運，閱讀豐富人生。歡迎隨時查收功課群！",
    interests: ["Reading", "Debating", "Pedagogy"]
  },
  {
    id: "user_chan",
    email: "chan_mr@gm.cneccc.edu.hk",
    name: "Mr. Chan (陳老師)",
    role: "teacher",
    class: "STEM Dept",
    studentId: "T204",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&q=80",
    bio: "電腦及STEM學科老師。💻 代碼點亮生活，創新引領未來。正在尋找下一屆創科之星！",
    interests: ["Robotics", "AI", "Python", "STEM"]
  },
  {
    id: "user_alex",
    email: "alex_student@gm.cneccc.edu.hk",
    name: "Alex (黃卓軒)",
    role: "student",
    class: "5A",
    studentId: "2021045",
    avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&q=80",
    bio: "安柱學生會會長 | 籃球隊主力 🏀 | 5A 班長。歡迎大家在匿名留言板理性交流意見！",
    interests: ["Basketball", "Leadership", "Coding"]
  },
  {
    id: "user_chloe",
    email: "chloe_student@gm.cneccc.edu.hk",
    name: "Chloe (林雅詩)",
    role: "student",
    class: "6B",
    studentId: "2020112",
    avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&q=80",
    bio: "DSE 戰士 🔥 | 6B 班。熱愛音樂 🎵 鋼琴八級，希望大家 DSE 水準大發揮，安柱加油！",
    interests: ["Piano", "Music", "Exams Study", "Volleyball"]
  }
];

// Initialize DB structure with elegant seed data reflecting CNEC school elements
const getInitialDB = () => {
  return {
    users: INITIAL_USERS,
    posts: [
      {
        id: "post_1",
        userId: "user_chan",
        userName: "Mr. Chan (陳老師)",
        userAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&q=80",
        userClass: "STEM Dept",
        imageUrl: "https://images.unsplash.com/photo-1581092918056-0c4c3acd3789?w=600&q=80",
        content: "恭喜安柱高年級 STEM 機械人研發小組！在「港澳青少年科技交流賽」榮獲亞軍！🏆 同學們用三個月時間研發的校園流動消毒機械人得到評判的高度讚賞。希望大家保持對科技研發的熱誠，繼續創新！#STEM #機械人 #安柱榮譽",
        likes: ["user_alex", "user_chloe", "user_wong"],
        comments: [
          {
            id: "c_1",
            userId: "user_alex",
            userName: "Alex (黃卓軒)",
            userAvatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&q=80",
            text: "太厲害了！當天在科學室見到他們調試，真的很佩服！",
            createdAt: new Date(Date.now() - 3600000 * 4).toISOString()
          },
          {
            id: "c_2",
            userId: "user_wong",
            userName: "Ms. Wong (黃老師)",
            userAvatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&q=80",
            text: "安柱之光！👏 老師也為你們感到非常自豪。",
            createdAt: new Date(Date.now() - 3600000 * 2).toISOString()
          }
        ],
        createdAt: new Date(Date.now() - 3600000 * 8).toISOString()
      },
      {
        id: "post_2",
        userId: "user_alex",
        userName: "Alex (黃卓軒)",
        userAvatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&q=80",
        userClass: "5A",
        imageUrl: "https://images.unsplash.com/photo-1519766304817-4f37bda74a27?w=600&q=80",
        content: "今天班際籃球複賽，5A vs 5D 的比賽真的超驚險！最後五秒投進了一個致勝的三分球成功反超！感謝全班隊友的配合和在場邊高聲打氣的同學們，大家辛苦了！下週決賽不見不散！💥🏀 #安柱籃球 #5A班魂",
        likes: ["user_chloe", "user_chan"],
        comments: [
          {
            id: "c_3",
            userId: "user_chloe",
            userName: "Chloe (林雅詩)",
            userAvatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&q=80",
            text: "那一記三分球真的絕了！在現場全場尖叫！",
            createdAt: new Date(Date.now() - 3600000 * 1).toISOString()
          }
        ],
        createdAt: new Date(Date.now() - 3600000 * 12).toISOString()
      }
    ],
    stories: [
      {
        id: "story_1",
        userId: "user_alex",
        userName: "Alex (黃卓軒)",
        userAvatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=150&q=80",
        imageUrl: "https://images.unsplash.com/photo-1501504905252-473c47e087f8?w=300&q=80",
        content: "💻 溫習室奮鬥中！中文科 DSE 模擬試必勝！",
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 86400000).toISOString()
      },
      {
        id: "story_2",
        userId: "user_wong",
        userName: "Ms. Wong (黃老師)",
        userAvatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&q=80",
        imageUrl: "https://images.unsplash.com/photo-1497633762265-9d179a990aa6?w=300&q=80",
        content: "📚 批改中，這期作文明顯有進步！大家加油！",
        createdAt: new Date().toISOString(),
        expiresAt: new Date(Date.now() + 86400000).toISOString()
      }
    ],
    emails: [
      {
        id: "email_1",
        fromEmail: "wong_ms@gm.cneccc.edu.hk",
        fromName: "Ms. Wong (黃老師)",
        toEmail: "alex_student@gm.cneccc.edu.hk",
        subject: "【安柱辯論隊】下週友誼賽準備事項",
        body: "阿軒，下週六我們將於與鄰校進行辯論友誼賽，辯題為『人工智能發展對中學學術誠信利大於弊』。請通知辯論隊員於本週四放學後 4:15pm 到 302 課室進行排練及編寫大綱。如有疑問隨時電郵覆我。",
        createdAt: new Date(Date.now() - 3600000 * 2).toISOString(),
        isRead: false
      },
      {
        id: "email_2",
        fromEmail: "admin@gm.cneccc.edu.hk",
        fromName: "安柱校務處",
        toEmail: "alex_student@gm.cneccc.edu.hk",
        subject: "安柱新多媒體活動中心啟用通告",
        body: "各位安柱學生會幹事，多媒體活動中心已完成裝修並配備最新科技設施。學生會若需要申請租用該場地舉辦各項校本活動，請提前三天於校園網提交預約申請表，或聯絡校務處廖秘書。謝謝。",
        createdAt: new Date(Date.now() - 3600000 * 24).toISOString(),
        isRead: true
      }
    ],
    homework: [
      {
        id: "hw_1",
        title: "「英文作文二：科技與生活」(Essay Writing 2)",
        subject: "英文科 (English)",
        description: "Write an argumentative essay of 400 words on the theme: 'How social media shapes secondary students' mental health'. Please upload a PDF or DOCX file.",
        deadline: new Date(Date.now() + 86400000 * 2).toISOString(), // 2 days later
        teacherId: "user_wong",
        teacherName: "Ms. Wong (黃老師)"
      },
      {
        id: "hw_2",
        title: "「STEM 微電影前期劇本規劃」",
        subject: "電腦及STEM",
        description: "提交一頁紙的微電影故事大綱，需包含一個科學概念的應用（例如環保發電、物聯網等），並列出小組成員名單。格式不限，PDF/Word 均可。",
        deadline: new Date(Date.now() + 86400000 * 5).toISOString(), // 5 days later
        teacherId: "user_chan",
        teacherName: "Mr. Chan (陳老師)"
      }
    ],
    submissions: [
      {
        id: "sub_1",
        homeworkId: "hw_1",
        studentId: "user_alex",
        studentName: "Alex (黃卓軒)",
        studentClass: "5A",
        fileName: "Alex_Wong_5A_Essay2.docx",
        fileSize: "142 KB",
        submittedAt: new Date(Date.now() - 3600000 * 12).toISOString(),
        grade: "A-",
        feedback: "Excellent analysis with sound grammatical structure. Well done on highlighting both positive connectivity and negative comparison effects!"
      }
    ],
    chatMessages: [
      {
        id: "chat_1",
        senderId: "user_chan",
        senderName: "Mr. Chan (陳老師)",
        recipientId: "user_alex",
        text: "阿軒，你有收到我發給你的校園科技季刊大綱嗎？想聽聽學生會的看法。",
        createdAt: new Date(Date.now() - 3600000 * 3).toISOString()
      },
      {
        id: "chat_2",
        senderId: "user_alex",
        senderName: "Alex (黃卓軒)",
        recipientId: "user_chan",
        text: "收到！陳老師。我們剛在週會討論過，大家覺得關於『智慧校園』這節特別吸引，學生會想在下個月合辦一個宣傳工作坊！",
        createdAt: new Date(Date.now() - 3600000 * 2).toISOString()
      }
    ],
    anonymousMessages: [
      {
        id: "anon_1",
        text: "安柱排球隊女A加油呀！入前四强指日可待！一齊打爆對手！🏐🔥",
        createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
        aiStatus: "approved",
        aiFeedback: "內容健康，積極向上，屬於正面的體育活動打氣鼓勵。"
      },
      {
        id: "anon_2",
        text: "好想知圖書館新嚟嗰隻治癒系校貓叫咩名，太得意啦，日日去圖書館就係為左睇佢。😻🐈",
        createdAt: new Date(Date.now() - 3600000 * 1).toISOString(),
        aiStatus: "approved",
        aiFeedback: "內容無不當，分享校園溫馨日常。"
      }
    ]
  };
};

// Helper to load database state
const loadDB = () => {
  try {
    if (!fs.existsSync(DB_PATH)) {
      const initial = getInitialDB();
      fs.writeFileSync(DB_PATH, JSON.stringify(initial, null, 2), "utf-8");
      return initial;
    }
    const data = fs.readFileSync(DB_PATH, "utf-8");
    const db = JSON.parse(data);
    if (!db.bookings) db.bookings = [];
    if (!db.users) db.users = [];
    if (!db.otps) db.otps = [];
    if (!db.emails) db.emails = [];
    // Ensure all seeded users have a default password
    db.users.forEach((u: any) => {
      if (!u.password) {
        u.password = "Cneccc123";
      }
    });
    return db;
  } catch (err) {
    console.error("Failed to read JSON DB, returning seeds:", err);
    return getInitialDB();
  }
};

// Helper to save database state
const saveDB = (dbState: any) => {
  try {
    fs.writeFileSync(DB_PATH, JSON.stringify(dbState, null, 2), "utf-8");
  } catch (err) {
    console.error("Failed to write JSON DB:", err);
  }
};

// Lazy initialization of Gemini API Client (Prevents crash if API key is not yet set)
let _ai: any = null;
const getGeminiClient = () => {
  if (!_ai) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      console.warn("⚠️ Warning: GEMINI_API_KEY environment variable is not defined. Using regex safeguard fallback.");
      return null;
    }
    _ai = new GoogleGenAI({
      apiKey: key,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return _ai;
};

// Local Local Moderation Filter (Fallback Regex in case Gemini Key is absent)
const runLocalFallbackModeration = (text: string) => {
  const BAD_WORDS = [
    "垃圾", "白痴", "弱智", "仆街", "死人", "狗", "死全家", "死番上去", "廢柴", "乞兒", "死肥豬",
    "傻嗨", "傻X", "屌", "屌你", "戇", "戇居", "八婆", "八公", "賤人", "混蛋", "婊子", "他媽的",
    "stupid", "idiot", "bastard", "bitch", "fuck", "shitty", "asshole"
  ];
  const detected: string[] = [];
  const lowerText = text.toLowerCase();
  
  for (const word of BAD_WORDS) {
    if (lowerText.includes(word)) {
      detected.push(word);
    }
  }

  if (detected.length > 0) {
    // Generate filtered text
    let filtered = text;
    for (const d of detected) {
      const asterisks = "*".repeat(d.length);
      filtered = filtered.replace(new RegExp(d, "gi"), asterisks);
    }
    return {
      isSafe: false,
      reason: `偵測到校園敏感词彙、不當用語或潛在欺凌詞語: [${detected.join(", ")}]。依照校園政策，本留言禁止發佈。`,
      filteredText: filtered
    };
  }

  return {
    isSafe: true,
    reason: "通過安柱本地內容過濾器：無明顯粗口、侮辱或欺凌詞彙。",
    filteredText: text
  };
};

/* --- REST API --- */

// 1. Database dump
app.get("/api/state", (req, res) => {
  const db = loadDB();
  res.json(db);
});

// 2. Auth Flow : Simulated login via email (and Auto-registration of custom student profile)
app.post("/api/auth/login", (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  if (!email.toLowerCase().endsWith("@gm.cneccc.edu.hk")) {
    return res.status(400).json({ error: "不合規網域郵箱！必須使用官方網域 @gm.cneccc.edu.hk 進行登入。" });
  }

  const db = loadDB();
  let user = db.users.find((u: any) => u.email.toLowerCase() === email.toLowerCase());

  if (!user) {
    return res.status(404).json({ error: "該用戶不存在！請先切換至「註冊」選項進行註冊。" });
  }

  // Validate password
  if (user.password !== password) {
    return res.status(401).json({ error: "密碼不正確！請重新輸入。" });
  }

  res.json({ user, message: "Login successful" });
});

// 2.0a Auth : Send Verification OTP
app.post("/api/auth/send-otp", async (req, res) => {
  const { email } = req.body;
  if (!email) {
    return res.status(400).json({ error: "請輸入電郵地址！" });
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail.endsWith("@gm.cneccc.edu.hk")) {
    return res.status(400).json({ error: "不合規網域郵箱！必須使用官方網域 @gm.cneccc.edu.hk" });
  }

  const db = loadDB();

  // Check if user already exists
  const existingUser = db.users.find((u: any) => u.email.toLowerCase() === normalizedEmail);
  if (existingUser) {
    return res.status(400).json({ error: "該電子郵件已註冊，請直接登入。" });
  }

  // Rate limiting validation: 60 seconds interval check
  const existingOtpRec = db.otps.find((o: any) => o.email === normalizedEmail);
  if (existingOtpRec) {
    const timeDiffMs = Date.now() - existingOtpRec.createdAt;
    if (timeDiffMs < 60 * 1000) {
      const waitSeconds = Math.ceil((60 * 1000 - timeDiffMs) / 1000);
      return res.status(429).json({ error: `發送頻繁！請等待 ${waitSeconds} 秒後再次獲取。` });
    }
  }

  // Generate 6 digit pin code
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const expiresAt = Date.now() + 10 * 60 * 1000; // 10 minutes expiry

  // Save or overwrite this email's OTP record
  const filteredOtps = db.otps.filter((o: any) => o.email !== normalizedEmail);
  filteredOtps.push({
    email: normalizedEmail,
    code,
    expiresAt,
    createdAt: Date.now(),
    verified: false
  });
  db.otps = filteredOtps;

  // Simulate internal system email so user can read it in the live app preview
  const otpEmail = {
    id: "email_" + Date.now(),
    fromEmail: "auth_system@gm.cneccc.edu.hk",
    fromName: "中華傳道會安柱中學 系統管理處",
    toEmail: normalizedEmail,
    subject: `🔐 【安柱中學】註冊驗證碼：${code}`,
    body: `親愛的安柱師生：\n\n您正在申請註冊中華傳道會安柱中學校園預約暨功課服務平台帳戶。\n\n您的 6 位數安全驗證碼為：\n\n【  ${code}  】\n\n該驗證碼自發佈起 10 分鐘內有效。請妥善保管並在註冊界面輸入此代碼以驗證電郵，解鎖密碼設定與帳戶建立權限。\n若此操作非閣下發起，請忽略此封官方通告。\n\n安柱中學預約行政團隊 敬啟\n(CNEC Christian College Security Domain Verification Service)`,
    createdAt: new Date().toISOString(),
    isRead: false
  };
  db.emails.unshift(otpEmail);

  saveDB(db);

  // Attempt real Nodemailer SMTP dispatch with High-Availability Auto-Failover Policy and Verbose Diagnostics
  const mailSubject = `🔐 【安柱中學】註冊驗證碼：${code}`;
  
  // Custom styled email content design for Spam reduction (Both Text & Beautiful HTML backup representation)
  const mailBodyText = `親愛的安柱師生您好：\n\n您正在註冊中華傳道會安柱中學校園預約暨功課服務平台。\n\n您的 6 位數安全驗證碼為：\n\n【  ${code}  】\n\n該驗證碼自發佈起 10 分鐘內有效。請妥善保管並在註冊界面輸入此代碼以確認您擁有該郵箱，解鎖建帳密與註冊權限。\n\n若此操作非閣下發起，請忽略此封官方通告。\n\n中華傳道會安柱中學 預約行政暨安全防護科組 敬啟\n(CNEC Christian College Admin & Security Team)`;

  const mailBodyHtml = `
  <!DOCTYPE html>
  <html>
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>CNEC Christian College verification</title>
  </head>
  <body style="margin: 0; padding: 0; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; color: #1e293b;-webkit-font-smoothing: antialiased;">
    <table align="center" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 600px; margin: 20px auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.05); border: 1px solid #e2e8f0;">
      <!-- Header Banner -->
      <tr>
        <td style="background: linear-gradient(135deg, #1e3a8a 0%, #0f172a 100%); padding: 35px 40px; text-align: center;">
          <h1 style="color: #ffffff; margin: 0; font-size: 24px; font-weight: 800; letter-spacing: 0.5px; text-shadow: 0 1px 2px rgba(0,0,0,0.2);">
            中華傳道會安柱中學
          </h1>
          <div style="color: #93c5fd; font-size: 11px; font-weight: 600; text-transform: uppercase; tracking-wider; margin-top: 6px; letter-spacing: 1px;">
            CNEC Christian College • 預約輔助平台
          </div>
        </td>
      </tr>
      <!-- Body Text -->
      <tr>
        <td style="padding: 40px 40px 30px 40px;">
          <p style="margin: 0 0 16px 0; font-size: 15px; line-height: 1.6; font-weight: 500;">
            親愛的同學 / 老師：您好！
          </p>
          <p style="margin: 0 0 24px 0; font-size: 14px; line-height: 1.6; color: #475569;">
            您正在申請註冊中華傳道會安柱中學校園社交及功課管理預約平台。請在系統註冊頁面上輸入下方 6 位數安全驗證碼（One-Time Password），以驗證您的身份：
          </p>
          
          <!-- OTP Container -->
          <div style="background-color: #f1f5f9; border-radius: 12px; padding: 25px; text-align: center; margin-bottom: 24px; border: 1px dashed #cbd5e1;">
            <div style="font-size: 36px; font-weight: 800; color: #2563eb; letter-spacing: 8px; margin-bottom: 6px; font-family: 'Courier New', Courier, monospace;">
              ${code}
            </div>
            <div style="color: #64748b; font-size: 11px; font-weight: 600;">
              ⚡ 驗證碼於 10 分鐘內有效（請勿將此驗證碼洩漏給他人）
            </div>
          </div>

          <p style="margin: 0 0 16px 0; font-size: 13px; line-height: 1.6; color: #64748b;">
            💡 <strong>為確保您的安全：</strong> 該系統僅限本校師生（擁有 <code style="background-color:#f1f5f9; padding:2px 4px; border-radius:4px; font-size:12px; color:#1e3a8a;">@gm.cneccc.edu.hk</code> 網域之郵箱）註冊使用。驗證碼驗證通過後，您將可以自訂高強度帳密登錄保障隱私。
          </p>
          <p style="margin: 0; font-size: 13px; line-height: 1.6; color: #ef4444; font-weight: 600;">
            ⚠️ 若此操作非您本人發起，請直接忽略或刪除此電郵，您的帳戶將不會有任何變動。
          </p>
        </td>
      </tr>
      <!-- Footer -->
      <tr>
        <td style="background-color: #f8fafc; padding: 25px 40px; text-align: center; border-top: 1px solid #f1f5f9;">
          <p style="margin: 0 0 4px 0; font-size: 11px; color: #94a3b8; font-weight: 500;">
            安柱中學社會科及科技服務組 • 校園网络技術安全組
          </p>
          <p style="margin: 0; font-size: 11px; color: #94a3b8; font-family: monospace;">
            CNEC Christian College, Security Token Service © 2026
          </p>
        </td>
      </tr>
    </table>
  </body>
  </html>
  `;

  // Dynamic system Diagnostic Analyzer for quick developer feedback
  const diagnoseSmtpError = (err: any) => {
    const msg = (err?.message || "").toString();
    const code = (err?.code || "").toString();
    
    if (msg.includes("Invalid login") || msg.includes("535 5.7.8") || msg.includes("accepted")) {
      return {
        reason: "SMTP 憑證拒絕認證 (Authentication Blocked)",
        tips: "您的 Gmail 或 SMTP 認證密碼不被接受。強烈建議：1. 在學校 Google 帳戶啟用「兩步驟驗證」 2. 在安全設定中生成「應用程式專用密碼 (App Password)」更換 SMTP_PASS。不可直接使用登入普通密碼。"
      };
    }
    if (code === "ETIMEDOUT" || msg.includes("ETIMEDOUT") || code === "ECONNREFUSED" || msg.includes("timeout")) {
      return {
        reason: "雲端服務器端口限制/超時 (Cloud Server Port Blocking / ETIMEDOUT)",
        tips: "雲端託管平台防火牆默認阻斷 Port 25。當前系統已嘗試在 Port 465 (SSL) 與 Port 587 (STARTTLS) 間自動切換與降級重試，若仍失敗，請確認 SMTP 伺服器主機域名是否正確，或更改 SMTP_PORT 為 465。"
      };
    }
    if (msg.includes("certificate") || msg.includes("DEPTH_ZERO_SELF_SIGNED_CERT")) {
      return {
        reason: "憑證校驗安全報錯 (Self-signed Certificate block)",
        tips: "因 SSL 憑證不受信任而遭阻斷。當前系統已在容錯機制中對 TLS 自動進行了非信任放行配置。請重新確認。"
      };
    }
    if (msg.includes("550") || msg.includes("554") || msg.includes("SPF") || msg.includes("DKIM")) {
      return {
        reason: "校方域名 SPF/DKIM 安全策略攔截 (Sender Policy Framework / DKIM Denial)",
        tips: "該郵政服务器對發件地址 (@gm.cneccc.edu.hk) 有嚴格控管。請在 DNS 控制面板中將本主機外網 IP 新增到網絡發件許可 (SPF) 紀錄中，或者調整 SMTP_FROM 的寄件者身分。"
      };
    }
    return {
      reason: `未分類發信故障 (Code: ${code || "Unknown"})`,
      tips: `SMTP 回報：[${msg}]。請仔細檢查 .env 設定的 SMTP_HOST、SMTP_USER 及 SMTP_PASS，確保密鑰欄位無誤。`
    };
  };

  const host = process.env.SMTP_HOST;
  const configuredPort = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 587;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  const from = process.env.SMTP_FROM || '"中華傳道會安柱中學 系統管理處" <noreply@gm.cneccc.edu.hk>';

  let actualSent = false;
  let activeAttemptsLog: any[] = [];
  let finalDiagnosticInfo: any = null;

  if (host && user && pass) {
    // We execute dual-port retry fallback policy to secure delivery
    const attemptMailing = async (currentPort: number, secureMode: boolean) => {
      console.log(`[SMTP Attempt] Trying Pooled SMTP Dispatch: ${host}:${currentPort} (Secure: ${secureMode})`);
      
      const transporter = nodemailer.createTransport({
        host,
        port: currentPort,
        secure: secureMode,
        pool: true, // Enable powerful nodemailer reusable connection pool
        maxConnections: 3,
        maxMessages: 50,
        connectionTimeout: 8000, // Fail fast in 8s to enable immediate fallback
        auth: { user, pass },
        tls: {
          // Robust TLS cert recovery
          rejectUnauthorized: false
        }
      });

      await transporter.sendMail({
        from,
        to: normalizedEmail,
        subject: mailSubject,
        text: mailBodyText,
        html: mailBodyHtml,
        headers: {
          "X-Mailer": "Nodemailer (CNEC Christian College Automated Hub)",
          "X-Priority": "1", // Express Delivery Tag
          "Message-ID": `<otp-${code}-${Date.now()}@gm.cneccc.edu.hk>`,
          "Precedence": "bulk"
        }
      });
    };

    try {
      // First attempt using variables
      const initialSecure = configuredPort === 465;
      await attemptMailing(configuredPort, initialSecure);
      actualSent = true;
      console.log(`🏆 [HA Mail System] Sent OTP successfully using primary SMTP port ${configuredPort}!`);
    } catch (primaryErr: any) {
      console.warn(`⚠️ Primary SMTP dispatch on port ${configuredPort} failed. Error: ${primaryErr.message}`);
      activeAttemptsLog.push({ port: configuredPort, error: primaryErr.message });

      // Calculate opposing fallback port
      const fallbackPort = configuredPort === 587 ? 465 : 587;
      const fallbackSecure = fallbackPort === 465;

      try {
        console.log(`🌐 [HA Mail Failover] Attempting dual-port failover dispatch on secondary Port ${fallbackPort} (Secure: ${fallbackSecure})...`);
        await attemptMailing(fallbackPort, fallbackSecure);
        actualSent = true;
        console.log(`🏆 [HA Mail System] Sent OTP successfully via Failover port ${fallbackPort}!`);
      } catch (fallbackErr: any) {
        console.error(`❌ Complete SMTP Delivery Outage. Backup port ${fallbackPort} failed too. Error: ${fallbackErr.message}`);
        activeAttemptsLog.push({ port: fallbackPort, error: fallbackErr.message });
        
        // Populate rich diagnostic metadata for developer
        finalDiagnosticInfo = diagnoseSmtpError(primaryErr);
      }
    }
  } else {
    console.warn("⚠️ Nodemailer SMTP environment variables are missing. App initialized in mock email simulation local-mode.");
  }

  res.json({
    success: true,
    message: actualSent 
      ? "驗證碼已成功寄送至您的 @gm.cneccc.edu.hk 郵箱！"
      : "驗證碼已寄至您的校內電子郵件，您亦可在頂部「校園郵件 (Email)」分頁即時查收！",
    mockMode: !actualSent,
    diagnostics: !actualSent && finalDiagnosticInfo ? {
      errorSummary: finalDiagnosticInfo.reason,
      resolvingTips: finalDiagnosticInfo.tips,
      attempts: activeAttemptsLog
    } : null
  });
});

// 2.0b Auth : Verify OTP
app.post("/api/auth/verify-otp", (req, res) => {
  const { email, code } = req.body;
  if (!email || !code) {
    return res.status(400).json({ error: "電郵地址與驗證碼均為必填！" });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const db = loadDB();

  const otpRec = db.otps.find((o: any) => o.email === normalizedEmail);
  if (!otpRec) {
    return res.status(400).json({ error: "該信箱尚未發送過驗證碼！請點選獲取。" });
  }

  // Check expiration (expiry check)
  if (Date.now() > otpRec.expiresAt) {
    return res.status(400).json({ error: "驗證碼已過期（有效時限 10 分鐘），請重新發送！" });
  }

  // Check matching
  if (otpRec.code !== code.trim()) {
    return res.status(400).json({ error: "驗證碼不正確，請查收最新郵件並重新輸入。" });
  }

  // Mark record as verified
  otpRec.verified = true;
  otpRec.verifiedAt = Date.now();
  saveDB(db);

  res.json({
    success: true,
    message: "電郵驗證成功！設定密碼及註冊細節欄位已解鎖。"
  });
});

// 2.1 Auth : Registration
app.post("/api/auth/register", (req, res) => {
  const { email, password, name, role, classVal, studentId, avatar } = req.body;
  if (!email || !password || !name) {
    return res.status(400).json({ error: "Email, password and name are required" });
  }

  if (!email.toLowerCase().endsWith("@gm.cneccc.edu.hk")) {
    return res.status(400).json({ error: "不合規網域郵箱！必須使用官方網域 @gm.cneccc.edu.hk 進行註冊。" });
  }

  const db = loadDB();

  // STAGE VERIFICATION GATE check
  const otpRec = db.otps.find((o: any) => o.email === email.toLowerCase());
  if (!otpRec || !otpRec.verified) {
    return res.status(400).json({ error: "安全攔截！請先進行信箱驗證解鎖後再註冊個體帳號。" });
  }

  let existingUser = db.users.find((u: any) => u.email.toLowerCase() === email.toLowerCase());
  if (existingUser) {
    return res.status(400).json({ error: "該電子郵件已註冊，請直接登入。" });
  }

  // Determine avatar of default
  const defaultAvatar = avatar || `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&q=80`;

  const newUser = {
    id: "u_" + Date.now(),
    email: email.toLowerCase(),
    password: password,
    name: name,
    role: role || (email.includes("teacher") || email.includes("staff") ? "teacher" : "student"),
    class: classVal || (email.includes("teacher") ? "Staff" : "5A"),
    studentId: studentId || "202" + Math.floor(1000 + Math.random() * 9000),
    avatar: defaultAvatar,
    bio: "安柱新註冊用戶 👋 請隨時設置您的自我介紹！讓大家了解更多。",
    interests: ["E-Learning", "CNEC Spirit", "Campus Life"]
  };

  db.users.push(newUser);
  
  // Clear OTP record on success to avoid reuse
  db.otps = db.otps.filter((o: any) => o.email !== email.toLowerCase());

  saveDB(db);

  res.status(201).json({ user: newUser, message: "註冊成功！" });
});


// 3. User updates profile
app.put("/api/users/:id", (req, res) => {
  const { id } = req.params;
  const { name, bio, classVal, studentId, interests, avatar } = req.body;
  const db = loadDB();
  const idx = db.users.findIndex((u: any) => u.id === id);
  if (idx !== -1) {
    db.users[idx] = {
      ...db.users[idx],
      name: name || db.users[idx].name,
      bio: bio !== undefined ? bio : db.users[idx].bio,
      class: classVal || db.users[idx].class,
      studentId: studentId || db.users[idx].studentId,
      interests: interests || db.users[idx].interests,
      avatar: avatar || db.users[idx].avatar
    };
    saveDB(db);
    return res.json({ user: db.users[idx], message: "個人檔案更新成功！" });
  }
  res.status(404).json({ error: "User not found" });
});

// 4. Create Post
app.post("/api/posts", (req, res) => {
  const { userId, content, imageUrl, isVideo, videoFilter, videoTextOverlay, videoTextPosition, videoTrimStart, videoTrimEnd } = req.body;
  if (!userId || !content) {
    return res.status(400).json({ error: "Missing required fields" });
  }

  const db = loadDB();
  const user = db.users.find((u: any) => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  const newPost = {
    id: "p_" + Date.now(),
    userId,
    userName: user.name,
    userAvatar: user.avatar,
    userClass: user.class,
    imageUrl: imageUrl || "https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=600&q=80", // fallback school group image
    content,
    likes: [],
    comments: [],
    createdAt: new Date().toISOString(),
    isVideo: isVideo || false,
    videoFilter: videoFilter || "normal",
    videoTextOverlay: videoTextOverlay || undefined,
    videoTextPosition: videoTextPosition || "center",
    videoTrimStart: videoTrimStart !== undefined ? Number(videoTrimStart) : undefined,
    videoTrimEnd: videoTrimEnd !== undefined ? Number(videoTrimEnd) : undefined
  };

  db.posts.unshift(newPost);
  saveDB(db);
  res.status(201).json(newPost);
});

// Toggle Post Like
app.post("/api/posts/:id/like", (req, res) => {
  const { id } = req.params;
  const { userId } = req.body;
  const db = loadDB();
  const post = db.posts.find((p: any) => p.id === id);
  if (!post) {
    return res.status(404).json({ error: "Post not found" });
  }

  const activeLikes = post.likes || [];
  if (activeLikes.includes(userId)) {
    // unlike
    post.likes = activeLikes.filter((u: string) => u !== userId);
  } else {
    // like
    post.likes.push(userId);
  }
  saveDB(db);
  res.json({ likes: post.likes });
});

// Add Post Comment
app.post("/api/posts/:id/comment", (req, res) => {
  const { id } = req.params;
  const { userId, text } = req.body;
  if (!userId || !text) {
    return res.status(400).json({ error: "Required: userId and text" });
  }

  const db = loadDB();
  const post = db.posts.find((p: any) => p.id === id);
  if (!post) {
    return res.status(404).json({ error: "Post not found" });
  }

  const commentator = db.users.find((u: any) => u.id === userId);
  const newComment = {
    id: "c_" + Date.now(),
    userId,
    userName: commentator?.name || "未知校友",
    userAvatar: commentator?.avatar || "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&q=80",
    text,
    createdAt: new Date().toISOString()
  };

  post.comments.push(newComment);
  saveDB(db);
  res.status(201).json(newComment);
});

// 5. Stories
app.post("/api/stories", (req, res) => {
  const { userId, imageUrl, content } = req.body;
  if (!userId || !imageUrl) {
    return res.status(400).json({ error: "Missing required story fields" });
  }

  const db = loadDB();
  const user = db.users.find((u: any) => u.id === userId);
  if (!user) {
    return res.status(404).json({ error: "User not found" });
  }

  const newStory = {
    id: "s_" + Date.now(),
    userId,
    userName: user.name,
    userAvatar: user.avatar,
    imageUrl,
    content: content || "",
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + 86400000).toISOString() // 24 hours
  };

  db.stories.unshift(newStory);
  saveDB(db);
  res.status(201).json(newStory);
});

// 6. Emails
app.post("/api/emails", (req, res) => {
  const { fromEmail, fromName, toEmail, subject, body } = req.body;
  if (!fromEmail || !toEmail || !subject || !body) {
    return res.status(400).json({ error: "Missing email content" });
  }

  const db = loadDB();
  const newEmail = {
    id: "e_" + Date.now(),
    fromEmail,
    fromName,
    toEmail,
    subject,
    body,
    createdAt: new Date().toISOString(),
    isRead: false
  };

  db.emails.unshift(newEmail);
  saveDB(db);
  res.status(201).json(newEmail);
});

// Mark Email as Read
app.post("/api/emails/:id/read", (req, res) => {
  const { id } = req.params;
  const db = loadDB();
  const email = db.emails.find((e: any) => e.id === id);
  if (email) {
    email.isRead = true;
    saveDB(db);
    return res.json({ success: true });
  }
  res.status(404).json({ error: "Email not found" });
});

// 7. Homework Management
app.post("/api/homework", (req, res) => {
  const { title, subject, description, deadline, teacherId, teacherName, googleDocTemplateUrl, googleDocTemplateName } = req.body;
  if (!title || !subject || !deadline || !teacherId) {
    return res.status(400).json({ error: "Missing required homework fields" });
  }

  const db = loadDB();
  const newHw = {
    id: "hw_" + Date.now(),
    title,
    subject,
    description: description || "",
    deadline,
    teacherId,
    teacherName: teacherName || "安柱科任老師",
    googleDocTemplateUrl: googleDocTemplateUrl || undefined,
    googleDocTemplateName: googleDocTemplateName || undefined
  };

  db.homework.push(newHw);
  saveDB(db);
  res.status(201).json(newHw);
});

// Students Upload Submissions
app.post("/api/submissions", (req, res) => {
  const { homeworkId, studentId, studentName, studentClass, fileName, fileSize, cloudDocUrl, cloudDocName } = req.body;
  if (!homeworkId || !studentId) {
    return res.status(400).json({ error: "Missing submission fields" });
  }

  const db = loadDB();
  const newSubmission = {
    id: "sub_" + Date.now(),
    homeworkId,
    studentId,
    studentName,
    studentClass: studentClass || "5A",
    fileName: fileName || "雲端 Google Docs 功課文件.lnk",
    fileSize: fileSize || "18 KB",
    submittedAt: new Date().toISOString(),
    cloudDocUrl: cloudDocUrl || undefined,
    cloudDocName: cloudDocName || undefined
  };

  db.submissions.push(newSubmission);
  saveDB(db);
  res.status(201).json(newSubmission);
});

// Teacher grade Homework Submission
app.post("/api/submissions/:id/grade", (req, res) => {
  const { id } = req.params;
  const { grade, feedback } = req.body;

  const db = loadDB();
  const idx = db.submissions.findIndex((s: any) => s.id === id);
  if (idx !== -1) {
    db.submissions[idx].grade = grade;
    db.submissions[idx].feedback = feedback || "";
    saveDB(db);
    return res.json(db.submissions[idx]);
  }
  res.status(404).json({ error: "Submission not found" });
});

// 8. WorkGroup Chats (Direct Messaging Simulation)
app.post("/api/chats", (req, res) => {
  const { senderId, senderName, recipientId, text, imageUrl, fileUrl, fileName, fileType, fileSize } = req.body;
  if (!senderId || !text) {
    return res.status(400).json({ error: "Missing sender or text message" });
  }

  const db = loadDB();
  const newMessage = {
    id: "chat_" + Date.now(),
    senderId,
    senderName,
    recipientId: recipientId || "all_group",
    text,
    imageUrl: imageUrl || undefined,
    fileUrl: fileUrl || undefined,
    fileName: fileName || undefined,
    fileType: fileType || undefined,
    fileSize: fileSize || undefined,
    createdAt: new Date().toISOString()
  };

  db.chatMessages.push(newMessage);
  saveDB(db);
  res.status(201).json(newMessage);
});

// 9. AI-POWERED ANONYMOUS MESSAGE BOARD ("安柱黑板")
// Here is where the real server-side call to Gemini happens!
app.post("/api/anonymous", async (req, res) => {
  const { text, privacy } = req.body;
  if (!text || typeof text !== "string" || text.trim() === "") {
    return res.status(400).json({ error: "訊息內容不能為空" });
  }

  const cleanedText = text.trim();
  const db = loadDB();
  const chosenPrivacy = privacy || "public";

  // Try parsing to find model
  const ai = getGeminiClient();

  if (!ai) {
    // GEMINI_API_KEY is not configured yet, fallback to excellent local rule sandbox
    console.log("No GEMINI_API_KEY found. Running local backup rule analysis...");
    const evaluation = runLocalFallbackModeration(cleanedText);

    const newAnon = {
      id: "anon_" + Date.now(),
      text: evaluation.isSafe ? cleanedText : evaluation.filteredText,
      createdAt: new Date().toISOString(),
      aiStatus: evaluation.isSafe ? "approved" as const : "rejected" as const,
      aiFeedback: evaluation.reason,
      privacy: chosenPrivacy
    };

    db.anonymousMessages.unshift(newAnon);
    saveDB(db);
    return res.json({
      success: evaluation.isSafe,
      message: newAnon,
      evaluation
    });
  }

  try {
    console.log(`Sending message to Gemini 3.5-flash for safety and moderation audit: "${cleanedText}"`);
    
    const systemPrompt = `你是一位為香港中學「中華傳道會安柱中學」量身設計的 AI 智能審查助手。
    任務：實時偵測匿名爆料/留言板內不當的內容（包含 bullying / 欺凌、粗言穢語 / 粗口、人身攻擊、過度煽情、以及損害師生安全的內容）。
    請遵循以下香港中學教育守則：
    1. 含有任何粗言穢語、嚴重冒犯字詞（即便是諧音），必須拒绝 (isSafe: false)
    2. 如果有具體欺凌某個同學、洩漏他人隱私（學號、姓名及刻意嘲諷），必須拒绝 (isSafe: false)
    3. 如果是一般的抱怨，例如課業繁重、期末考試太難、飯堂午飯難吃等正常意見抒發，在不含人身攻擊前提下應判定為安全 (isSafe: true)
    4. 給予的簡要理由 reason 應為繁體中文，親切且具有輔導關懷性質（例如: '此留言含有攻擊性言詞，請同學在平台保持互相尊重，感謝配合。'）。
    5. 'filteredText' 是將粗口 and 侮辱性詞彙用星號 '*' 遮蔽後的安全版本。`;

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: `分析以下中學生投稿並給予JSON格式評估結果：\n"${cleanedText}"`,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            isSafe: { 
              type: Type.BOOLEAN, 
              description: "判斷內容是否合規安全、無有害內容。若合規為 true，嚴重不當/欺凌為 false。" 
            },
            reason: { 
              type: Type.STRING, 
              description: "用繁體中文回覆的一句溫和審查或通過依據說明。" 
            },
            filteredText: { 
              type: Type.STRING, 
              description: "過濾掉任何髒言穢語或欺凌人名後的修改版本文字。" 
            }
          },
          required: ["isSafe", "reason", "filteredText"]
        }
      }
    });

    const val = JSON.parse(response.text.trim());
    console.log("Gemini Audit result:", val);
    
    const isApproved = val.isSafe;

    const newAnon = {
      id: "anon_" + Date.now(),
      text: isApproved ? cleanedText : val.filteredText,
      createdAt: new Date().toISOString(),
      aiStatus: isApproved ? "approved" as const : "rejected" as const,
      aiFeedback: val.reason || (isApproved ? "內容通過 AI 審查" : "內容未通過 AI 審查"),
      privacy: chosenPrivacy
    };

    // We store all anonymous messages so both approved and rejected can be viewed under moderator dashboard/reports!
    db.anonymousMessages.unshift(newAnon);
    saveDB(db);

    res.json({
      success: isApproved,
      message: newAnon,
      evaluation: {
        isSafe: isApproved,
        reason: val.reason,
        filteredText: val.filteredText
      }
    });

  } catch (error: any) {
    console.error("Gemini moderation error, reverting to local fallback moderation:", error);
    // Graceful fallback to regex logic in case of upstream API network details or key issues
    const evaluation = runLocalFallbackModeration(cleanedText);

    const newAnon = {
      id: "anon_" + Date.now(),
      text: evaluation.isSafe ? cleanedText : evaluation.filteredText,
      createdAt: new Date().toISOString(),
      aiStatus: evaluation.isSafe ? "approved" as const : "rejected" as const,
      aiFeedback: evaluation.reason + " (⚠️ 由於 Gemini API 連線超時，已自動啟用安柱本地內容過濾器保證服務運行)",
      privacy: chosenPrivacy
    };

    db.anonymousMessages.unshift(newAnon);
    saveDB(db);
    
    res.json({
      success: evaluation.isSafe,
      message: newAnon,
      evaluation: {
        isSafe: evaluation.isSafe,
        reason: newAnon.aiFeedback,
        filteredText: evaluation.filteredText
      }
    });
  }
});


// 9.1 Blackboard interactions: Like
app.post("/api/anonymous/:id/like", (req, res) => {
  const { id } = req.params;
  const { userId } = req.body;
  if (!userId) return res.status(400).json({ error: "userId is required" });
  
  const db = loadDB();
  const msg = db.anonymousMessages.find((m: any) => m.id === id);
  if (msg) {
    if (!msg.likes) msg.likes = [];
    const idx = msg.likes.indexOf(userId);
    if (idx === -1) {
      msg.likes.push(userId);
    } else {
      msg.likes.splice(idx, 1); // toggle like
    }
    saveDB(db);
    return res.json(msg);
  }
  res.status(404).json({ error: "Message not found" });
});

// 9.2 Blackboard interactions: Repost
app.post("/api/anonymous/:id/repost", (req, res) => {
  const { id } = req.params;
  const { userId } = req.body;
  if (!userId) return res.status(400).json({ error: "userId is required" });

  const db = loadDB();
  const msg = db.anonymousMessages.find((m: any) => m.id === id);
  if (msg) {
    if (!msg.reposts) msg.reposts = [];
    const idx = msg.reposts.indexOf(userId);
    if (idx === -1) {
      msg.reposts.push(userId);
    } else {
      msg.reposts.splice(idx, 1); // toggle repost
    }
    saveDB(db);
    return res.json(msg);
  }
  res.status(404).json({ error: "Message not found" });
});

// 9.3 Blackboard interactions: Comment with Gemini Moderation!
app.post("/api/anonymous/:id/comment", async (req, res) => {
  const { id } = req.params;
  const { userId, userName, userAvatar, text } = req.body;
  if (!userId || !text) return res.status(400).json({ error: "userId and text are required" });

  const cleanedText = text.trim();
  const db = loadDB();
  const msg = db.anonymousMessages.find((m: any) => m.id === id);
  if (!msg) return res.status(404).json({ error: "Message not found" });

  // Moderate comment via Gemini
  const ai = getGeminiClient();
  let evaluation = { isSafe: true, reason: "通過審查", filteredText: cleanedText };

  if (ai) {
    try {
      const systemPrompt = `你是一位為繁體中文香港中學「中華傳道會安柱中學」設計的 AI 留言安全審查助手。
      任務：審查評論內容，嚴格過濾、篩選、掩埋任何髒字、侮辱词彙、欺凌或欺負學生日常。請用JSON格式輸出。`;
      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: `分析以下中學生投稿並給予JSON格式評估結果：\n"${cleanedText}"`,
        config: {
          systemInstruction: systemPrompt,
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              isSafe: { type: Type.BOOLEAN },
              reason: { type: Type.STRING },
              filteredText: { type: Type.STRING }
            },
            required: ["isSafe", "reason", "filteredText"]
          }
        }
      });
      evaluation = JSON.parse(response.text.trim());
    } catch (e) {
      console.error("Gemini comment evaluation error:", e);
      evaluation = runLocalFallbackModeration(cleanedText);
    }
  } else {
    evaluation = runLocalFallbackModeration(cleanedText);
  }

  if (!msg.comments) msg.comments = [];

  const newComment = {
    id: "c_" + Date.now(),
    userId,
    userName,
    userAvatar,
    text: evaluation.isSafe ? cleanedText : evaluation.filteredText,
    createdAt: new Date().toISOString(),
    aiStatus: evaluation.isSafe ? "approved" : "rejected",
    aiFeedback: evaluation.reason
  };

  msg.comments.push(newComment);
  saveDB(db);

  res.json({
    success: evaluation.isSafe,
    comment: newComment,
    message: msg
  });
});

// 10. Story interaction endpoints
app.post("/api/stories/:id/like", (req, res) => {
  const { id } = req.params;
  const { userId } = req.body;
  if (!userId) return res.status(400).json({ error: "userId is required" });

  const db = loadDB();
  const story = db.stories.find((s: any) => s.id === id);
  if (story) {
    if (!story.likes) story.likes = [];
    const idx = story.likes.indexOf(userId);
    if (idx === -1) {
      story.likes.push(userId);
    } else {
      story.likes.splice(idx, 1);
    }
    saveDB(db);
    return res.json(story);
  }
  res.status(404).json({ error: "Story not found" });
});

app.post("/api/stories/:id/react", (req, res) => {
  const { id } = req.params;
  const { userId, emoji } = req.body;
  if (!userId || !emoji) return res.status(400).json({ error: "userId and emoji are required" });

  const db = loadDB();
  const story = db.stories.find((s: any) => s.id === id);
  if (story) {
    if (!story.reactions) story.reactions = {};
    story.reactions[userId] = emoji;
    saveDB(db);
    return res.json(story);
  }
  res.status(404).json({ error: "Story not found" });
});

app.post("/api/stories/:id/reply", (req, res) => {
  const { id } = req.params;
  const { userId, userName, userAvatar, text } = req.body;
  if (!userId || !text) return res.status(400).json({ error: "userId and text are required" });

  const db = loadDB();
  const story = db.stories.find((s: any) => s.id === id);
  if (story) {
    if (!story.replies) story.replies = [];
    const newReply = {
      id: "sr_" + Date.now(),
      userId,
      userName,
      userAvatar,
      text,
      createdAt: new Date().toISOString()
    };
    story.replies.push(newReply);

    // Also simulate creating a Chat message between this user and the story creator to correspond to Direct Message!
    const partnerId = story.userId;
    const newMessage = {
      id: "chat_" + Date.now(),
      senderId: userId,
      senderName: userName,
      recipientId: partnerId,
      text: `回覆了限時動態："${story.content || '圖片'}" - ${text}`,
      createdAt: new Date().toISOString()
    };
    db.chatMessages.push(newMessage);
    
    saveDB(db);
    return res.json({ story, chatMessage: newMessage });
  }
  res.status(404).json({ error: "Story not found" });
});


/* --- Venue Booking APIs --- */

// Get all bookings
app.get("/api/bookings", (req, res) => {
  const db = loadDB();
  res.json(db.bookings || []);
});

// Create new booking with strict 2-hour and 17:30 checks
app.post("/api/bookings", (req, res) => {
  const { applicantName, applicantClass, applicantStudentId, venue, roomNumber, customVenueText, date, startTime, endTime } = req.body;
  if (!applicantName || !applicantClass || !applicantStudentId || !venue || !date || !startTime || !endTime) {
    return res.status(400).json({ error: "Missing required booking fields" });
  }

  // Time calculations
  const [startH, startM] = startTime.split(":").map(Number);
  const [endH, endM] = endTime.split(":").map(Number);
  
  if (isNaN(startH) || isNaN(startM) || isNaN(endH) || isNaN(endM)) {
    return res.status(400).json({ error: "Invalid booking times" });
  }

  const durationMin = (endH * 60 + endM) - (startH * 60 + startM);
  if (durationMin <= 0) {
    return res.status(400).json({ error: "開始時間必須早於交還時間！" });
  }

  // Rule 1: Max 2 hours (120 minutes)
  if (durationMin > 120) {
    return res.status(400).json({ error: "規上限限制：單次租借最長不允許超過 2 小時！" });
  }

  // Rule 2: Return before 17:30 (17 * 60 + 30 = 1050 minutes)
  const returnLimitMin = 17 * 60 + 30;
  const endMin = endH * 60 + endM;
  if (endMin > returnLimitMin) {
    return res.status(400).json({ error: "規上限限制：所有場地均需於 17:30 或之前交還結案！" });
  }

  const db = loadDB();
  
  const newBooking = {
    id: "b_" + Date.now(),
    applicantName,
    applicantClass,
    applicantStudentId,
    venue,
    roomNumber,
    customVenueText,
    date,
    startTime,
    endTime,
    status: 'pending',
    createdAt: new Date().toISOString()
  };

  db.bookings.push(newBooking);
  saveDB(db);

  res.status(201).json({ success: true, booking: newBooking });
});

// Approve booking by teachers
app.post("/api/bookings/:id/approve", (req, res) => {
  const { id } = req.params;
  const { teacherId, teacherName, remarks } = req.body;
  
  const db = loadDB();
  const bookingIdx = db.bookings.findIndex((b: any) => b.id === id);
  if (bookingIdx === -1) {
    return res.status(404).json({ error: "Booking application not found" });
  }

  const booking = db.bookings[bookingIdx];
  booking.status = "approved";
  booking.teacherId = teacherId || "teacher_sys";
  booking.teacherName = teacherName || "授權教師";
  booking.teacherRemarks = remarks || "批覆准許借調該場地，請依歸還期限按時清理並交還課務處。";

  // Simulate notification email to student applicant's school mailbox
  const studentUser = db.users.find((u: any) => u.studentId === booking.applicantStudentId);
  const targetEmail = studentUser ? studentUser.email : `${booking.applicantStudentId}@gm.cneccc.edu.hk`;
  
  const notifMail = {
    id: "email_" + Date.now(),
    fromEmail: "venue_system@gm.cneccc.edu.hk",
    fromName: `安柱課務行政處 (${booking.teacherName})`,
    toEmail: targetEmail,
    subject: `🚨【批准通知】閣下借用場地：『${booking.venue === "各級班房" ? `${booking.venue} (${booking.roomNumber})` : booking.venue}』已獲審批批准！`,
    body: `安柱中學預約行政團隊通知您：\n\n閣下預約的校內場地已获審核批核，詳情如下：\n\n場地名稱：${booking.venue}\n預約日期：${booking.date}\n借用時段：${booking.startTime} 至 ${booking.endTime}\n審核備註：${booking.teacherRemarks}\n\n請準時並小心使用場地公物，並於規定限時：17:30 前完成交還事宜。謝謝！`,
    createdAt: new Date().toISOString(),
    isRead: false
  };

  db.emails.unshift(notifMail);
  saveDB(db);
  
  res.json({ success: true, booking });
});

// Reject booking by teachers
app.post("/api/bookings/:id/reject", (req, res) => {
  const { id } = req.params;
  const { teacherId, teacherName, remarks } = req.body;

  const db = loadDB();
  const bookingIdx = db.bookings.findIndex((b: any) => b.id === id);
  if (bookingIdx === -1) {
    return res.status(404).json({ error: "Booking application not found" });
  }

  const booking = db.bookings[bookingIdx];
  booking.status = "rejected";
  booking.teacherId = teacherId || "teacher_sys";
  booking.teacherName = teacherName || "審計教師";
  booking.teacherRemarks = remarks || "不符合借出標準或存在時間衝突，暫時駁回申請。";

  // Simulate notification email to student applicant's school mailbox
  const studentUser = db.users.find((u: any) => u.studentId === booking.applicantStudentId);
  const targetEmail = studentUser ? studentUser.email : `${booking.applicantStudentId}@gm.cneccc.edu.hk`;

  const notifMail = {
    id: "email_" + Date.now(),
    fromEmail: "venue_system@gm.cneccc.edu.hk",
    fromName: `安柱課務行政處 (${booking.teacherName})`,
    toEmail: targetEmail,
    subject: `🚨【駁用通告】閣下借用場地：『${booking.venue}』預約已被駁回！`,
    body: `安柱中學預約行政團隊通知您：\n\n遺憾地通知閣下，因場地調配或時段衝突，您的場地借用預約已被退回，詳情如下：\n\n場地名稱：${booking.venue}\n預約日期：${booking.date}\n借用時段：${booking.startTime} 至 ${booking.endTime}\n退回因素：${booking.teacherRemarks}\n\n如有進一步需求或調整，請重新填妥申請表进行申報。祝溫習順利！`,
    createdAt: new Date().toISOString(),
    isRead: false
  };

  db.emails.unshift(notifMail);
  saveDB(db);

  res.json({ success: true, booking });
});

// Delete/cancel booking application
app.delete("/api/bookings/:id", (req, res) => {
  const { id } = req.params;
  const db = loadDB();
  const index = db.bookings.findIndex((b: any) => b.id === id);
  if (index !== -1) {
    db.bookings.splice(index, 1);
    saveDB(db);
    return res.json({ success: true, message: "Booking application canceled successfully" });
  }
  res.status(404).json({ error: "Booking not found" });
});


// Configure Vite Dev Middleware or Serve Production files
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`[CNEC Campus Social] Node Backend server listening at http://localhost:${PORT}`);
  });
}

startServer();
