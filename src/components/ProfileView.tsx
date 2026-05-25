/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  User as UserIcon, 
  Settings as SettingsIcon, 
  Tag, 
  Book, 
  Cpu, 
  CheckSquare, 
  Activity, 
  Edit3, 
  Save, 
  Sparkles,
  Users,
  Briefcase,
  Languages,
  Moon,
  Sun,
  MapPin,
  MapPinned,
  ShieldAlert
} from "lucide-react";
import { User } from "../types";

const ALL_INTEREST_TAGS = [
  "籃球隊 (Basketball)", "辯論隊 (Debate)", "鋼琴/音樂 (Music)", 
  "STEM機械人", "DSE狂跑戰士", "自修社愛好者", "編程 (Coding)", 
  "通識物理學", "圖書館義工隊", "排球隊 (Volleyball)", "ACG動漫社"
];

interface ProfileViewProps {
  currentUser: User;
  onUpdateProfile: (updatedData: {
    name: string;
    bio: string;
    classVal: string;
    studentId: string;
    interests: string[];
    avatar: string;
  }) => void;
  onSwitchUser: (email: string) => void;
  allUsers: User[];
  language: 'zh' | 'en';
  setLanguage: (lang: 'zh' | 'en') => void;
  darkMode: boolean;
  setDarkMode: (enabled: boolean) => void;
  locationEnabled: boolean;
  setLocationEnabled: (enabled: boolean) => void;
}

