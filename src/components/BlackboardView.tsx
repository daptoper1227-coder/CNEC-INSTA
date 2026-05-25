/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  MessageSquare, 
  Sparkles, 
  Send, 
  CheckCircle, 
  AlertOctagon, 
  ShieldAlert, 
  HelpCircle, 
  X, 
  Search,
  Eye,
  Settings,
  Lock,
  Users,
  EyeOff,
  UserCheck,
  Heart,
  Repeat
} from "lucide-react";
import { AnonymousMessage, User } from "../types";

interface BlackboardViewProps {
  messages: AnonymousMessage[];
  currentUser: User;
  onPostAnonymous: (text: string, privacy: 'teachers' | 'students' | 'public') => Promise<{
    success: boolean;
    message: AnonymousMessage;
    evaluation?: { isSafe: boolean; reason: string; filteredText: string };
  }>;
}

export default function BlackboardView({
  messages,
  currentUser,
  onPostAnonymous
}: BlackboardViewProps) {
  const [inputText, setInputText] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [viewFilter, setViewFilter] = useState<"approved" | "all">("approved");
  
  // Selection field for privacy/audience scope
  const [privacy, setPrivacy] = useState<'teachers' | 'students' | 'public'>("public");

  // Local state overrides for real-time responsiveness
  const [localMessages, setLocalMessages] = useState<AnonymousMessage[]>([]);
  const [expandedComments, setExpandedComments] = useState<{ [id: string]: boolean }>({});
  const [commentInputs, setCommentInputs] = useState<{ [id: string]: string }>({});
  const [commentSubmitting, setCommentSubmitting] = useState<{ [id: string]: boolean }>({});

  React.useEffect(() => {
    setLocalMessages(messages);
  }, [messages]);

  const handleLike = async (id: string) => {
    try {
      const response = await fetch(`/api/anonymous/${id}/like`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: currentUser.id })
      });
      if (response.ok) {
        const updatedMsg = await response.json();
        setLocalMessages(prev => prev.map(m => m.id === id ? updatedMsg : m));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleRepost = async (id: string) => {
    try {
      const response = await fetch(`/api/anonymous/${id}/repost`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: currentUser.id })
      });
      if (response.ok) {
        const updatedMsg = await response.json();
        setLocalMessages(prev => prev.map(m => m.id === id ? updatedMsg : m));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handlePostComment = async (id: string) => {
    const textVal = commentInputs[id] || "";
    if (!textVal.trim()) return;

    setCommentSubmitting(prev => ({ ...prev, [id]: true }));
    try {
      const response = await fetch(`/api/anonymous/${id}/comment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: currentUser.id,
          userName: "安柱成員",
          userAvatar: currentUser.avatar,
          text: textVal
        })
      });
      if (response.ok) {
        const data = await response.json();
        setLocalMessages(prev => prev.map(m => m.id === id ? data.message : m));
        setCommentInputs(prev => ({ ...prev, [id]: "" }));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setCommentSubmitting(prev => ({ ...prev, [id]: false }));
    }
  };

  const toggleComments = (id: string) => {
    setExpandedComments(prev => ({ ...prev, [id]: !prev[id] }));
  };

  // Moderation violation report states
  const [violationReport, setViolationReport] = useState<{
    original: string;
    filteredText: string;
    reason: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isSubmitting) return;

    const textToSubmit = inputText.trim();
    setIsSubmitting(true);

    try {
      const res = await onPostAnonymous(textToSubmit, privacy);
      setIsSubmitting(false);
      
      if (res.success) {
        // Clear input on success
        setInputText("");
      } else {
        // Show violation panel
        setViolationReport({
          original: textToSubmit,
          filteredText: res.evaluation?.filteredText || textToSubmit,
          reason: res.evaluation?.reason || "此留言含有不當用語，已被系統攔截。"
        });
      }
    } catch {
      setIsSubmitting(false);
    }
  };

  // Perform "隱私分流權限過濾" on client based on current role in real-time
  const visibleMessages = localMessages.filter((msg) => {
    // 1. Check Privacy Constraints
    // msg.privacy can be 'teachers', 'students', 'public'. If it's undefined, default to 'public'.
    const msgPrivacy = msg.privacy || "public";
    
    if (msgPrivacy === "teachers" && currentUser.role !== "teacher") {
      return false; // Student is forbidden from seeing Teacher's Private comments
    }
    if (msgPrivacy === "students" && currentUser.role !== "student") {
      return false; // Teacher is forbidden from seeing Student's Private comments
    }

    // 2. Filter search and safe logs
    const matchesSearch = msg.text.toLowerCase().includes(searchQuery.toLowerCase());
    if (viewFilter === "all") {
      return matchesSearch;
    }
    return msg.aiStatus === "approved" && matchesSearch;
  });

  return (
    <div id="anonymous-blackboard" className="space-y-6">
      
      {/* 1. BLACKBOARD BRIEF */}
      <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm flex flex-col md:flex-row gap-5 items-center justify-between">
        <div className="flex gap-4 items-center">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-700 flex items-center justify-center shadow-inner">
            <MessageSquare className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 className="font-display font-black text-lg text-slate-900 flex items-center gap-1.5 leading-none">
              <span>安柱智能黑板 (Anonymous Board)</span>
              <span className="text-[10px] bg-yellow-400 text-yellow-950 px-2 py-0.5 rounded font-mono font-black flex items-center gap-1 shadow-sm leading-none">
                <Sparkles className="w-3 h-3 fill-current" />
                <span>AI MODERATED</span>
              </span>
            </h2>
            <p className="text-xs text-slate-500 mt-2 max-w-xl leading-relaxed font-sans">
              安柱同學專屬的公眾交流爆料板。所有投稿將<strong>通過 Gemini 3.5 智能過濾器進行安全保護審理</strong>。為加強個人私隱防護，您可以隨時指定「公開範圍」分流！
            </p>
          </div>
        </div>

        {/* Directory switch tags */}
        <div className="flex bg-slate-100 p-1.5 rounded-xl border self-start md:self-auto shrink-0">
          <button
            onClick={() => setViewFilter("approved")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${
              viewFilter === "approved" ? "bg-white text-blue-700 shadow-sm font-bold" : "text-gray-500 hover:text-gray-800"
            }`}
          >
            已審批通過
          </button>
          
          <button
            id="btn-switch-moderator-logs"
            onClick={() => setViewFilter("all")}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 ${
              viewFilter === "all" ? "bg-slate-900 text-white shadow-sm font-bold" : "text-gray-500 hover:text-gray-800"
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5 text-yellow-405" />
            <span>AI 審核日誌 (All Logs)</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 font-sans">
        
        {/* 2. LEFT COMPOSER PANEL */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm space-y-4">
            <h3 className="font-display font-black text-xs text-slate-400 uppercase tracking-wider leading-none">
              撰寫及指定範圍
            </h3>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="relative">
                <textarea
                  required
                  rows={4}
                  disabled={isSubmitting}
                  placeholder={`請在此輸入匿名消息...（例如：大家今年要一起拚爆 DSE 呀！或者向辛苦的科任老師表達謝意 💗）`}
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  className="w-full bg-slate-100/90 border border-transparent rounded-xl p-3 text-xs focus:ring-1 focus:ring-blue-600 focus:bg-white focus:outline-none font-bold text-slate-700 leading-relaxed disabled:opacity-50"
                />
                
                {isSubmitting && (
                  <div className="absolute inset-0 bg-white/80 flex flex-col items-center justify-center rounded-xl p-4 text-center">
                    <div className="w-8 h-8 rounded-full border-2 border-blue-600 border-t-transparent animate-spin mb-2" />
                    <p className="text-[10px] text-blue-900 font-bold tracking-tight animate-pulse flex items-center gap-1 justify-center">
                      <Sparkles className="w-3.5 h-3.5 text-yellow-500" />
                      <span>Gemini AI 加盾核對安全審計中...</span>
                    </p>
                  </div>
                )}
              </div>

              {/* PRIVACY CHANNEL SWITCH SELECTION */}
              <div className="p-3 bg-slate-50 border rounded-2xl space-y-1.5">
                <label className="block text-[10px] font-black text-slate-450 uppercase tracking-widest leading-none">
                  🕵️‍♂️ 安全公開層級 (Privacy分流選擇):
                </label>
                <p className="text-[9px] text-slate-400">指定誰可以閱讀這條匿名爆料留言：</p>
                
                <div className="space-y-1 pt-1">
                  {[
                    { id: "public" as const, name: "📣 全校公開 (Universal Public)", desc: "全校師生皆可查閱此留言內容" },
                    { id: "teachers" as const, name: "🔒 僅限老師查看", desc: "僅對教職員開放，學生身份會自動過濾屏蔽" },
                    { id: "students" as const, name: "🎓 僅限同學查看", desc: "僅對安柱同學開放，教師身份會自動過濾屏蔽" }
                  ].map((option) => (
                    <button
                      key={option.id}
                      type="button"
                      onClick={() => setPrivacy(option.id)}
                      className={`w-full p-2 rounded-lg text-left transition border text-[11px] font-bold ${
                        privacy === option.id 
                          ? "bg-blue-105 border-blue-200 text-blue-700" 
                          : "bg-white border-transparent text-slate-650 hover:bg-slate-100/70"
                      }`}
                    >
                      <span className="block leading-tight">{option.name}</span>
                      <span className="block text-[8px] text-slate-400 font-medium leading-none mt-0.5">{option.desc}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Quick Prompt Testing Playground */}
              <div className="bg-slate-55 p-3 rounded-2xl border text-[10px] space-y-1.5">
                <p className="font-bold text-slate-450 leading-none">💡 投稿情景預設沙盒 (AI 輔助測試):</p>
                <div className="flex flex-col gap-1">
                  <button
                    type="button"
                    onClick={() => {
                      setInputText("大家放學可以去新開的奶茶店喔、我請考第一名的同學喝一杯！🥛");
                      setPrivacy("public");
                    }}
                    className="bg-white hover:bg-slate-100 px-2.5 py-1 rounded text-gray-600 border text-[9px] font-semibold text-left"
                  >
                    🌱 1. 測試常規正能量投稿 (全校公開)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setInputText("跟各位老師說一聲，我們這週的科創社報告會晚一點點上交，對不起陳Sir。");
                      setPrivacy("teachers");
                    }}
                    className="bg-white hover:bg-slate-100 px-2.5 py-1 rounded text-gray-600 border text-[9px] font-semibold text-left"
                  >
                    🍎 2. 測試匯報給老師的意見 (僅限老師)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setInputText("5A班個陳XX真係極度傻嗨，成績咁垃圾日日扮大佬打拳...");
                      setPrivacy("students");
                    }}
                    className="bg-red-50 hover:bg-red-100 px-2.5 py-1 rounded text-red-700 border border-red-200 text-[9px] font-semibold text-left"
                  >
                    ⚠️ 3. 測試拒絕欺凌言論攔截 (僅限同學)
                  </button>
                </div>
              </div>

              <button
                type="submit"
                id="btn-submit-anon"
                disabled={!inputText.trim() || isSubmitting}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-black rounded-xl text-xs flex items-center justify-center gap-2 shadow cursor-pointer transition active:scale-[0.98]"
              >
                <Lock className="w-3.5 h-3.5 text-yellow-300" />
                <span>送交安全審批即時發布</span>
              </button>
            </form>
          </div>
        </div>

        {/* 3. RIGHT STREAM LIST */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-3xl p-5 border border-gray-100 shadow-sm flex flex-col h-[65vh]">
            
            {/* Search header with role visual indicator info */}
            <div className="pb-3 border-b flex flex-col md:flex-row md:items-center justify-between gap-2.5 mb-3 bg-slate-50/50 p-2.5 rounded-xl">
              <div className="flex items-center gap-2 flex-1">
                <Search className="w-4 h-4 text-slate-400 shrink-0" />
                <input 
                  type="text" 
                  placeholder="搜索黑板安全留言檔案..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="bg-transparent border-none text-xs w-full focus:outline-none placeholder-gray-400 font-bold text-slate-700"
                />
              </div>

              <div className="text-[10px] text-blue-700 bg-blue-100 font-black px-2 py-0.5 rounded-lg flex items-center gap-1 uppercase tracking-wider shrink-0 select-none">
                <UserCheck className="w-3.5 h-3.5" />
                <span>
                  權限過濾中: 階級 {currentUser.role === 'teacher' ? 'Faculty (看見師生/老師貼)' : 'Students (看見師生/同學貼)'}
                </span>
              </div>
            </div>

            {/* List of anonymous cards */}
            <div className="flex-1 overflow-y-auto space-y-4 pr-1">
              {visibleMessages.map((msg) => {
                const isApproved = msg.aiStatus === "approved";
                
                // Privacy indicators label mappings
                const mPrivacy = msg.privacy || "public";
                
                return (
                  <div 
                    key={msg.id} 
                    id={`anon-card-${msg.id}`}
                    className={`rounded-2xl p-4 border transition ${
                      isApproved 
                        ? "bg-white border-gray-150 hover:bg-slate-50" 
                        : "bg-red-50/30 border-red-100"
                    } shadow-xs relative`}
                  >
                    <div className="flex justify-between items-start mb-2 gap-3 flex-wrap">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <div className="w-6 h-6 rounded-full bg-slate-100 text-xs font-bold font-mono text-slate-500 flex items-center justify-center leading-none">
                          ＃
                        </div>
                        <span className="text-[10px] text-gray-400 font-mono font-black tracking-wider bg-slate-50 border px-1.5 py-0.5 rounded">
                          ID: {msg.id.substring(msg.id.length - 8)}
                        </span>

                        {/* PRIVACY SCOPE DISPLAY BADGES */}
                        {mPrivacy === "teachers" ? (
                          <span className="bg-red-105 text-red-700 text-[8px] font-black px-2 py-0.5 rounded-md flex items-center gap-1 border border-red-200">
                            <Lock className="w-2.5 h-2.5" />
                            <span>僅限老師查看 (Secret Faculty Note)</span>
                          </span>
                        ) : mPrivacy === "students" ? (
                          <span className="bg-sky-101 text-sky-700 text-[8px] font-black px-2 py-0.5 rounded-md flex items-center gap-1 border border-sky-200">
                            <Users className="w-2.5 h-2.5" />
                            <span>僅限同學查看 (Peer Circle Only)</span>
                          </span>
                        ) : (
                          <span className="bg-slate-100 text-slate-505 text-[8px] font-black px-2 py-0.5 rounded-md flex items-center gap-1 border">
                            <Eye className="w-2.5 h-2.5" />
                            <span>全校公開頻道 (Broadcast)</span>
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 ml-auto">
                        {isApproved ? (
                          <span className="bg-emerald-50 text-emerald-700 font-black text-[9px] px-2 py-0.5 rounded-md flex items-center gap-1 border border-emerald-150 shadow-xs leading-none">
                            <CheckCircle className="w-3 h-3 fill-emerald-50 text-emerald-700" />
                            <span>通過 AI 審核</span>
                          </span>
                        ) : (
                          <span className="bg-red-50 text-red-700 font-black text-[9px] px-2 py-0.5 rounded-md flex items-center gap-1 border border-red-200 shadow-xs leading-none">
                            <AlertOctagon className="w-3 h-3 text-red-650" />
                            <span>不合規拦截封鎖</span>
                          </span>
                        )}
                        <span className="text-[9px] text-gray-400 font-mono">
                          {new Date(msg.createdAt).toLocaleTimeString("zh-HK", { hour: "2-digit", minute: "2-digit" })}
                        </span>
                      </div>
                    </div>

                    <p className={`text-xs leading-relaxed font-semibold whitespace-pre-wrap ${
                      isApproved ? "text-slate-800" : "text-gray-400 line-through italic"
                    }`}>
                      {msg.text}
                    </p>

                    {/* AI Feedback diagnostics details */}
                    {msg.aiFeedback && (
                      <div className={`mt-2.5 p-2 rounded-xl text-[10px] font-mono flex gap-1.5 ${
                        isApproved ? "bg-green-50/50 text-emerald-800 border border-green-200/40" : "bg-red-50 text-red-700 border border-red-200/30"
                      }`}>
                        <Sparkles className="w-3.5 h-3.5 shrink-0 text-yellow-500 fill-current" />
                        <span className="font-semibold leading-relaxed">
                          <strong>安柱 AI 審查建議:</strong> {msg.aiFeedback}
                        </span>
                      </div>
                    )}

                    {/* Interaction Buttons Bar */}
                    {isApproved && (
                      <div className="mt-3 pt-3 border-t border-slate-100 flex items-center gap-6 text-slate-500">
                        {/* Like Button */}
                        <button
                          onClick={() => handleLike(msg.id)}
                          className={`flex items-center gap-1.5 transition text-xs font-bold hover:text-red-500 cursor-pointer ${
                            msg.likes?.includes(currentUser.id) ? "text-red-500 font-extrabold" : ""
                          }`}
                        >
                          <Heart className={`w-4 h-4 ${msg.likes?.includes(currentUser.id) ? "fill-current text-red-500" : ""}`} />
                          <span>{msg.likes?.length || 0}</span>
                        </button>

                        {/* Repost Button */}
                        <button
                          onClick={() => handleRepost(msg.id)}
                          className={`flex items-center gap-1.5 transition text-xs font-bold hover:text-green-600 cursor-pointer ${
                            msg.reposts?.includes(currentUser.id) ? "text-green-700 font-extrabold" : ""
                          }`}
                        >
                          <Repeat className="w-4 h-4" />
                          <span>{msg.reposts?.length || 0}</span>
                        </button>

                        {/* Comments Toggle Button */}
                        <button
                          onClick={() => toggleComments(msg.id)}
                          className={`flex items-center gap-1.5 transition text-xs font-bold hover:text-blue-600 cursor-pointer ${
                            expandedComments[msg.id] ? "text-blue-600 font-extrabold" : ""
                          }`}
                        >
                          <MessageSquare className="w-4 h-4" />
                          <span>{msg.comments?.length || 0} 條評論</span>
                        </button>
                      </div>
                    )}

                    {/* Expandable Comments Drawer Panel */}
                    {isApproved && expandedComments[msg.id] && (
                      <div className="mt-3 pt-3 border-t border-slate-100 space-y-3 bg-slate-50 dark:bg-slate-900 border-none p-3 rounded-xl animate-fade-in">
                        {/* List of comments */}
                        <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                          {msg.comments && msg.comments.length > 0 ? (
                            msg.comments.map((c: any) => (
                              <div key={c.id} className="text-[11px] leading-relaxed border-b border-dashed dark:border-slate-805 pb-1.5 last:border-b-0 space-y-0.5">
                                <div className="flex justify-between items-center">
                                  <span className="font-extrabold text-blue-700 dark:text-blue-400">🕵️‍♂️ 匿名安柱成員</span>
                                  <span className="text-[9px] text-slate-400 font-mono">
                                    {new Date(c.createdAt).toLocaleTimeString("zh-HK", { hour: "2-digit", minute: "2-digit" })}
                                  </span>
                                </div>
                                <p className="text-slate-800 dark:text-slate-205 font-semibold text-xs">{c.text}</p>
                                {c.aiStatus === "rejected" && (
                                  <p className="text-[9px] text-red-500 italic font-medium">⚠️ 粗俗/違規詞彙已被系統安全過濾遮蔽</p>
                                )}
                              </div>
                            ))
                          ) : (
                            <p className="text-[10px] text-gray-400 dark:text-slate-500 italic">暫無匿名評論，快來當第一個留下評論的人！</p>
                          )}
                        </div>

                        {/* Comment form with safety audit */}
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            handlePostComment(msg.id);
                          }}
                          className="flex gap-2"
                        >
                          <input
                            type="text"
                            required
                            disabled={commentSubmitting[msg.id]}
                            placeholder="留下你的匿名安全評論..."
                            value={commentInputs[msg.id] || ""}
                            onChange={(e) => setCommentInputs({ ...commentInputs, [msg.id]: e.target.value })}
                            className="flex-1 bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white rounded-xl px-3 py-1.5 text-xs outline-none font-bold"
                          />
                          <button
                            type="submit"
                            disabled={commentSubmitting[msg.id] || !(commentInputs[msg.id] || "").trim()}
                            className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-xl px-3 py-1.5 text-[11px] font-black shrink-0 flex items-center gap-1 shadow transition cursor-pointer"
                          >
                            <Send className="w-3.5 h-3.5" />
                            <span>發布</span>
                          </button>
                        </form>
                      </div>
                    )}
                  </div>
                );
              })}

              {visibleMessages.length === 0 && (
                <div className="py-20 text-center text-gray-400 text-xs font-mono italic flex flex-col items-center justify-center space-y-2">
                  <EyeOff className="w-8 h-8 text-slate-300" />
                  <p>沒有符合當前身份權限、或搜尋匹配的安全留言記錄。</p>
                </div>
              )}
            </div>

          </div>
        </div>
        
      </div>

      {/* 4. VIOLATION EXPOSURE DIALOG MODAL */}
      {violationReport && (
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border-2 border-red-500 relative animate-fade-in font-sans">
            <button 
              onClick={() => setViolationReport(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-650 bg-red-50 hover:bg-slate-100 p-1.5 rounded-full"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3.5 text-red-600 mb-4 pb-2 border-b">
              <ShieldAlert className="w-8 h-8 shrink-0 text-red-600 animate-bounce" />
              <div>
                <h3 className="font-display font-black text-[15px] uppercase tracking-wide leading-none">
                  🚨 安柱校園內容安全違規警報
                </h3>
                <p className="text-[10px] text-gray-400 mt-1 uppercase">Safety Compliance Violations Detected</p>
              </div>
            </div>

            <div className="space-y-4 text-xs leading-relaxed text-slate-650">
              <div className="p-3 bg-red-50 rounded-xl border border-red-150">
                <p className="font-black text-red-800 mb-1">❌ 原始投稿文字 (Unsafe raw text value):</p>
                <p className="p-2 bg-white rounded border border-red-100 italic break-words text-slate-800 font-bold">{violationReport.original}</p>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border">
                <p className="font-black text-slate-700 mb-1">🤕 過濾遮蔽後示意圖 (Masked censored simulation):</p>
                <p className="p-2 bg-white rounded border italic break-words text-slate-400 line-through">{violationReport.filteredText}</p>
              </div>

              <div className="p-4.5 bg-yellow-450/10 border border-yellow-405/30 rounded-2xl">
                <div className="flex gap-2.5">
                  <Sparkles className="w-5 h-5 text-yellow-600 shrink-0 fill-current" />
                  <div>
                    <h4 className="font-black text-yellow-850 leading-none">安柱 IT 指導委員會之輔導意見：</h4>
                    <p className="text-[11px] text-slate-600 mt-2 font-semibold">
                      {violationReport.reason}
                    </p>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setViolationReport(null)}
                className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white font-black rounded-xl cursor-pointer"
              >
                我已閱讀並知悉安柱校園網絡守則 (Acknowledge Policies)
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
