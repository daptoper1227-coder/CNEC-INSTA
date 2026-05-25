/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect } from "react";

// 1. Core localization dictionary
export const translations = {
  zh: {
    // App Brand / Sidebar
    "brand.title": "CNEC INSTA",
    "brand.subtitle": "安柱校園通訊門戶",
    "nav.feed": "安柱動態 (Feed)",
    "nav.chat": "即時聊天 (Chat)",
    "nav.email": "校園郵件 (Email)",
    "nav.homework": "功課中心 (Homework)",
    "nav.booking": "場地租借 (Booking)",
    "nav.blackboard": "AI 匿名黑板",
    "nav.profile": "個人檔案 (Profile)",
    "sidebar.facultyControl": "🛡️ 安柱管理控制台已啟用",
    "sidebar.logout": "登出帳戶",

    // Common / Settings / Layouts
    "role.teacher": "教職員",
    "role.student": "學生",
    "status.online": "在線",
    "status.offline": "離線",
    "common.cancel": "取消",
    "common.confirm": "確定",
    "common.delete": "刪除",
    "common.send": "傳送",
    "common.submit": "提交",
    "common.search": "搜尋...",
    "common.loading": "正在加載...",
    "common.noData": "暫無數據",
    "common.back": "返回",
    "common.save": "儲存",
    "common.warning": "警告",

    // Feed Tab
    "feed.campusHighlights": "安柱校園精選動態",
    "feed.highlightsDesc": "匯聚安柱中學各科組社團、學術成就與學生會最新發佈的校園焦點。",
    "feed.addPostPlaceholder": "今天想跟大家分享甚麼安柱日常呢？(支援發布常規圖片帖，或選擇下方 Reels 設定生成短影音帖子哦...)",
    "feed.addPostButton": "發布安柱焦點",
    "feed.imageUrlLabel": "圖片鏈接 Image URL (可選)",
    "feed.like": "讚好",
    "feed.comment": "留言",
    "feed.commentPlaceholder": "寫下你的安柱心聲留言...",
    "feed.storyTitle": "安柱限時動態 (Stories)",
    "feed.newStoryButton": "新動態",
    "feed.storyFormTitle": "發布限時動態",
    "feed.storyImgUrl": "圖片網址 Image URL",
    "feed.storyText": "描述文字 Highlight Caption",
    "feed.videoMode": "🎞️ 轉為 Reels 模式 (附帶字幕及剪輯)",
    "feed.videoFilter": "短片濾鏡類型",
    "feed.videoFilterNormal": "正常濾鏡 Normal",
    "feed.videoFilterVintage": "懷舊黃昏 Vintage",
    "feed.videoFilterCyber": "賽博龐克 Cyberpunk",
    "feed.videoFilterWarm": "暖色調溫馨 Warm",
    "feed.videoTextOverlay": "Reels 發光跑馬燈字幕",
    "feed.videoTextPosition": "字幕位置",
    "feed.videoTrimStart": "短影音剪輯起點 (秒)",
    "feed.videoTrimEnd": "短影音剪輯終點 (秒)",

    // Chat Tab (Universal Premium Glass Theme & Advanced Group Creation)
    "chat.title": "安柱智能通訊中心",
    "chat.subtitle": "安柱專屬 256 位元端到端加盾通訊保護，支援文件、代碼及影片文件萬能傳輸。",
    "chat.contacts": "聯絡人及群組列表",
    "chat.allGroup": "📣 全校大廳廣播群 (Universal Station)",
    "chat.anonymousStaff": "🔒 密件輔導熱線 (Counseling Support)",
    "chat.createGroup": "➕ 建立自定義群組",
    "chat.groupFormTitle": "建立新通訊群組",
    "chat.groupNameLabel": "群組名稱 (Group Name)",
    "chat.groupNamePlaceholder": "例如: 5A 中文科小組 / 籃球校隊研發",
    "chat.selectMembers": "選擇群組成員 (Checkbox)",
    "chat.createBtn": "建立安全加密群組",
    "chat.chattingWith": "與 {name} 安全對話中",
    "chat.members": "成員 ({count}人)",
    "chat.inputPlaceholder": "輸入加密安全訊息...",
    "chat.voiceBtn": "錄音",
    "chat.attachBtn": "萬能上載檔案",
    "chat.sending": "發送中...",
    "chat.attachTitle": "附加文件檔案上載",
    "chat.attachDesc": "選擇您要發送的文件類型，系統將模擬為其產生對應的雲盤載入鏈結：",
    "chat.fileTypeImage": "🖼️ 圖片文件 (Unsplash)",
    "chat.fileTypeVideo": "🎥 影片格式 (MP4)",
    "chat.fileTypeDoc": "📄 Word/PDF 報告格式",
    "chat.fileTypeText": "📝 純文字/程式碼代碼",
    "chat.fileNameLabel": "自定義文件名",
    "chat.fileUrlLabel": "硬模擬 URL (預設配置佳)",
    "chat.importAttachBtn": "載入聊天消息隊列",
    "chat.filePreview": "📎 已附加：{name} ({size})",

    // Email Tab
    "email.inbox": "安柱 G-Suite 收件箱",
    "email.compose": "撰寫校園電郵",
    "email.sender": "發件人",
    "email.receiver": "收件人 (網域郵箱)",
    "email.subject": "郵件主題",
    "email.body": "電郵通訊正文",
    "email.sendBtn": "密鑰簽名下發電郵",
    "email.unread": "未讀",
    "email.read": "已讀",
    "email.from": "來自: {name}",
    "email.to": "寄給: {email}",
    "email.sentSuccess": "安柱校園郵件伺服器寄送成功！",

    // Homework Tab
    "homework.activeTasks": "本學期課業及功課任務",
    "homework.assignBtn": "➕ 部署新 homework 指標項目",
    "homework.formTitle": "部署安柱期末/常規功課指標",
    "homework.subject": "學術科目",
    "homework.title": "功課標題名",
    "homework.desc": "指示詳情與 DSE 對接要求",
    "homework.deadline": "截止繳交日期與時間",
    "homework.createBtn": "發布至全校功課分發流",
    "homework.submitHw": "上交課業",
    "homework.submitFormTitle": "交功課：{title}",
    "homework.chooseFile": "拖曳或選擇上載 PDF/Word/Excel",
    "homework.submitBtn": "上交至教務處雲存儲",
    "homework.graded": "已評分：{grade}",
    "homework.feedback": "老師叮囑：{text}",
    "homework.notSubmitted": "🚨 未交功課 (Pending)",
    "homework.gradingPanel": "📚 老師審批及批改控制台",
    "homework.grade": "給予等級 (Grade/DSE Score)",
    "homework.gradePlaceholder": "例如: 5** / A / B+",
    "homework.teacherFeedback": "批改回饋 (Feedback)",
    "homework.submitGrade": "簽發並保存批改紀錄",

    // Blackboard Tab
    "blackboard.title": "安柱智能黑板 (Anonymous Board)",
    "blackboard.subtitle": "安柱同學專屬的公眾交流黑板。所有投稿將通過 Gemini 3.5 智能過濾器進行安全保護審查。",
    "blackboard.filterApproved": "已審批通過",
    "blackboard.filterAll": "AI 審核日誌 (All Logs)",
    "blackboard.composerTitle": "撰寫及指定範圍",
    "blackboard.placeholder": "請在此輸入匿名消息...（例如：大家今年要一起拚爆 DSE 呀！或者向辛苦的科任老師表達謝意 💗）",
    "blackboard.privacyLabel": "🕵️‍♂️ 安全公開層級 (Privacy分流選擇):",
    "blackboard.privacyDesc": "指定誰可以閱讀這條匿名爆料留言：",
    "blackboard.privacyPublic": "📣 全校公開 (Universal Public)",
    "blackboard.privacyPublicDesc": "全校師生皆可查閱此留言內容",
    "blackboard.privacyTeachers": "🔒 僅限老師查看",
    "blackboard.privacyTeachersDesc": "僅對教職員開放，學生身份會自動過濾屏蔽",
    "blackboard.privacyStudents": "🎓 僅限同學查看",
    "blackboard.privacyStudentsDesc": "僅對安柱同學開放，教師身份會自動過濾屏蔽",
    "blackboard.submitBtn": "送交安全審批即時發布",
    "blackboard.evaluationTitle": "💡 投稿情景預設沙盒 (AI 輔助測試):",
    "blackboard.eval1": "🌱 1. 測試常規正能量投稿 (全校公開)",
    "blackboard.eval2": "🍎 2. 測試匯報給老師的意見 (僅限老師)",
    "blackboard.eval3": "⚠️ 3. 測試拒絕欺凌言論攔截 (僅限同學)",
    "blackboard.cardId": "檔案編號 ID: {id}",
    "blackboard.verified": "通過 AI 審核",
    "blackboard.blocked": "不合規拦截封鎖",
    "blackboard.feedbackPrefix": "安柱 AI 審查建議:",
    "blackboard.empty": "沒有符合當前身份權限、或搜尋匹配的安全留言記錄。",
    "blackboard.modalTitle": "🚨 安柱校園內容安全違規警報",
    "blackboard.modalSub": "Safety Compliance Violations Detected",
    "blackboard.modalRaw": "❌ 原始投稿文字 (Unsafe raw text value):",
    "blackboard.modalCensored": "🤕 過濾遮蔽後示意圖 (Masked censored simulation):",
    "blackboard.modalAdvisor": "安柱 IT 指導委員會之輔導意見：",
    "blackboard.modalAck": "我已閱讀並知悉安柱校園網絡守則 (Acknowledge Policies)",

    // Profile Tab
    "profile.title": "用戶偏好及個人設置",
    "profile.subtitle": "自定義您的系統視角偏好，並配對學校網域的最新設定。",
    "profile.avatar": "個人頭像 URL",
    "profile.name": "用戶暱稱",
    "profile.bio": "自我介紹 (Bio)",
    "profile.class": "指定班級 (Class/Staff)",
    "profile.schoolId": "學生證號/教職員 ID",
    "profile.interests": "學術或研究興趣 (用逗號隔開)",
    "profile.saveBtn": "保存偏好細節",
    "profile.languageTitle": "🌐 全域系統語言 (System Language)",
    "profile.themeTitle": "🌓 顯示主題深淺配置 (Theme Preference)",
    "profile.themeDark": "切換為深邃黑夜 (Deep Dark Mode)",
    "profile.themeLight": "切換為護眼晴朗 (Clean Light Mode)",
    "profile.gpsTitle": "📍 GPS 校區位置傳感保護",
    "profile.gpsTip": "開啟後可自動顯示「葵涌梨貝街6號」為您提供當前網域定位，提高安柱通訊錄盾級防護。",
    "profile.gpsActive": "定位傳感防護已啟動",
    "profile.gpsInactive": "定位已隱蔽",
    "profile.sandboxTitle": "🛠️ 教務身份測試切換器 (Sandbox Sandbox Roles)",
    "profile.sandboxTip": "一鍵切換不同師生角色身份，實時體驗隱私分流黑板、功課批改、系統權限的不同視野：",
    "profile.sandboxAlex": "切換為 Alex (5A 學生)",
    "profile.sandboxChloe": "切換為 Chloe (5A 學生)",
    "profile.sandboxChan": "切換為 Mr. Chan (STEM科 老師)",
    "profile.sandboxWong": "切換為 Ms. Wong (英文科 老師)",
  },
  en: {
    // App Brand / Sidebar
    "brand.title": "CNEC INSTA",
    "brand.subtitle": "CNEC Christian College Portal",
    "nav.feed": "Campus Feed",
    "nav.chat": "Secure Chat",
    "nav.email": "Campus Email",
    "nav.homework": "Homework Hub",
    "nav.booking": "Venue Booking",
    "nav.blackboard": "AI Blackboard",
    "nav.profile": "My Profile",
    "sidebar.facultyControl": "🛡️ Faculty Control Enabled",
    "sidebar.logout": "Logout Account",

    // Common / Settings / Layouts
    "role.teacher": "Faculty Staff",
    "role.student": "Student",
    "status.online": "Online",
    "status.offline": "Offline",
    "common.cancel": "Cancel",
    "common.confirm": "Confirm",
    "common.delete": "Delete",
    "common.send": "Send",
    "common.submit": "Submit",
    "common.search": "Search...",
    "common.loading": "Loading...",
    "common.noData": "No data record",
    "common.back": "Back",
    "common.save": "Save Changes",
    "common.warning": "Warning",

    // Feed Tab
    "feed.campusHighlights": "CNEC Campus Highlights",
    "feed.highlightsDesc": "Gather the latest announcements, sports news, STEM achievements, and Student Union updates.",
    "feed.addPostPlaceholder": "Share some daily school bits? (You can choose the Reels mode settings below to convert to video format...)",
    "feed.addPostButton": "Publish Post highlights",
    "feed.imageUrlLabel": "Optional Image Link (URL)",
    "feed.like": "Like",
    "feed.comment": "Comment",
    "feed.commentPlaceholder": "Write an friendly reply...",
    "feed.storyTitle": "Stories",
    "feed.newStoryButton": "Add Story",
    "feed.storyFormTitle": "Publish Instant Story",
    "feed.storyImgUrl": "Image URL",
    "feed.storyText": "Highlight Caption",
    "feed.videoMode": "🎞️ Enable Reels Mode (with Subtitles & Crop)",
    "feed.videoFilter": "Short Video Filter Style",
    "feed.videoFilterNormal": "Normal Filter Style",
    "feed.videoFilterVintage": "Sunset Vintage Retro",
    "feed.videoFilterCyber": "Cyberpunk Neon Grid",
    "feed.videoFilterWarm": "Warm & Gentle Glow",
    "feed.videoTextOverlay": "Reels Glowing Subtitles Text",
    "feed.videoTextPosition": "Subtitles Position",
    "feed.videoTrimStart": "Crop Start Position (seconds)",
    "feed.videoTrimEnd": "Crop End Position (seconds)",

    // Chat Tab (Universal Premium Glass Theme & Advanced Group Creation)
    "chat.title": "CNEC Intelligent Message Center",
    "chat.subtitle": "End-to-end 256-bit encrypted secure communication. Supports multi-media reports, files, and audio notes.",
    "chat.contacts": "Contacts & Groups Directory",
    "chat.allGroup": "📣 All-School Lounge Broadcast",
    "chat.anonymousStaff": "🔒 Counseling Hotline Support",
    "chat.createGroup": "➕ Create Custom WorkGroup",
    "chat.groupFormTitle": "Spawn Encrypted Chat Group",
    "chat.groupNameLabel": "Group Subject Name",
    "chat.groupNamePlaceholder": "e.g., 5A English Study / BasketBall Team Pro",
    "chat.selectMembers": "Select Peers & Academics (Checkbox)",
    "chat.createBtn": "Deploy Secured Group",
    "chat.chattingWith": "Secured conversation with {name}",
    "chat.members": "Members ({count} users)",
    "chat.inputPlaceholder": "Write an encrypted message...",
    "chat.voiceBtn": "Rec",
    "chat.attachBtn": "Insert Document attachment",
    "chat.sending": "Encrypting & Sending...",
    "chat.attachTitle": "Universal Document Attachement Upload Dialog",
    "chat.attachDesc": "Select high fidelity simulated documents format. System generates realistic downloads endpoints for chat:",
    "chat.fileTypeImage": "🖼️ Image Asset format (Unsplash)",
    "chat.fileTypeVideo": "🎥 Video Format stream (MP4)",
    "chat.fileTypeDoc": "📄 Document (Word / PDF / Excel)",
    "chat.fileTypeText": "📝 Source code / Script snippet",
    "chat.fileNameLabel": "Name of the payload document",
    "chat.fileUrlLabel": "Generated Link Destination",
    "chat.importAttachBtn": "Append payloads to dialog queue",
    "chat.filePreview": "📎 Attachment: {name} ({size})",

    // Email Tab
    "email.inbox": "G-Suite Mailbox",
    "email.compose": "Draft Academic Letter",
    "email.sender": "Sender ID",
    "email.receiver": "Recipient Domain email",
    "email.subject": "Mail Title",
    "email.body": "Academic Body Details",
    "email.sendBtn": "Digitally Sign & Dispatch Email",
    "email.unread": "NEW",
    "email.read": "READ",
    "email.from": "From: {name}",
    "email.to": "Recipient: {email}",
    "email.sentSuccess": "Successfully dispatched message thread!",

    // Homework Tab
    "homework.activeTasks": "Academic Assignments & Targets",
    "homework.assignBtn": "➕ Launch a new assignment card",
    "homework.formTitle": "Deploy New Syllabus Evaluation Metrics",
    "homework.subject": "Academic Curriculum",
    "homework.title": "Task Headline Topic",
    "homework.desc": "Guidelines instructions & grading constraints",
    "homework.deadline": "Deadline limit & grace schedule",
    "homework.createBtn": "Broadcast task to academic stream",
    "homework.submitHw": "Upload submissions",
    "homework.submitFormTitle": "Submit Workpiece for: {title}",
    "homework.chooseFile": "Drag or click to choose File (PDF/Word/Excel)",
    "homework.submitBtn": "Commit to database file repository",
    "homework.graded": "Graded DSE: {grade}",
    "homework.feedback": "Faculty instructions: {text}",
    "homework.notSubmitted": "🚨 Pending submission",
    "homework.gradingPanel": "📚 Teaching Evaluation Dashboard",
    "homework.grade": "Assign DSE score / Rank grade",
    "homework.gradePlaceholder": "e.g., 5** / A / B+",
    "homework.teacherFeedback": "Faculty Remarks (Constructive Feedbacks)",
    "homework.submitGrade": "Seal and dispatch grade file",

    // Blackboard Tab
    "blackboard.title": "CNEC AI Blackboard (Anonymous)",
    "blackboard.subtitle": "The exclusive school bulletin. Posts are monitored by enterprise level Gemini AI safeguards on Lei Pui street.",
    "blackboard.filterApproved": "Approved Feed",
    "blackboard.filterAll": "Security Review Logs",
    "blackboard.composerTitle": "Create anonymous thread",
    "blackboard.placeholder": "Share your campus words... (e.g., MS Wong thank you for the English support, let's achieve 5** DSE together! 💗)",
    "blackboard.privacyLabel": "🕵️‍♂️ Audience Scope 분류 Privacy:",
    "blackboard.privacyDesc": "Select target visibility criteria:",
    "blackboard.privacyPublic": "📣 Public Broadcast (Universal)",
    "blackboard.privacyPublicDesc": "Both students and faculty can check this thread",
    "blackboard.privacyTeachers": "🔒 Faculty Direct Only",
    "blackboard.privacyTeachersDesc": "Only visible to school staffs. Overridden on student screens",
    "blackboard.privacyStudents": "🎓 Student Peer Circle Only",
    "blackboard.privacyStudentsDesc": "Only visible to fellow students. Filtered out from teachers",
    "blackboard.submitBtn": "Commit to AI Security review boards",
    "blackboard.evaluationTitle": "💡 Sandbox Playground Cases for immediate simulation:",
    "blackboard.eval1": "🌱 1. Friendly positive message (Public Broadcast)",
    "blackboard.eval2": "🍎 2. Academic direct suggestion (Faculty eyes only)",
    "blackboard.eval3": "⚠️ 3. Bullying test case (Automated system blocker)",
    "blackboard.cardId": "Database index ID: {id}",
    "blackboard.verified": "AI Inspected Safe",
    "blackboard.blocked": "Censored & blocked",
    "blackboard.feedbackPrefix": "Safehouse Guidelines Feedback:",
    "blackboard.empty": "No registered post logs matches your visibility filters or query.",
    "blackboard.modalTitle": "🚨 CNEC School Content Safety violation report",
    "blackboard.modalSub": "Compliance Infraction Intercepted",
    "blackboard.modalRaw": "❌ Original payload message text:",
    "blackboard.modalCensored": "🤕 Safety-Masked Mock demonstration preview:",
    "blackboard.modalAdvisor": "Ethics Committee Pedagogic feedback summary:",
    "blackboard.modalAck": "I acknowledge and agree to adhere to the digital standards of CNEC",

    // Profile Tab
    "profile.title": "User settings & visual metrics",
    "profile.subtitle": "Define custom systems configurations, language structures, and access sandbox testing logs.",
    "profile.avatar": "Profile Avatar URL link",
    "profile.name": "Public Nickname",
    "profile.bio": "Introduce yourself (Biography)",
    "profile.class": "Associated class section",
    "profile.schoolId": "Unique Academic Card Registration ID",
    "profile.interests": "Interests & Research vectors (separated by letters)",
    "profile.saveBtn": "Commit changes directly to environment",
    "profile.languageTitle": "🌐 Global System Localization (Language)",
    "profile.themeTitle": "🌓 Adaptive Themes settings",
    "profile.themeDark": "Switch to Deep Dark Theme",
    "profile.themeLight": "Switch to Pure Luminescence Light Theme",
    "profile.gpsTitle": "📍 GPS coordinates virtual shield",
    "profile.gpsTip": "Emulates GPS network sensor to align digital records to Lei Pui St coordinates, hardening CNEC firewall protect logs.",
    "profile.gpsActive": "GPS Sensor Online & active",
    "profile.gpsInactive": "GPS Sensor hidden",
    "profile.sandboxTitle": "🛠️ Educator & Pupil Sandbox Roles switcher (Testing Hub)",
    "profile.sandboxTip": "Swiftly transpose roles identities dynamically with immediate data privilege changes to test system capability:",
    "profile.sandboxAlex": "Alex (5A - Student Leader)",
    "profile.sandboxChloe": "Chloe (5A - Science Student)",
    "profile.sandboxChan": "Mr. Chan (STEM Educator)",
    "profile.sandboxWong": "Ms. Wong (English Educator)",
  }
} as const;

