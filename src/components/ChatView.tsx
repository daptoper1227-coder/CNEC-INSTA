/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from "react";
import { 
  MessageSquare, 
  Send, 
  Paperclip, 
  Image as ImageIcon, 
  FileText, 
  Film, 
  User as UserIcon, 
  Download, 
  CheckCircle,
  Clock,
  Users,
  Search,
  Sparkles,
  Plus,
  X,
  Shield,
  FileCode,
  FolderOpen,
  UserCheck,
  CheckCircle2
} from "lucide-react";
import { ChatMessage, User } from "../types";
import { useApp } from "../context/AppContext";

// Standard preset mock files for quick selection and testing
const ATTACHMENT_PRESETS = [
  { name: "安柱中學_DSE英文模估指導備忘.docx", size: "1.4 MB", type: "document" as const, url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf" },
  { name: "安柱STEM_機械人消毒車研發報告.pdf", size: "4.8 MB", type: "document" as const, url: "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf" },
  { name: "陸運會5A班接力賽決賽現場Reel.mp4", size: "22.5 MB", type: "video" as const, url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4" },
  { name: "安柱正門晨彩航拍縮時.png", size: "2.1 MB", type: "image" as const, url: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&q=80" }
];

interface ChatGroup {
  id: string;
  name: string;
  memberIds: string[];
  createdBy: string;
  createdAt: string;
}

interface ChatViewProps {
  currentUser: User;
  allUsers: User[];
  chatMessages: ChatMessage[];
  onSendMessage: (
    recipientId: string, 
    text: string, 
    attachment?: { fileUrl: string; fileName: string; fileType: "image" | "video" | "document" | "text"; fileSize: string }
  ) => void;
  language?: 'zh' | 'en';
}

export default function ChatView({
  currentUser,
  allUsers,
  chatMessages,
  onSendMessage,
  language = 'zh'
}: ChatViewProps) {
  // Pull language-switching and theme-synchronous elements from Context
  const { t, darkMode } = useApp();

  const [activePartnerId, setActivePartnerId] = useState<string>("all_group");
  const [inputText, setInputText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  
  // Custom user-managed groups list, with local storage persistence
  const [groups, setGroups] = useState<ChatGroup[]>(() => {
    const saved = localStorage.getItem("cnec_groups");
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { console.error(e); }
    }
    // Return sample preseeded groups
    return [
      {
        id: "group_stem_cnec",
        name: "🤖 STEM 機械人組隊研發 (STEM Taskforce)",
        memberIds: ["user_alex", "user_chan", "user_chloe"],
        createdBy: "user_chan",
        createdAt: new Date().toISOString()
      },
      {
        id: "group_stu_council",
        name: "🎓 學生會周年活動工作組 (Student Council)",
        memberIds: ["user_alex", "user_chloe", "user_wong"],
        createdBy: "user_alex",
        createdAt: new Date().toISOString()
      }
    ];
  });

  // Sync groups changes back to localStorage
  useEffect(() => {
    localStorage.setItem("cnec_groups", JSON.stringify(groups));
  }, [groups]);

  // Group creation modal and selection forms states
  const [showCreateGroup, setShowCreateGroup] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);

  // Advanced universal document mock attachments states
  const [showAttachmentMenu, setShowAttachmentMenu] = useState(false);
  const [customFileName, setCustomFileName] = useState("");
  const [customFileType, setCustomFileType] = useState<"image" | "video" | "document" | "text">("document");
  const [customFileSize, setCustomFileSize] = useState("1.5 MB");
  const [customFileUrl, setCustomFileUrl] = useState("");

  // Attached payload waiting in queue to be sent with text message
  const [attachedPayload, setAttachedPayload] = useState<{
    fileUrl: string;
    fileName: string;
    fileType: "image" | "video" | "document" | "text";
    fileSize: string;
  } | null>(null);

  const bottomRef = useRef<HTMLDivElement | null>(null);

  // Auto-scroll on changes
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatMessages, activePartnerId]);

  // Create customized user group handler
  const handleCreateGroupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim()) return;

    // Must include creator implicitly
    const membersCombined = Array.from(new Set([currentUser.id, ...selectedMembers]));

    const spawned: ChatGroup = {
      id: "group_" + Date.now(),
      name: newGroupName.trim(),
      memberIds: membersCombined,
      createdBy: currentUser.id,
      createdAt: new Date().toISOString()
    };

    setGroups([spawned, ...groups]);
    setActivePartnerId(spawned.id);

    // Reset controls
    setNewGroupName("");
    setSelectedMembers([]);
    setShowCreateGroup(false);
  };

  const handleToggleMember = (userId: string) => {
    if (selectedMembers.includes(userId)) {
      setSelectedMembers(selectedMembers.filter(id => id !== userId));
    } else {
      setSelectedMembers([...selectedMembers, userId]);
    }
  };

  const handleSendText = () => {
    if (!inputText.trim() && !attachedPayload) return;

    const textPayload = inputText.trim() || (attachedPayload ? `📎 ${t("chat.filePreview", { name: attachedPayload.fileName, size: attachedPayload.fileSize })}` : "");

    // Trigger parent callback
    onSendMessage(
      activePartnerId, 
      textPayload, 
      attachedPayload || undefined
    );

    // Reset fields
    setInputText("");
    setAttachedPayload(null);
  };

  // Handle click on preset attachments
  const handleSelectPreset = (preset: typeof ATTACHMENT_PRESETS[0]) => {
    setAttachedPayload({
      fileName: preset.name,
      fileSize: preset.size,
      fileType: preset.type,
      fileUrl: preset.url
    });
    setShowAttachmentMenu(false);
  };

  // Handle custom upload simulation form
  const handleCustomUploadSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customFileName.trim()) return;

    let fallbackUrl = customFileUrl.trim();
    if (!fallbackUrl) {
      if (customFileType === "image") {
        fallbackUrl = "https://images.unsplash.com/photo-1517842645767-c639042777db?w=600&q=80";
      } else if (customFileType === "video") {
        fallbackUrl = "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4";
      } else {
        fallbackUrl = "https://www.w3.org/WAI/ER/tests/xhtml/testfiles/resources/pdf/dummy.pdf";
      }
    }

    setAttachedPayload({
      fileName: customFileName.trim(),
      fileSize: customFileSize,
      fileType: customFileType,
      fileUrl: fallbackUrl
    });

    // Reset controls
    setCustomFileName("");
    setCustomFileSize("1.5 MB");
    setCustomFileUrl("");
    setShowAttachmentMenu(false);
  };

  // Filter messages based on activePartnerId
  const activeChatMessages = chatMessages.filter(msg => {
    const isGroupMsg = msg.recipientId.startsWith("group_") || msg.recipientId === "all_group";
    
    if (activePartnerId === "all_group") {
      return msg.recipientId === "all_group";
    }
    
    const currGroup = groups.find(g => g.id === activePartnerId);
    if (currGroup) {
      return msg.recipientId === currGroup.id;
    }

    // Otherwise, one-to-one message filtering
    return (
      !isGroupMsg &&
      ((msg.senderId === currentUser.id && msg.recipientId === activePartnerId) ||
       (msg.senderId === activePartnerId && msg.recipientId === currentUser.id))
    );
  });

  const getPartnerDisplayName = () => {
    if (activePartnerId === "all_group") return t("chat.allGroup");
    const matchedGroup = groups.find(g => g.id === activePartnerId);
    if (matchedGroup) return matchedGroup.name;
    const user = allUsers.find(u => u.id === activePartnerId);
    return user ? user.name : "CNEC User";
  };

  const getPartnerInfoSummary = () => {
    if (activePartnerId === "all_group") return "安柱大堂公眾廣播頻道 Universal Station";
    const matchedGroup = groups.find(g => g.id === activePartnerId);
    if (matchedGroup) {
      // return joined display names of initial sample members
      const validNames = matchedGroup.memberIds
        .map(id => allUsers.find(u => u.id === id)?.name)
        .filter(Boolean);
      return t("chat.members", { count: validNames.length }) + `: ` + validNames.join(", ");
    }
    const user = allUsers.find(u => u.id === activePartnerId);
    return user ? `${user.role === "teacher" ? t("role.teacher") : t("role.student")} • ${user.class} • ${user.email}` : "";
  };

  // Filtered contacts list
  const filteredUsers = allUsers
    .filter(u => u.id !== currentUser.id)
    .filter(u => 
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.class.toLowerCase().includes(searchQuery.toLowerCase()) || 
      u.role.toLowerCase().includes(searchQuery.toLowerCase())
    );

  const filteredGroups = groups.filter(g => 
    g.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div id="chat-workspace" className="space-y-6">
      
      {/* 1. LIQUID GLASS HEADER DECORATION WITH GLOWING ACCENT */}
      <div className="relative rounded-3xl overflow-hidden p-[1px] bg-gradient-to-r from-blue-500/20 via-yellow-405/20 to-emerald-500/10 shadow-lg dark:shadow-slate-950/40">
        <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md px-6 py-5 rounded-[23px] flex flex-col md:flex-row items-center justify-between gap-4 border border-white/40 dark:border-slate-800/40">
          <div className="flex items-center gap-4.5">
            <div className="w-13 h-13 rounded-2xl bg-blue-600/10 dark:bg-blue-500/10 text-blue-700 dark:text-blue-400 flex items-center justify-center shadow-inner relative overflow-hidden shrink-0">
              <MessageSquare className="w-6.5 h-6.5 animate-pulse" />
              <div className="absolute top-0 right-0 w-2.5 h-2.5 bg-green-500 rounded-full border-2 border-white dark:border-slate-900" />
            </div>
            <div>
              <h2 className="font-display font-black text-xl text-slate-900 dark:text-slate-100 flex items-center gap-2 tracking-tight">
                <span>{t("chat.title")}</span>
                <span className="text-[9px] font-mono font-black py-0.5 px-2 rounded bg-amber-400 text-yellow-950 flex items-center gap-1 shadow-sm leading-none shrink-0">
                  <Sparkles className="w-3 h-3 fill-current" />
                  <span>LIQUID GLASS SEALS</span>
                </span>
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1.5 leading-relaxed font-semibold">
                {t("chat.subtitle")}
              </p>
            </div>
          </div>

          <button
            id="btn-trigger-create-group"
            onClick={() => setShowCreateGroup(true)}
            className="px-4.5 py-2.5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 font-extrabold text-white text-xs rounded-xl flex items-center gap-1.5 shadow-md hover:shadow-indigo-500/10 active:scale-[0.98] transition cursor-pointer self-stretch md:self-auto justify-center"
          >
            <Users className="w-4 h-4 text-yellow-300" />
            <span>{t("chat.createGroup")}</span>
          </button>
        </div>
      </div>

      {/* 2. CHAT CONSOLE COALESCED IN THE LINOLEUM GLASS PANEL */}
      <div className="bg-white/70 dark:bg-slate-900/60 backdrop-blur-md rounded-3xl border border-white/20 dark:border-slate-800/20 shadow-[0_8px_32px_0_rgba(31,38,135,0.08)] grid grid-cols-1 lg:grid-cols-4 overflow-hidden h-[63vh] font-sans">
        
        {/* LEFT COLUMN: ACTIVE SEARCH & CATEGORIZED LIST */}
        <div className="lg:col-span-1 border-r border-slate-150/80 dark:border-slate-800/40 flex flex-col bg-slate-50/40 dark:bg-slate-950/20">
          
          {/* Member Search input */}
          <div className="p-3 bg-white/40 dark:bg-slate-900/30 border-b border-slate-150/80 dark:border-slate-800/40">
            <div className="flex items-center gap-2 p-2 bg-slate-100/90 dark:bg-slate-800/90 rounded-xl border border-slate-201/50 dark:border-transparent">
              <Search className="w-4 h-4 text-slate-400 dark:text-slate-500" />
              <input 
                type="text" 
                placeholder={t("chat.contacts")}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-transparent border-none text-xs w-full focus:outline-none placeholder-slate-400 font-semibold text-slate-700 dark:text-slate-200"
              />
            </div>
          </div>

          {/* Directory streams */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            
            {/* Universal School Broadcaster channel */}
            <button
              onClick={() => setActivePartnerId("all_group")}
              className={`w-full p-3 rounded-2xl text-left flex items-center gap-3 transition-all ${
                activePartnerId === "all_group" 
                  ? "bg-blue-600/10 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300 border-l-4 border-blue-600 font-black shadow-xs" 
                  : "bg-white/40 dark:bg-slate-900/20 hover:bg-slate-100/70 dark:hover:bg-slate-800/40 text-slate-650 dark:text-slate-300 border-l-4 border-transparent font-bold"
              }`}
            >
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-bold flex items-center justify-center shadow-md">
                <Users className="w-5 h-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-xs truncate">{t("chat.allGroup")}</p>
                <span className="text-[8px] tracking-wide font-black bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 px-1.5 py-0.2 rounded font-mono block w-max uppercase leading-none mt-1">BROADCAST</span>
              </div>
            </button>

            {/* Custom secured Groups channel lists */}
            {filteredGroups.length > 0 && (
              <div className="pt-3">
                <div className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest px-3.5 py-1 flex items-center gap-1.5">
                  <Shield className="w-3 h-3 text-emerald-552" />
                  <span>安柱群組 (SECURED GROUPS)</span>
                </div>
                <div className="space-y-0.5 mt-1">
                  {filteredGroups.map(group => {
                    const active = activePartnerId === group.id;
                    const isCreator = group.createdBy === currentUser.id;
                    return (
                      <button
                        key={group.id}
                        id={`chat-group-button-${group.id}`}
                        onClick={() => setActivePartnerId(group.id)}
                        className={`w-full p-2.5 rounded-2xl text-left flex items-center gap-3 transition-all ${
                          active 
                            ? "bg-blue-600/10 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300 border-l-4 border-blue-600 font-extrabold shadow-xs" 
                            : "bg-white/40 dark:bg-slate-900/20 hover:bg-slate-500/10 text-slate-700 dark:text-slate-300 border-l-4 border-transparent font-semibold"
                        }`}
                      >
                        <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-emerald-500 to-blue-600 text-white flex items-center justify-center shadow-sm">
                          <Users className="w-4 h-4" />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs truncate text-slate-800 dark:text-slate-100 font-extrabold">{group.name}</p>
                          <p className="text-[8px] text-slate-400 leading-none mt-0.5 font-mono">
                            {isCreator ? "Created by Me" : `Faculty Guarded`} • {group.memberIds.length} peers
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Faculty Staff Directory */}
            <div className="pt-3">
              <div className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest px-3.5 py-1 flex items-center gap-1">
                <UserCheck className="w-3.5 h-3.5 text-yellow-501" />
                <span>教師聯絡人 (FACULTY STAFF)</span>
              </div>
              <div className="space-y-0.5 mt-1">
                {filteredUsers.filter(u => u.role === "teacher").map(teacher => {
                  const active = activePartnerId === teacher.id;
                  return (
                    <button
                      key={teacher.id}
                      id={`chat-contact-${teacher.id}`}
                      onClick={() => setActivePartnerId(teacher.id)}
                      className={`w-full p-2.5 rounded-2xl text-left flex items-center gap-3 transition-all ${
                        active 
                          ? "bg-blue-600/10 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300 border-l-4 border-blue-600 font-black shadow-xs" 
                          : "bg-white/40 dark:bg-slate-900/20 hover:bg-slate-500/10 text-slate-655 dark:text-slate-300 border-l-4 border-transparent font-medium"
                      }`}
                    >
                      <img src={teacher.avatar} alt={teacher.name} className="w-9 h-9 rounded-full object-cover border border-slate-150 shadow-sm" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs truncate font-bold text-slate-800 dark:text-slate-100 flex items-center gap-1">
                          <span>{teacher.name}</span>
                          <span className="text-[8px] font-sans font-black bg-yellow-405 text-yellow-950 scale-90 px-1 py-0.2 rounded uppercase leading-none">FACULTY</span>
                        </p>
                        <p className="text-[9px] text-slate-400 dark:text-slate-400 mt-1 font-mono truncate">{teacher.class} • Staff Portal</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Student list directory */}
            <div className="pt-3">
              <div className="text-[9px] font-black text-slate-400 dark:text-slate-500 uppercase tracking-widest px-3.5 py-1">
                安柱同學 (REGISTERED STUDENTS)
              </div>
              <div className="space-y-0.5 mt-1 animate-fade-in">
                {filteredUsers.filter(u => u.role === "student").map(student => {
                  const active = activePartnerId === student.id;
                  return (
                    <button
                      key={student.id}
                      id={`chat-contact-${student.id}`}
                      onClick={() => setActivePartnerId(student.id)}
                      className={`w-full p-2.5 rounded-2xl text-left flex items-center gap-3 transition-all ${
                        active 
                          ? "bg-blue-600/10 dark:bg-blue-500/20 text-blue-700 dark:text-blue-300 border-l-4 border-blue-600 font-black shadow-xs" 
                          : "bg-white/40 dark:bg-slate-900/20 hover:bg-slate-500/10 text-slate-655 dark:text-slate-300 border-l-4 border-transparent font-medium"
                      }`}
                    >
                      <img src={student.avatar} alt={student.name} className="w-9 h-9 rounded-full object-cover border border-slate-150 shadow-sm" />
                      <div className="min-w-0 flex-1">
                        <p className="text-xs truncate font-bold text-slate-800 dark:text-slate-100">{student.name}</p>
                        <p className="text-[9px] text-slate-400 mt-0.5 truncate font-mono">班別 {student.class} • ID: {student.studentId}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

          </div>
        </div>

        {/* RIGHT COLUMN: REFINED CHAT WINDOW STREAM */}
        <div className="lg:col-span-3 flex flex-col justify-between bg-white/90 dark:bg-slate-900/80 relative">
          
          {/* Active Partner header bar info */}
          <div className="p-4 border-b border-slate-150/80 dark:border-slate-800/40 flex items-center justify-between bg-white/20 dark:bg-transparent backdrop-blur-sm z-10 shrink-0">
            <div className="flex items-center gap-3.5 min-w-0">
              {activePartnerId === "all_group" ? (
                <>
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white flex items-center justify-center shadow-md shrink-0">
                    <Users className="w-5.5 h-5.5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-xs font-black text-slate-900 dark:text-slate-100 leading-none">{getPartnerDisplayName()}</h3>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 truncate font-semibold leading-none">{getPartnerInfoSummary()}</p>
                  </div>
                </>
              ) : activePartnerId.startsWith("group_") ? (
                <>
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-indigo-600 text-white flex items-center justify-center shadow-md shrink-0">
                    <Users className="w-5.5 h-5.5" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="text-xs font-black text-slate-900 dark:text-slate-100 leading-none">{getPartnerDisplayName()}</h3>
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 truncate font-semibold leading-none">{getPartnerInfoSummary()}</p>
                  </div>
                </>
              ) : (
                (() => {
                  const usr = allUsers.find(u => u.id === activePartnerId);
                  return usr ? (
                    <>
                      <img src={usr.avatar} className="w-10 h-10 rounded-full object-cover border-2 border-slate-150/80 dark:border-slate-800/80 shadow-sm shrink-0" alt={usr.name} />
                      <div className="min-w-0">
                        <h3 className="text-xs font-black text-slate-900 dark:text-slate-100 leading-none">{usr.name}</h3>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1.5 truncate font-semibold leading-none">{getPartnerInfoSummary()}</p>
                      </div>
                    </>
                  ) : null;
                })()
              )}
            </div>

            <div className="hidden sm:flex items-center gap-1.5 shrink-0 select-none bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 font-mono text-[9px] px-2.5 py-1 rounded-xl border border-blue-200/50 dark:border-transparent">
              <Shield className="w-3 h-3" />
              <span>AES-256</span>
            </div>
          </div>

          {/* Core Chat Bubbles stream */}
          <div className="flex-1 overflow-y-auto p-4.5 space-y-4 bg-slate-50/50 dark:bg-slate-950/40">
            {activeChatMessages.map(msg => {
              const isMine = msg.senderId === currentUser.id;
              
              return (
                <div 
                  key={msg.id}
                  id={`chat-bubble-${msg.id}`}
                  className={`flex gap-3 ${isMine ? "flex-row-reverse animate-fade-in" : "flex-row animate-fade-in"}`}
                >
                  {/* Avatar rendering on incoming msg */}
                  {!isMine && (
                    <div className="w-8.5 h-8.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-404 flex items-center justify-center text-xs overflow-hidden border border-slate-150 dark:border-slate-700 shadow-sm shrink-0">
                      {allUsers.find(u => u.id === msg.senderId)?.avatar ? (
                        <img src={allUsers.find(u => u.id === msg.senderId)?.avatar} className="w-full h-full object-cover" alt="Avatar sender" />
                      ) : (
                        <UserIcon className="w-4 h-4 text-slate-400" />
                      )}
                    </div>
                  )}

                  <div className="max-w-[75%] space-y-1">
                    {!isMine && (
                      <span className="text-[9px] text-slate-450 dark:text-slate-450 font-black block ml-1 leading-none">{msg.senderName}</span>
                    )}

                    <div className={`p-3 rounded-2xl border transition-all ${
                      isMine 
                        ? "bg-gradient-to-tr from-blue-600 to-indigo-600 hover:opacity-[0.98] text-white border-blue-500 rounded-tr-none shadow-md" 
                        : "bg-white dark:bg-slate-900 text-slate-850 dark:text-slate-100 border-slate-200 dark:border-slate-805 rounded-tl-none shadow-xs"
                    }`}>
                      <p className="text-xs leading-relaxed font-semibold whitespace-pre-wrap">{msg.text}</p>

                      {/* Attachment format renderer inside bubble */}
                      {msg.fileUrl && (
                        <div className={`mt-3 pt-2.5 border-t ${isMine ? "border-white/10" : "border-slate-100 dark:border-slate-800"}`}>
                          {msg.fileType === "image" ? (
                            <div className="rounded-xl overflow-hidden shadow-md bg-black">
                              <img referrerPolicy="no-referrer" src={msg.fileUrl} alt="Attached asset" className="w-full max-h-40 object-cover" />
                              <div className="p-2 bg-slate-950 border-t border-slate-800 flex justify-between items-center text-white">
                                <span className="text-[9px] font-mono truncate max-w-[150px]">{msg.fileName}</span>
                                <a href={msg.fileUrl} target="_blank" rel="noopener noreferrer" className="p-1 hover:bg-slate-800 text-sky-400 rounded transition cursor-pointer">
                                  <Download className="w-3.5 h-3.5" />
                                </a>
                              </div>
                            </div>
                          ) : msg.fileType === "video" ? (
                            <div className="rounded-xl overflow-hidden shadow-md bg-black border border-slate-800">
                              <video src={msg.fileUrl} controls className="w-full max-h-44" />
                              <div className="p-2 bg-slate-950 border-t border-slate-800 flex justify-between items-center text-white">
                                <span className="text-[9px] font-mono truncate max-w-[150px]">{msg.fileName}</span>
                                <span className="text-[8px] opacity-60 font-mono">{msg.fileSize || "10 MB"}</span>
                              </div>
                            </div>
                          ) : (
                            // Document / General attachment card UI
                            <div className={`p-3 rounded-xl flex items-center gap-3 border ${
                              isMine 
                                ? "bg-white/10 hover:bg-white/15 text-white border-white/10" 
                                : "bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-750 text-slate-800 dark:text-slate-150 border-slate-200 dark:border-slate-700"
                            } transition`}>
                              {msg.fileType === "text" ? (
                                <FileCode className="w-6.5 h-6.5 text-orange-400 shrink-0" />
                              ) : (
                                <FileText className="w-6.5 h-6.5 text-blue-500 shrink-0" />
                              )}
                              
                              <div className="min-w-0 flex-1">
                                <p className={`text-[11px] font-black truncate leading-tight ${isMine ? "text-white" : "text-slate-700 dark:text-slate-100"}`}>{msg.fileName}</p>
                                <p className={`text-[8px] mt-0.5 font-mono ${isMine ? "text-white/70" : "text-slate-400"}`}>{msg.fileSize || "400 KB"}</p>
                              </div>

                              <a 
                                href={msg.fileUrl} 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                className={`p-1.5 rounded-lg border flex items-center justify-center shrink-0 ${
                                  isMine 
                                    ? "bg-white/10 hover:bg-white/20 text-white border-white/20" 
                                    : "bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 hover:bg-slate-50 border-slate-200 dark:border-slate-700"
                                } shadow-sm transition`}
                              >
                                <Download className="w-3.5 h-3.5" />
                              </a>
                            </div>
                          )}
                        </div>
                      )}

                    </div>

                    {/* Timestamp & feedback visual signoffs */}
                    <div 
                      className="flex items-center gap-1.5 text-[8px] text-slate-400 px-1 mt-0.5 font-mono font-medium" 
                      style={{ justifyContent: isMine ? 'flex-end' : 'flex-start' }}
                    >
                      <Clock className="w-2.5 h-2.5" />
                      <span>{new Date(msg.createdAt).toLocaleTimeString("zh-HK", { hour: "2-digit", minute: "2-digit" })}</span>
                      {isMine && <CheckCircle className="w-2.5 h-2.5 text-emerald-500" />}
                    </div>
                  </div>
                </div>
              );
            })}

            {activeChatMessages.length === 0 && (
              <div className="h-full flex flex-col items-center justify-center py-20 text-slate-400 italic space-y-2">
                <Users className="w-10 h-10 text-slate-300 stroke-[1.5]" />
                <p className="text-xs font-mono">{t("chat.voiceBtn") !== "录音" ? "Secure academic workspace initialized. Type thoughts below." : "安柱加密通訊頻道連接完成！請發送即時交談細節。"}</p>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* ACTIVE QUEUED ATTACHMENT INDICATOR PILLETTE */}
          {attachedPayload && (
            <div className="m-3 p-2.5 bg-blue-50 dark:bg-blue-950/40 border border-blue-200/50 dark:border-blue-900/40 rounded-xl flex items-center justify-between animate-fade-in">
              <div className="flex items-center gap-2.5 min-w-0">
                {attachedPayload.fileType === "image" ? (
                  <ImageIcon className="w-5 h-5 text-emerald-500" />
                ) : attachedPayload.fileType === "video" ? (
                  <Film className="w-5 h-5 text-amber-500" />
                ) : (
                  <FileText className="w-5 h-5 text-blue-500" />
                )}
                <div className="min-w-0 text-left">
                  <p className="text-[11px] font-bold text-slate-800 dark:text-slate-200 truncate leading-none">{attachedPayload.fileName}</p>
                  <p className="text-[8px] text-slate-400 font-mono mt-0.5 uppercase tracking-wider">{attachedPayload.fileType} • {attachedPayload.fileSize}</p>
                </div>
              </div>
              
              <button 
                onClick={() => setAttachedPayload(null)}
                className="p-1 hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-400 hover:text-slate-650 rounded-full cursor-pointer transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* INTEGRATED FLOATING ATTACHMENT MODAL PANEL */}
          {showAttachmentMenu && (
            <div className="absolute bottom-16 left-4 right-4 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md border border-slate-150 dark:border-slate-800 rounded-[22px] p-4.5 shadow-2xl z-20 animate-fade-in font-sans space-y-4">
              <div className="flex justify-between items-center pb-2 border-b dark:border-slate-800">
                <span className="text-xs font-black text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                  <Paperclip className="w-4 h-4 text-blue-600 animate-spin" />
                  <span>{t("chat.attachTitle")}</span>
                </span>
                
                <button 
                  onClick={() => setShowAttachmentMenu(false)}
                  className="p-1 bg-slate-50 dark:bg-slate-800 text-slate-400 hover:text-slate-650 rounded-full"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <p className="text-[10px] text-slate-400 leading-normal font-semibold">
                {t("chat.attachDesc")}
              </p>

              {/* Grid selectors of quick simulation documents presets */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                {ATTACHMENT_PRESETS.map((preset) => {
                  const isDoc = preset.type === "document";
                  const isVid = preset.type === "video";
                  return (
                    <button
                      key={preset.name}
                      onClick={() => handleSelectPreset(preset)}
                      className="p-2.5 bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 border dark:border-slate-700/60 transition rounded-xl text-left flex flex-col justify-between h-20 group text-slate-800 dark:text-slate-200 font-bold"
                    >
                      {isDoc ? (
                        <FileText className="w-5 h-5 text-blue-600 dark:text-blue-400 group-hover:scale-105 transition" />
                      ) : isVid ? (
                        <Film className="w-5 h-5 text-amber-500 group-hover:scale-105 transition" />
                      ) : (
                        <ImageIcon className="w-5 h-5 text-emerald-500 group-hover:scale-105 transition" />
                      )}
                      
                      <div className="min-w-0 pointer-events-none">
                        <p className="text-[10px] font-black truncate leading-none mt-1 text-slate-850 dark:text-slate-100">{preset.name}</p>
                        <p className="text-[8px] text-slate-400 mt-0.5">{preset.size}</p>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Interactive manual attachment form simulation */}
              <form onSubmit={handleCustomUploadSubmit} className="border-t dark:border-slate-800 pt-3 space-y-3">
                <p className="text-[8px] text-slate-400 font-black uppercase tracking-wider">{t("chat.mockUpload")}</p>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                  <div>
                    <label className="block text-[8px] uppercase tracking-wider text-slate-450 mb-1 leading-none font-bold">文件及報告名稱</label>
                    <input 
                      type="text" 
                      required
                      placeholder="例如: 智能車代碼.py / 實驗報告.pdf"
                      value={customFileName}
                      onChange={(e) => setCustomFileName(e.target.value)}
                      className="bg-slate-50 dark:bg-slate-800 text-[10px] p-2 rounded-xl text-slate-800 dark:text-slate-100 outline-none w-full border dark:border-slate-700 focus:border-blue-500 font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-[8px] uppercase tracking-wider text-slate-450 mb-1 leading-none font-bold">媒體檔案類型</label>
                    <select
                      value={customFileType}
                      onChange={(e: any) => setCustomFileType(e.target.value)}
                      className="bg-slate-50 dark:bg-slate-800 text-[10px] p-2 rounded-xl text-slate-800 dark:text-slate-100 outline-none w-full border dark:border-slate-700 focus:border-blue-500 font-semibold cursor-pointer"
                    >
                      <option value="document">{t("chat.fileTypeDoc")}</option>
                      <option value="image">{t("chat.fileTypeImage")}</option>
                      <option value="video">{t("chat.fileTypeVideo")}</option>
                      <option value="text">{t("chat.fileTypeText")}</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[8px] uppercase tracking-wider text-slate-450 mb-1 leading-none font-bold">估算檔案體積</label>
                    <input 
                      type="text" 
                      required
                      value={customFileSize}
                      onChange={(e) => setCustomFileSize(e.target.value)}
                      className="bg-slate-50 dark:bg-slate-800 text-[10px] p-2 rounded-xl text-slate-800 dark:text-slate-100 outline-none w-full border dark:border-slate-700 focus:border-blue-500 font-semibold"
                    />
                  </div>
                </div>

                <div className="flex gap-2 justify-end">
                  <button
                    type="submit"
                    className="py-2 px-5 bg-blue-600 hover:bg-blue-700 text-white text-[10px] font-black font-sans rounded-xl shadow-md cursor-pointer transition shrink-0"
                  >
                    {t("chat.importAttachBtn")}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Chat text box composer input bar */}
          <div className="p-3 border-t border-slate-150/80 dark:border-slate-800/40 bg-white/40 dark:bg-slate-900/30 flex items-center gap-2 relative shrink-0">
            <button
              id="btn-chat-attach"
              onClick={() => setShowAttachmentMenu(!showAttachmentMenu)}
              className="p-2.5 rounded-xl border border-slate-205 dark:border-slate-705 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-450 dark:text-slate-400 hover:text-blue-650 transition cursor-pointer"
            >
              <Paperclip className="w-4 h-4" />
            </button>

            <input
              type="text"
              placeholder={t("chat.inputPlaceholder")}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleSendText();
                }
              }}
              className="flex-1 bg-slate-100/80 dark:bg-slate-800/80 text-xs px-4 py-2.5 rounded-xl border border-transparent focus:border-blue-500/30 dark:focus:border-blue-500/30 dark:focus:bg-slate-800 dark:focus:text-white focus:bg-white focus:outline-none placeholder-slate-400 font-semibold text-slate-800 dark:text-slate-100"
            />

            <button
              id="btn-chat-send"
              onClick={handleSendText}
              disabled={!inputText.trim() && !attachedPayload}
              className="px-4.5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-45 text-white rounded-xl text-xs font-black font-sans flex items-center gap-1 shadow-md hover:shadow-blue-500/10 transition active:scale-[0.98] cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{t("common.send")}</span>
            </button>
          </div>

        </div>

      </div>

      {/* CREATE SECURED GROUP DIALOG MODAL PANEL */}
      {showCreateGroup && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-101 dark:border-slate-800 relative animate-fade-in font-sans">
            <button 
              onClick={() => setShowCreateGroup(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-650 bg-slate-50 dark:bg-slate-800 p-1.5 rounded-full"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3 mb-4 pb-3 border-b dark:border-slate-800">
              <Users className="w-6.5 h-6.5 text-blue-600" />
              <div>
                <h3 className="font-display font-black text-sm text-slate-900 dark:text-slate-150 leading-none">
                  {t("chat.groupFormTitle")}
                </h3>
                <p className="text-[10px] text-slate-400 mt-1 uppercase leading-none font-bold">Spawn dynamic learning channel</p>
              </div>
            </div>

            <form onSubmit={handleCreateGroupSubmit} className="space-y-4 text-xs font-bold text-slate-700 dark:text-slate-300">
              <div className="space-y-1">
                <label className="block text-[10px] text-slate-400 uppercase tracking-widest leading-none font-bold">
                  {t("chat.groupNameLabel")}
                </label>
                <input
                  type="text"
                  required
                  placeholder={t("chat.groupNamePlaceholder")}
                  value={newGroupName}
                  onChange={(e) => setNewGroupName(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 border dark:border-slate-700 rounded-xl px-3.5 py-2.5 text-xs outline-none focus:ring-1 focus:ring-blue-600 font-extrabold"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-[10px] text-slate-400 uppercase tracking-widest leading-none font-extrabold">
                  {t("chat.selectMembers")}
                </label>

                {/* Multiselection list */}
                <div className="border dark:border-slate-800/80 rounded-xl p-2.5 bg-slate-50/50 dark:bg-slate-950/20 max-h-48 overflow-y-auto space-y-1.5">
                  {allUsers.filter(u => u.id !== currentUser.id).map((user) => {
                    const isSelected = selectedMembers.includes(user.id);
                    return (
                      <label 
                        key={user.id} 
                        className={`p-2 rounded-lg flex items-center justify-between cursor-pointer border transition-colors ${
                          isSelected 
                            ? "bg-blue-105 border-blue-200 dark:bg-blue-950/40 dark:border-blue-900/30" 
                            : "bg-white dark:bg-slate-900 border-transparent hover:bg-slate-100/50 dark:hover:bg-slate-800/50"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 min-w-0 pointer-events-none">
                          <img src={user.avatar} className="w-7.5 h-7.5 rounded-full object-cover border" alt={user.name} />
                          <div className="min-w-0">
                            <p className="text-[11px] font-black text-slate-850 dark:text-slate-100 truncate">{user.name}</p>
                            <p className="text-[8px] text-slate-400 font-mono mt-0.5">{user.class} • {user.role === 'teacher' ? 'Staff' : 'Student'}</p>
                          </div>
                        </div>

                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleMember(user.id)}
                          className="w-3.5 h-3.5 text-blue-600 rounded bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700 focus:ring-blue-500 cursor-pointer"
                        />
                      </label>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                disabled={!newGroupName.trim() || selectedMembers.length === 0}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold text-xs rounded-xl cursor-pointer disabled:opacity-45 shadow-md flex items-center justify-center gap-1.5 transition active:scale-[0.98]"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-yellow-300" />
                <span>{t("chat.createBtn")}</span>
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