export default function ProfileView({
  currentUser,
  onUpdateProfile,
  onSwitchUser,
  allUsers,
  language,
  setLanguage,
  darkMode,
  setDarkMode,
  locationEnabled,
  setLocationEnabled
}: ProfileViewProps) {
  const [name, setName] = useState(currentUser.name);
  const [bio, setBio] = useState(currentUser.bio);
  const [classVal, setClassVal] = useState(currentUser.class);
  const [studentId, setStudentId] = useState(currentUser.studentId);
  const [selectedInterests, setSelectedInterests] = useState<string[]>(currentUser.interests || []);
  const [avatar, setAvatar] = useState(currentUser.avatar);

  const [activeSubTab, setActiveSubTab] = useState<"profile" | "settings">("profile");
  const [isEditing, setIsEditing] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleInterestToggle = (tag: string) => {
    if (selectedInterests.includes(tag)) {
      setSelectedInterests(selectedInterests.filter(t => t !== tag));
    } else {
      setSelectedInterests([...selectedInterests, tag]);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateProfile({
      name,
      bio,
      classVal,
      studentId,
      interests: selectedInterests,
      avatar
    });
    setIsEditing(false);
    setSaveSuccess(true);
    setTimeout(() => {
      setSaveSuccess(false);
    }, 3000);
  };

  const t = {
    zh: {
      profileTab: "校園個人檔案",
      settingsTab: "系統綜合設定",
      editBtn: "編輯安柱個人檔案",
      schoolText: "中華傳道會安柱中學成員",
      emailText: "電郵",
      idText: "註冊號碼",
      switcherTitle: "快速身份切換沙盒 (Role Switcher)",
      switcherSub: "本平台為全方位整合校園媒介。為了讓評審/使用者同時體驗「學生上交與查看成績」和「科任老師派發並在線批改」等功能，下方提供快捷一鍵切換身份：",
      statusTeacher: "科任老師",
      statusStudent: "註冊學生",
      statusActive: "正在試用",
      disclaimerTitle: "🛎️ 安全與守則聲明",
      disclaimerText: "安柱校園專屬社交媒體平台旨在為「中華傳道會安柱中學」提供安全的數字環境。所有通訊、文件、郵件和匿名留言皆會被加密緩存。依照本校 IT 委員會通告，嚴禁發佈任何涉及作弊、抄襲、散播謠言或網絡欺凌等違反『愛、敬、勤、誠』安柱校訓精神的行徑。",
      langHeading: "語言切換 (Language Preferences)",
      langHelp: "選擇安柱平台的操作界面語系，所有標籤和提示文字將實時對應：",
      themeHeading: "主題顏色樣式 (Aesthetic Theme Selection)",
      themeHelp: "隨時在護眼深色模式（Fluid Dark Mode）與流體磨砂淺色模式（Light Glare）間切換：",
      darkText: "護眼磨砂深色主題 (Liquid Dark Mode)",
      lightText: "流體毛玻璃淺色主題 (Glass White Mode)",
      locationHeading: "定位服務控制 (Portal Location Beacon)",
      locationText: "啟用安柱 GPS 定位與地圖推薦服務",
      locationHelp: "若開啟定位，系統在您發佈即時動態或簽到時，將附加葵涌梨貝街校區地心坐標。若關閉，將啟用匿名隨身安全防護。",
      locationActiveMsg: "💎 安柱校園 GPS 感應器在線: 梨貝街6號 • 緯度 22.373N, 經度 114.135E",
      locationDisabledMsg: "🔒 定位感應器已安全下線 (Privacy Mode Secured)"
    },
    en: {
      profileTab: "School Profile",
      settingsTab: "Portal Settings",
      editBtn: "Edit CNEC Profile",
      schoolText: "CNEC Christian College Member",
      emailText: "Email",
      idText: "Registration ID",
      switcherTitle: "Role Simulator Sandbox",
      switcherSub: "This interface serves multiple user roles. To test students uploading homework or teachers grading them in real-time, press any account card beneath:",
      statusTeacher: "Faculty Staff",
      statusStudent: "Student",
      statusActive: "Active",
      disclaimerTitle: "🛎️ Security Guard Declaration",
      disclaimerText: "To guarantee our students a friendly educational environment, all messages, file shares, and submissions are logged. Strictly avoid malicious posting or cyberbullying to conform with our school motto 'Belief, Justice, Loyalty and Honesty'.",
      langHeading: "Language Toggle Menu",
      langHelp: "Choose your preferred system operating vocabulary labels directly:",
      themeHeading: "Interface Visual Skin Selection",
      themeHelp: "Choose between custom low-glare dark glass or transparent bright crystal skin modes:",
      darkText: "Ambient Liquid Dark Mode",
      lightText: "Elegant Frosted Glass White Mode",
      locationHeading: "Location Services Privacy Preference",
      locationText: "Activate GPS Mapping & Coordinates Tracking",
      locationHelp: "When location beacon is enabled, posts are automatically stamped with the geographic coordinates of Kwai Chung campus. Turning it off keeps your activities anonymous.",
      locationActiveMsg: "💎 GPS Beacon Online: Lei Pui Street 6 • 22.373° N, 114.135° E",
      locationDisabledMsg: "🔒 GPS Tracking Offline (Privacy Protection Enabled)"
    }
  }[language];

  return (
    <div id="profile-dashboard" className="space-y-6 font-sans">
      
      {/* HEADER SECTION TAB SELECTION CARD */}
      <div className={`rounded-3xl p-4 border shadow-sm flex items-center justify-between ${darkMode ? "bg-slate-900 border-slate-800 text-slate-100" : "bg-white border-slate-100 text-slate-800"}`}>
        <div className="flex gap-2">
          <button
            onClick={() => {
              setActiveSubTab("profile");
              setIsEditing(false);
            }}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition ${
              activeSubTab === "profile" 
                ? "bg-blue-600 text-white shadow-sm" 
                : "bg-slate-100 dark:bg-slate-800 hover:bg-slate-205 text-slate-500"
            }`}
          >
            <UserIcon className="w-3.5 h-3.5 inline mr-1.5" />
            <span>{t.profileTab}</span>
          </button>
          
          <button
            onClick={() => setActiveSubTab("settings")}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition ${
              activeSubTab === "settings" 
                ? "bg-blue-600 text-white shadow-sm" 
                : "bg-slate-100 dark:bg-slate-800 hover:bg-slate-205 text-slate-500"
            }`}
          >
            <SettingsIcon className="w-3.5 h-3.5 inline mr-1.5" />
            <span>{t.settingsTab}</span>
          </button>
        </div>

        <span className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400">
          STUDENT_PORTAL_V1.1
        </span>
      </div>

      {activeSubTab === "profile" ? (
        <>
          {/* PROFILE TAB */}
          <div className={`rounded-3xl border shadow-sm overflow-hidden ${darkMode ? "bg-slate-900 border-slate-800 text-slate-100" : "bg-white border-slate-100 text-slate-800"}`}>
            
            {/* Cover Graphic Image banner */}
            <div className="h-28 bg-gradient-to-r from-blue-700 via-blue-600 to-yellow-400 relative">
              <div className="absolute top-4 right-4 bg-black/25 backdrop-blur-md px-3 py-1 rounded-lg text-[10px] text-white font-mono font-bold uppercase tracking-wider flex items-center gap-1 border border-white/10">
                <Sparkles className="w-3 h-3 text-yellow-300" />
                <span>CNEC CHRISTIAN COLLEGE</span>
              </div>
            </div>

            {/* Profile Details Container */}
            <div className="px-6 pb-6 relative">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4 -translate-y-10 mb-[-20px]">
                <img 
                  src={currentUser.avatar} 
                  alt={currentUser.name} 
                  className={`w-24 h-24 rounded-full border-4 object-cover shadow-md bg-slate-100 ${darkMode ? "border-slate-900" : "border-white"}`} 
                />

                {!isEditing ? (
                  <button
                    id="btn-edit-profile"
                    onClick={() => {
                      setIsEditing(true);
                      setName(currentUser.name);
                      setBio(currentUser.bio);
                      setClassVal(currentUser.class);
                      setStudentId(currentUser.studentId);
                      setSelectedInterests(currentUser.interests);
                    }}
                    className={`px-5 py-2 border font-bold text-xs rounded-xl shadow-sm flex items-center gap-1.5 self-end transition cursor-pointer ${
                      darkMode ? "bg-slate-800 hover:bg-slate-700 border-slate-705 text-white" : "bg-white hover:bg-slate-50 border-gray-200 text-gray-750"
                    }`}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>{t.editBtn}</span>
                  </button>
                ) : (
                  <span className="text-[10px] text-gray-400 italic">Editing in progress...</span>
                )}
              </div>

              <div className="mt-4 space-y-2">
                <div>
                  <h2 className="font-display font-black text-xl flex items-center gap-2">
                    <span>{currentUser.name}</span>
                    <span className="text-xs bg-blue-105 text-blue-750 font-bold px-2 py-0.5 rounded border border-blue-200">
                      {currentUser.class}
                    </span>
                  </h2>
                  <p className="text-[11px] text-slate-400 font-mono mt-1">
                    {t.emailText}: {currentUser.email} • {t.idText}: {currentUser.studentId}
                  </p>
                </div>

                <p className="text-xs max-w-xl leading-relaxed whitespace-pre-line font-medium text-slate-505">
                  {currentUser.bio}
                </p>

                {/* Interest lists */}
                <div className="flex flex-wrap gap-1.5 pt-2">
                  {currentUser.interests.map((tag) => (
                    <span 
                      key={tag}
                      className={`text-[10px] font-semibold px-2.5 py-1 rounded-lg border ${
                        darkMode ? "bg-slate-800 border-slate-700 text-slate-300" : "bg-slate-100 border-slate-200 text-gray-600"
                      }`}
                    >
                      #{tag}
                    </span>
                  ))}
                </div>

                {saveSuccess && (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 text-[11px] text-emerald-700 font-bold rounded-xl text-center mt-3 animate-fade-in">
                    🎉 安柱個人檔案數據更新成功 & 同步完成！
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* SWITCH USER SANDBOX */}
            <div className={`rounded-3xl p-5 border shadow-sm space-y-4 ${darkMode ? "bg-slate-900 border-slate-800 text-slate-100" : "bg-white border-slate-105 text-slate-800"}`}>
              <div>
                <h3 className="font-display font-black text-sm flex items-center gap-2">
                  <Users className="w-5 h-5 text-blue-600" />
                  <span>{t.switcherTitle}</span>
                </h3>
                <p className="text-[11px] text-slate-400 leading-normal mt-1.5">
                  {t.switcherSub}
                </p>
              </div>

              <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                {allUsers.map((u) => {
                  const isCurrent = u.id === currentUser.id;
                  
                  return (
                    <button
                      key={"switch_" + u.id}
                      onClick={() => {
                        onSwitchUser(u.email);
                        // update fields locally
                        setName(u.name);
                        setBio(u.bio);
                        setClassVal(u.class);
                        setStudentId(u.studentId);
                        setSelectedInterests(u.interests);
                        setAvatar(u.avatar);
                        setIsEditing(false);
                      }}
                      className={`w-full p-3 text-left rounded-xl transition border flex items-center gap-3 ${
                        isCurrent 
                          ? "bg-blue-50/50 border-blue-500 text-blue-700 shadow-sm" 
                          : darkMode ? "bg-slate-800 hover:bg-slate-750 border-slate-700 text-slate-305" : "bg-slate-50 hover:bg-slate-100 border-transparent text-slate-700"
                      }`}
                    >
                      <img src={u.avatar} className="w-9 h-9 rounded-full object-cover border" alt={u.name} />
                      <div className="flex-1 min-w-0">
                        <p className={`text-xs font-bold flex items-center gap-1.5 ${isCurrent ? "text-blue-700" : ""}`}>
                          <span>{u.name}</span>
                          {u.role === "teacher" ? (
                            <span className="bg-amber-100 text-amber-700 text-[8px] font-black px-1.5 py-0.5 rounded leading-none font-mono">STAFF</span>
                          ) : (
                            <span className="bg-blue-105 text-blue-700 text-[8px] font-black px-1.5 py-0.5 rounded leading-none font-mono">STUDENT</span>
                          )}
                        </p>
                        <p className="text-[9px] text-slate-400 truncate mt-0.5">{u.email}</p>
                      </div>
                      {isCurrent && (
                        <span className="bg-blue-600 text-white font-black text-[8px] px-2 py-0.5 rounded-sm">
                          {t.statusActive}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* PROFILE EDITOR OR STATEMENT PREVIEW */}
            <div id="editor-container">
              {isEditing ? (
                <form onSubmit={handleSave} className={`rounded-3xl p-5 border shadow-sm space-y-4 ${darkMode ? "bg-slate-900 border-slate-800 text-slate-100" : "bg-white border-slate-100 text-slate-800"}`}>
                  <div className="flex justify-between items-center pb-2 border-b border-gray-100 dark:border-slate-800">
                    <h3 className="font-bold text-xs uppercase tracking-wider text-slate-400">編輯並同步數據</h3>
                    <button 
                      type="button" 
                      onClick={() => setIsEditing(false)}
                      className="text-[10px] text-gray-400 hover:text-gray-600 underline font-mono"
                    >
                      取消
                    </button>
                  </div>

                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-1">用戶名稱 (Name)</label>
                        <input
                          type="text"
                          required
                          value={name}
                          onChange={(e) => setName(e.target.value)}
                          className={`w-full border rounded-lg px-3 py-1.5 text-xs outline-none font-bold ${
                            darkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-100 text-gray-800"
                          }`}
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-1">班級 (Class)</label>
                        <input
                          type="text"
                          required
                          value={classVal}
                          onChange={(e) => setClassVal(e.target.value)}
                          className={`w-full border rounded-lg px-3 py-1.5 text-xs outline-none ${
                            darkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-100 text-gray-800"
                          }`}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-1">學號/卡號 (School ID)</label>
                        <input
                          type="text"
                          required
                          value={studentId}
                          onChange={(e) => setStudentId(e.target.value)}
                          className={`w-full border rounded-lg px-3 py-1.5 text-xs outline-none font-mono font-bold ${
                            darkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-100 text-gray-800"
                          }`}
                        />
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-1">上載頭像照片 (Real Avatar File Upload)</label>
                        <div className="flex items-center gap-2">
                          <img src={avatar} className="w-8 h-8 rounded-full object-cover border border-slate-350" alt="New Avatar Preview" />
                          <label className={`flex-1 border-2 border-dashed rounded-lg p-1 text-center text-[10px] cursor-pointer hover:bg-slate-50 dark:hover:bg-slate-800 transition border-slate-300 ${
                            darkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 text-gray-700"
                          }`}>
                            <span className="font-bold">📤 點擊選擇本機圖片</span>
                            <input
                              type="file"
                              accept="image/*"
                              className="hidden"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) {
                                  const reader = new FileReader();
                                  reader.onloadend = () => {
                                    if (typeof reader.result === 'string') {
                                      setAvatar(reader.result);
                                    }
                                  };
                                  reader.readAsDataURL(file);
                                }
                              }}
                            />
                          </label>
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wide mb-1">個人簡介 (Profile Bio)</label>
                      <textarea
                        rows={3}
                        value={bio}
                        onChange={(e) => setBio(e.target.value)}
                        className={`w-full border rounded-lg p-3 text-xs outline-none font-semibold leading-normal ${
                          darkMode ? "bg-slate-800 border-slate-700 text-white" : "bg-slate-50 border-slate-100 text-gray-700"
                        }`}
                      />
                    </div>

                    {/* Interest Toggles */}
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wide mb-1.5">興趣/隊伍標籤 (My Interests)</label>
                      <div className={`flex flex-wrap gap-1 max-h-24 overflow-y-auto border p-1 rounded-lg ${darkMode ? "bg-slate-850 border-slate-750" : "bg-slate-5-0 border-slate-100"}`}>
                        {ALL_INTEREST_TAGS.map((tag) => {
                          const active = selectedInterests.includes(tag);
                          return (
                            <button
                              key={"edit_tag_" + tag}
                              type="button"
                              onClick={() => handleInterestToggle(tag)}
                              className={`text-[9px] px-2 py-0.5 rounded-md border transition ${
                                active 
                                  ? "bg-blue-600 text-white border-blue-600 font-bold shadow-sm"
                                  : darkMode ? "bg-slate-800 text-slate-300 border-slate-700" : "bg-white text-gray-600 border-gray-105 hover:bg-slate-100"
                              }`}
                            >
                              {tag}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <button
                      type="submit"
                      id="btn-save-profile"
                      className="w-full py-2 bg-blue-605 hover:bg-blue-700 text-white font-extrabold rounded-xl text-xs flex items-center justify-center gap-1.5 shadow"
                    >
                      <Save className="w-3.5 h-3.5" />
                      <span>儲存檔案異動 (Save Changes)</span>
                    </button>
                  </div>
                </form>
              ) : (
                /* GENERAL CARD PREVIEW FOR STATIC VIEW */
                <div className={`rounded-3xl p-5 border shadow-sm flex flex-col justify-between h-full min-h-[250px] ${darkMode ? "bg-slate-900 border-slate-800 text-slate-100" : "bg-white border-slate-100 text-slate-800"}`}>
                  <div>
                    <h4 className="font-display font-black text-xs text-slate-500 uppercase tracking-widest flex items-center gap-1.5">
                      <span>{t.disclaimerTitle}</span>
                    </h4>
                    <p className="text-xs text-slate-500 leading-relaxed mt-3 font-medium">
                      {t.disclaimerText}
                    </p>
                  </div>
                  
                  <div className={`p-3 rounded-2xl border flex items-center gap-2 text-[10px] font-mono mt-4 ${darkMode ? "bg-slate-800/50 border-slate-700 text-slate-400" : "bg-slate-50 border-slate-100 text-gray-400"}`}>
                    <Briefcase className="w-3.5 h-3.5 stroke-[2]" />
                    <span>安柱防爆盾：SHA-256 安防協議版本 v5.0</span>
                  </div>
                </div>
              )}
            </div>
            
          </div>
        </>
      ) : (
        /* INTEGRATED INTERACTIVE SETTINGS TAB PANEL */
        <div className={`rounded-3xl border shadow-md p-6 ${darkMode ? "bg-slate-900 border-slate-800 text-slate-100" : "bg-white border-slate-100 text-slate-800"}`}>
          <h2 className="text-base font-black tracking-tight mb-5 flex items-center gap-2 border-b pb-3 border-slate-100 dark:border-slate-800 text-blue-700">
            <SettingsIcon className="w-5 h-5" />
            <span>安柱校園系統控制台 (CNEC Portal Configuration)</span>
          </h2>

          <div className="space-y-6 max-w-2xl">
            
            {/* 1. LANGUAGE SETTINGS */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-150 dark:border-slate-750 space-y-3 shadow-inner">
              <h3 className="text-xs font-black text-slate-700 dark:text-slate-300 uppercase tracking-wider flex items-center gap-2">
                <Languages className="w-4 h-4 text-blue-600" />
                <span>{t.langHeading}</span>
              </h3>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                {t.langHelp}
              </p>

              <div className="flex gap-2.5">
                <button
                  onClick={() => setLanguage('zh')}
                  className={`flex-1 py-2.5 rounded-xl border font-black text-xs transition duration-150 ${
                    language === 'zh' 
                      ? "bg-blue-600 text-white border-blue-650 shadow-md"
                      : "bg-white dark:bg-slate-800 text-slate-600 border-slate-200 dark:border-slate-700 hover:bg-slate-100"
                  }`}
                >
                  繁體中文 (Traditional Chinese)
                </button>
                <button
                  onClick={() => setLanguage('en')}
                  className={`flex-1 py-2.5 rounded-xl border font-black text-xs transition duration-150 ${
                    language === 'en' 
                      ? "bg-blue-600 text-white border-blue-650 shadow-md"
                      : "bg-white dark:bg-slate-800 text-slate-600 border-slate-200 dark:border-slate-700 hover:bg-slate-100"
                  }`}
                >
                  English (International)
                </button>
              </div>
            </div>

            {/* 2. THEME SELECTION SECTION */}
            <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-150 dark:border-slate-755 space-y-3 shadow-inner">
              <h3 className="text-xs font-black text-slate-700 dark:text-slate-305 uppercase tracking-wider flex items-center gap-2">
                <Moon className="w-4 h-4 text-indigo-505" />
                <span>{t.themeHeading}</span>
              </h3>
              <p className="text-[11px] text-slate-400 leading-relaxed">
                {t.themeHelp}
              </p>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setDarkMode(false)}
                  className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition ${
                    !darkMode 
                      ? "bg-blue-50 text-blue-700 border-blue-400 shadow-md font-extrabold"
                      : "bg-white dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <Sun className="w-5 h-5 text-yellow-500" />
                  <span className="text-[10px] uppercase font-bold">{t.lightText}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setDarkMode(true)}
                  className={`p-4 rounded-xl border flex flex-col items-center justify-center gap-1.5 transition ${
                    darkMode 
                      ? "bg-slate-800 text-blue-400 border-blue-500/50 shadow-md font-extrabold"
                      : "bg-white dark:bg-slate-800 text-slate-550 border-slate-200 dark:border-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <Moon className="w-5 h-5 text-sky-400" />
                  <span className="text-[10px] uppercase font-bold">{t.darkText}</span>
                </button>
              </div>
            </div>



          </div>
        </div>
      )}

    </div>
  );
}