export type TranslationKey = keyof typeof translations.zh;

interface AppContextType {
  language: "zh" | "en";
  setLanguage: (lang: "zh" | "en") => void;
  darkMode: boolean;
  setDarkMode: (dark: boolean) => void;
  locationEnabled: boolean;
  setLocationEnabled: (loc: boolean) => void;
  t: (key: TranslationKey | string, replaceParams?: Record<string, string | number>) => string;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Read state from localStorage to preserve preferences across restarts
  const [language, setLanguageState] = useState<"zh" | "en">(() => {
    const saved = localStorage.getItem("cnec_lang");
    return (saved === "en" || saved === "zh") ? saved : "zh";
  });

  const [darkMode, setDarkModeState] = useState<boolean>(() => {
    const saved = localStorage.getItem("cnec_dark");
    return saved === "true";
  });

  const [locationEnabled, setLocationEnabledState] = useState<boolean>(() => {
    const saved = localStorage.getItem("cnec_location");
    return saved !== "false"; // default true
  });

  // Keep localStorage in sync
  const setLanguage = (lang: "zh" | "en") => {
    localStorage.setItem("cnec_lang", lang);
    setLanguageState(lang);
  };

  const setDarkMode = (dark: boolean) => {
    localStorage.setItem("cnec_dark", String(dark));
    setDarkModeState(dark);
  };

  const setLocationEnabled = (loc: boolean) => {
    localStorage.setItem("cnec_location", String(loc));
    setLocationEnabledState(loc);
  };

  // 2. Synchronize Dark Mode Class with Dom Element safely on change
  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [darkMode]);

  // Translate lookup helper which dynamically maps keys and injects parameters
  const t = (key: string, replaceParams?: Record<string, string | number>): string => {
    const dict = translations[language] || translations.zh;
    let fallbackDict = translations.zh;
    
    let text = (dict as any)[key] || (fallbackDict as any)[key] || key;

    if (replaceParams) {
      Object.entries(replaceParams).forEach(([k, val]) => {
        text = text.replace(`{${k}}`, String(val));
      });
    }
    return text;
  };

  return (
    <AppContext.Provider
      value={{
        language,
        setLanguage,
        darkMode,
        setDarkMode,
        locationEnabled,
        setLocationEnabled,
        t,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useApp must be parsed within an AppProvider wrapper.");
  }
  return context;
};
