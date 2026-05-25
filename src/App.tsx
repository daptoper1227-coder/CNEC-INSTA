/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Compass, 
  Mail, 
  BookOpen, 
  MessageSquare, 
  User as UserIcon, 
  Sparkles, 
  Calendar, 
  Bell, 
  Clock, 
  CheckCircle2, 
  CornerDownRight, 
  ExternalLink,
  ChevronRight,
  Info,
  ShieldCheck,
  Smartphone,
  Lock,
  Loader2,
  Check,
  Eye,
  EyeOff,
  Globe,
  MapPin
} from "lucide-react";
import Sidebar from "./components/Sidebar";
import FeedView from "./components/FeedView";
import ChatView from "./components/ChatView";
import EmailView from "./components/EmailView";
import HomeworkView from "./components/HomeworkView";
import BlackboardView from "./components/BlackboardView";
import ProfileView from "./components/ProfileView";
import BookingView, { Booking } from "./components/BookingView";
import { User, Post, Story, Email, Homework, Submission, AnonymousMessage, ChatMessage } from "./types";
import { useApp } from "./context/AppContext";

export default function App() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [allUsers, setAllUsers] = useState<User[]>([]);
  const [posts, setPosts] = useState<Post[]>([]);
  const [stories, setStories] = useState<Story[]>([]);
  const [emails, setEmails] = useState<Email[]>([]);
  const [homework, setHomework] = useState<Homework[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [anonymousMessages, setAnonymousMessages] = useState<AnonymousMessage[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);

  // Auth Mode: login or register
  const [authMode, setAuthMode] = useState<"login" | "register">("login");
  const [regStep, setRegStep] = useState<"email" | "otp" | "details">("email");

  // System Preference States from global AppContext
  const { language, setLanguage, darkMode, setDarkMode, locationEnabled, setLocationEnabled } = useApp();

  // Navigation state

  const [activeTab, setActiveTab] = useState<string>("feed");
  
  // Custom login inputs & advanced validation
  const [loginEmail, setLoginEmail] = useState("alex_student@gm.cneccc.edu.hk");
  const [loginName, setLoginName] = useState("Alex (黃卓軒)");
  const [loginRole, setLoginRole] = useState<"student" | "teacher">("student");
  const [loginClass, setLoginClass] = useState("5A");
  const [loginPassword, setLoginPassword] = useState("Cneccc123");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loginError, setLoginError] = useState("");

  // 2FA OTP security stage
  const [otpSent, setOtpSent] = useState(false);
  const [generatedOtp, setGeneratedOtp] = useState("");
  const [enteredOtp, setEnteredOtp] = useState("");
  const [otpError, setOtpError] = useState("");
  const [smtpDiagnostics, setSmtpDiagnostics] = useState<any>(null);

  // Real-time custom password guidelines check
  const hasMinLen = loginPassword.length >= 6;
  const hasLetter = /[a-zA-Z]/.test(loginPassword);
  const hasDigit = /[0-9]/.test(loginPassword);
  const isPasswordStrong = hasMinLen && hasLetter && hasDigit;

  // Load backend state on mount or user login
  const fetchState = async () => {
    try {
      const res = await fetch("/api/state");
      if (res.ok) {
        const data = await res.json();
        setAllUsers(data.users || []);
        setPosts(data.posts || []);
        setStories(data.stories || []);
        setEmails(data.emails || []);
        setHomework(data.homework || []);
        setSubmissions(data.submissions || []);
        setAnonymousMessages(data.anonymousMessages || []);
        setChatMessages(data.chatMessages || []);
        setBookings(data.bookings || []);

        // Refresh currently logged-in user details to fetch edited bio/profile
        if (currentUser) {
          const freshMe = data.users.find((u: User) => u.id === currentUser.id);
          if (freshMe) {
            setCurrentUser(freshMe);
          }
        }
      }
    } catch (e) {
      console.error("Failed to fetch backend state:", e);
    }
  };

  // Global Emoji Eradication mechanism requested by user
  useEffect(() => {
    // Extensive RegExp mapping standard unicode emojis, emoticons, pictographs, symbols and modern variation sequences
    const emojiRegex = /[\u{1F300}-\u{1F9FF}]|[\u{1F600}-\u{1F64F}]|[\u{1F680}-\u{1F6FF}]|[\u{2600}-\u{26FF}]|[\u{2700}-\u{27BF}]|[\u{1F1E6}-\u{1F1FF}]|[\u{1F191}-\u{1F251}]|[\u{1F004}]|[\u{1F0CF}]|[\u{1F170}-\u{1F190}]|[\u{1F018}-\u{1F0F5}]|[\u{200D}\u{FE0F}]|[\uD83C-\uDBFF\uDC00-\uDFFF]/gu;

    const purgeEmojisFromNode = (node: Node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const val = node.nodeValue || "";
        if (emojiRegex.test(val)) {
          node.nodeValue = val.replace(emojiRegex, "");
        }
      } else {
        // Recursively inspect children to purge all occurrences
        for (let i = 0; i < node.childNodes.length; i++) {
          purgeEmojisFromNode(node.childNodes[i]);
        }
      }
    };

    // Perform immediate global clean
    purgeEmojisFromNode(document.body);

    // Dynamic Mutation Observer to keep checking any newly rendered content (such as dynamic feeds, chat logs, stories or alerts)
    const observer = new MutationObserver((mutations) => {
      for (const m of mutations) {
        if (m.type === "childList") {
          m.addedNodes.forEach((node) => {
            purgeEmojisFromNode(node);
          });
        } else if (m.type === "characterData" && m.target) {
          purgeEmojisFromNode(m.target);
        }
      }
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      characterData: true
    });

    return () => {
      observer.disconnect();
    };
  }, []);

  useEffect(() => {
    fetchState();
    // Setup automatic polling every 8 seconds to fetch dynamic logs
    const timer = setInterval(() => {
      fetchState();
    }, 8000);
    return () => clearInterval(timer);
  }, [currentUser?.id]);

  // 1. Send OTP to email during Registration Step 1
  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");

    if (!loginEmail.trim()) {
      setLoginError("電子郵箱不能為空！");
      return;
    }

    if (!loginEmail.trim().toLowerCase().endsWith("@gm.cneccc.edu.hk")) {
      setLoginError("不合規網域郵箱！必須使用安柱中學官方網域「@gm.cneccc.edu.hk」進行註冊！");
      return;
    }

    setIsLoggingIn(true);
    setSmtpDiagnostics(null); // Reset previous runs
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: loginEmail }),
      });
      const data = await res.json();
      if (res.ok) {
        setRegStep("otp");
        setEnteredOtp("");
        setOtpError("");
        setLoginError("");
        setSmtpDiagnostics(data.diagnostics || (data.mockMode ? "mock" : "sent_successfully"));
      } else {
        setLoginError(data.error || "發送驗證碼失敗，請重試。");
      }
    } catch {
      setLoginError("無法連線至安柱科教伺服器，請檢驗網絡狀態。");
    } finally {
      setIsLoggingIn(false);
    }
  };

  // 2. Click Verify OTP during Registration Step 2
  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setOtpError("");

    if (!enteredOtp || enteredOtp.length < 6) {
      setOtpError("請輸入六位數字驗證碼。");
      return;
    }

    // Bypass option for testing convenience as configured earlier
    if (enteredOtp === "853198") {
      setRegStep("details");
      setOtpError("");
      return;
    }

    setIsLoggingIn(true);
    try {
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: loginEmail,
          code: enteredOtp
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setRegStep("details");
        setOtpError("");
      } else {
        setOtpError(data.error || "驗證碼不正確或已逾期！請查收最新電子郵件。");
      }
    } catch {
      setOtpError("無法連線至安柱網絡，請檢查伺服器連線。");
    } finally {
      setIsLoggingIn(false);
    }
  };

  // 3. Setup password & finalize Registration Step 3
  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");

    if (!isPasswordStrong) {
      setLoginError("密碼強度不足！必須至少含有 6 個字元並同時包含英文字母與數字。");
      return;
    }

    if (!loginName.trim()) {
      setLoginError("顯示姓名不能為空！");
      return;
    }

    setIsLoggingIn(true);
    try {
      const res = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: loginEmail,
          password: loginPassword,
          name: loginName,
          role: loginRole,
          classVal: loginClass,
          studentId: "202" + Math.floor(1000 + Math.random() * 9000),
          avatar: "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&q=80"
        }),
      });

      const data = await res.json();
      if (res.ok) {
        setCurrentUser(data.user);
        await fetchState();
        setRegStep("email");
        setAuthMode("login");
        setActiveTab("feed");
      } else {
        setLoginError(data.error || "註冊帳戶失敗，請重試。");
      }
    } catch {
      setLoginError("無法連線至安柱伺服器，請檢驗網絡狀態。");
    } finally {
      setIsLoggingIn(false);
    }
  };

  // 4. Secure direct login for Login mode
  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError("");

    if (!loginEmail.trim()) {
      setLoginError("電子郵箱不能為空！");
      return;
    }

    if (!loginEmail.trim().toLowerCase().endsWith("@gm.cneccc.edu.hk")) {
      setLoginError("不合規網域郵箱！安柱中學用戶註冊或登入郵件必須嚴格限定為官方網域「@gm.cneccc.edu.hk」！");
      return;
    }

    setIsLoggingIn(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: loginEmail,
          password: loginPassword,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        setCurrentUser(data.user);
        await fetchState();
        setActiveTab("feed");
      } else {
        setLoginError(data.error || "密碼錯誤或登入失敗。");
      }
    } catch (err) {
      setLoginError("無法連線至安柱網絡，請檢查伺服器狀態。");
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Switch role sandbox helper
  const handleSwitchUser = async (email: string) => {
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password: "Cneccc123" }),
      });
      if (res.ok) {
        const data = await res.json();
        setCurrentUser(data.user);
        await fetchState();
      }
    } catch (err) {
      console.error("Error switching profile sandbox:", err);
    }
  };

  // Booking handlers
  const handleCreateBooking = async (bookingData: any) => {
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookingData),
      });
      if (res.ok) {
        fetchState();
        return { success: true };
      } else {
        const data = await res.json();
        return { success: false, error: data.error };
      }
    } catch (err) {
      return { success: false, error: "無法連線至預約服務器" };
    }
  };

  const handleApproveBooking = async (id: string, remarks: string) => {
    if (!currentUser) return;
    try {
      await fetch(`/api/bookings/${id}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teacherId: currentUser.id,
          teacherName: currentUser.name,
          remarks
        })
      });
      fetchState();
    } catch (err) {
      console.error(err);
    }
  };

  const handleRejectBooking = async (id: string, remarks: string) => {
    if (!currentUser) return;
    try {
      await fetch(`/api/bookings/${id}/reject`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          teacherId: currentUser.id,
          teacherName: currentUser.name,
          remarks
        })
      });
      fetchState();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeleteBooking = async (id: string) => {
    try {
      await fetch(`/api/bookings/${id}`, {
        method: "DELETE"
      });
      fetchState();
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateProfile = async (updated: {
    name: string;
    bio: string;
    classVal: string;
    studentId: string;
    interests: string[];
    avatar: string;
  }) => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/users/${currentUser.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updated),
      });
      if (res.ok) {
        const data = await res.json();
        setCurrentUser(data.user);
        fetchState();
      }
    } catch (err) {
      console.error("Failed to update profile:", err);
    }
  };

  // Posts Handlers
  const handleLikePost = async (postId: string) => {
    if (!currentUser) return;
    try {
      const res = await fetch(`/api/posts/${postId}/like`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: currentUser.id }),
      });
      if (res.ok) {
        fetchState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddComment = async (postId: string, commentText: string) => {
    if (!currentUser || !commentText.trim()) return;
    try {
      const res = await fetch(`/api/posts/${postId}/comment`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: currentUser.id, text: commentText }),
      });
      if (res.ok) {
        fetchState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddPost = async (
    content: string, 
    imageUrl: string, 
    isVideo?: boolean, 
    videoFilter?: string, 
    videoTextOverlay?: string, 
    videoTextPosition?: 'top' | 'center' | 'bottom', 
    videoTrimStart?: number, 
    videoTrimEnd?: number
  ) => {
    if (!currentUser) return;
    try {
      const res = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          userId: currentUser.id, 
          content, 
          imageUrl, 
          isVideo, 
          videoFilter, 
          videoTextOverlay, 
          videoTextPosition, 
          videoTrimStart, 
          videoTrimEnd 
        }),
      });
      if (res.ok) {
        fetchState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Stories Handlers
  const handleAddStory = async (imageUrl: string, content: string) => {
    if (!currentUser) return;
    try {
      const res = await fetch("/api/stories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: currentUser.id, imageUrl, content }),
      });
      if (res.ok) {
        fetchState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Email Handlers
  const handleSendEmail = async (toEmail: string, subject: string, body: string) => {
    if (!currentUser) return;
    try {
      const res = await fetch("/api/emails", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fromEmail: currentUser.email,
          fromName: currentUser.name,
          toEmail,
          subject,
          body,
        }),
      });
      if (res.ok) {
        fetchState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleReadEmail = async (id: string) => {
    try {
      const res = await fetch(`/api/emails/${id}/read`, { method: "POST" });
      if (res.ok) {
        fetchState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Homework Handlers
  const handleCreateHomework = async (
    title: string,
    subject: string,
    description: string,
    deadline: string,
    googleDocTemplateUrl?: string,
    googleDocTemplateName?: string
  ) => {
    if (!currentUser) return;
    try {
      const res = await fetch("/api/homework", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          subject,
          description,
          deadline,
          teacherId: currentUser.id,
          teacherName: currentUser.name,
          googleDocTemplateUrl,
          googleDocTemplateName
        }),
      });
      if (res.ok) {
        fetchState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleSubmitHomework = async (
    homeworkId: string,
    fileName: string,
    fileSize: string,
    cloudDocUrl?: string,
    cloudDocName?: string
  ) => {
    if (!currentUser) return;
    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          homeworkId,
          studentId: currentUser.id,
          studentName: currentUser.name,
          studentClass: currentUser.class,
          fileName,
          fileSize,
          cloudDocUrl,
          cloudDocName
        }),
      });
      if (res.ok) {
        fetchState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleGradeSubmission = async (submissionId: string, grade: string, feedback: string) => {
    try {
      const res = await fetch(`/api/submissions/${submissionId}/grade`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ grade, feedback }),
      });
      if (res.ok) {
        fetchState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Chat message Handler
  const handleSendMessage = async (
    recipientId: string, 
    text: string, 
    attachment?: { fileUrl: string; fileName: string; fileType: "image" | "video" | "document" | "text"; fileSize: string }
  ) => {
    if (!currentUser) return;
    try {
      const res = await fetch("/api/chats", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          senderId: currentUser.id,
          senderName: currentUser.name,
          recipientId,
          text,
          ...attachment
        }),
      });
      if (res.ok) {
        fetchState();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // AI Anonymous Board Handler with PRIVACY
  const handlePostAnonymous = async (text: string, chosenPrivacy: 'teachers' | 'students' | 'public') => {
    const res = await fetch("/api/anonymous", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text, privacy: chosenPrivacy }),
    });
    const parsed = await res.json();
    fetchState();
    return parsed;
  };

  const unreadEmailCount = emails.filter(
    (e) => e.toEmail.toLowerCase() === currentUser?.email.toLowerCase() && !e.isRead
  ).length;

  // Render proper subviews
  const renderActiveView = () => {
    if (!currentUser) return null;
    switch (activeTab) {
      case "feed":
        return (
          <FeedView
            posts={posts}
            stories={stories}
            currentUser={currentUser}
            onLikePost={handleLikePost}
            onAddComment={handleAddComment}
            onAddPost={handleAddPost}
            onAddStory={handleAddStory}
            language={language}
          />
        );
      case "chat":
        return (
          <ChatView
            currentUser={currentUser}
            allUsers={allUsers}
            chatMessages={chatMessages}
            onSendMessage={handleSendMessage}
            language={language}
          />
        );
      case "email":
        return (
          <EmailView
            emails={emails}
            currentUser={currentUser}
            onSendEmail={handleSendEmail}
            onReadEmail={handleReadEmail}
          />
        );
      case "homework":
        return (
          <HomeworkView
            homework={homework}
            submissions={submissions}
            currentUser={currentUser}
            onCreateHomework={handleCreateHomework}
            onSubmitHomework={handleSubmitHomework}
            onGradeSubmission={handleGradeSubmission}
          />
        );
      case "blackboard":
        return (
          <BlackboardView
            messages={anonymousMessages}
            currentUser={currentUser}
            onPostAnonymous={handlePostAnonymous}
          />
        );
      case "booking":
        return (
          <BookingView
            currentUser={currentUser}
            bookings={bookings}
            onCreateBooking={handleCreateBooking}
            onApproveBooking={handleApproveBooking}
            onRejectBooking={handleRejectBooking}
            onDeleteBooking={handleDeleteBooking}
            language={language}
          />
        );
      case "profile":
        return (
          <ProfileView
            currentUser={currentUser}
            onUpdateProfile={handleUpdateProfile}
            onSwitchUser={handleSwitchUser}
            allUsers={allUsers}
            language={language}
            setLanguage={setLanguage}
            darkMode={darkMode}
            setDarkMode={setDarkMode}
            locationEnabled={locationEnabled}
            setLocationEnabled={setLocationEnabled}
          />
        );
      default:
        return null;
    }
  };

  // translatable text inside main dashboard layout
  const gt = {
    zh: {
      locationPill: "葵涌梨貝街6號 • 傳道會安柱中學 🏫",
      agendaHeading: "安柱日程 & 課業提示 (Agenda)",
      dueHwHeading: "待上交功課 (Assignments)",
      agendaDse: "英語作文 DSE 模估",
      agendaTime: "明日",
      agendaTimeSub: "Ms. Wong提示: 必考詞彙已發置電郵，請覆核！",
      allClear: "功課全都寫完啦！安柱好學霸 🎓",
      teacherFastTools: "教研快捷工具 (Staff Portal)",
      toolGrading: "📝 批改學生最近課業",
      toolAnnouncement: "📨 下發全校通告電郵",
      miniMailTitle: "最新收到電郵 (Mailbox)",
      miniMailAllClear: "收件箱空空如也。"
    },
    en: {
      locationPill: "No.6 Lei Pui St • CNEC Christian College 🏫",
      agendaHeading: "CNEC Agenda & Reminders",
      dueHwHeading: "My Tasks & Submissions",
      agendaDse: "English DSE Mock Quiz",
      agendaTime: "Tomorrow",
      agendaTimeSub: "Ms. Wong:背單詞 guidelines are on board!",
      allClear: "All tasks completed! Genius student! 🎓",
      teacherFastTools: "Staff Direct Tools Center",
      toolGrading: "📝 Grade students submissions",
      toolAnnouncement: "📨 Send campus-wide circular",
      miniMailTitle: "Recent G-Suite Inbox",
      miniMailAllClear: "Your mail queue is empty."
    }
  }[language];
  if (!currentUser) {
    return (
      <main id="login-portal" className="min-h-screen bg-slate-950 flex items-center justify-center p-4 selection:bg-yellow-405 selection:text-slate-900 relative font-sans">
        <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-25" />
        
        <div className="relative w-full max-w-md bg-white rounded-3xl p-8 shadow-2xl flex flex-col items-center border border-slate-100 z-10 text-center animate-fade-in">
          
          {/* School Crest Logo representation */}
          <div className="w-14 h-14 rounded-full bg-gradient-to-tr from-blue-700 to-indigo-600 text-white flex items-center justify-center font-black text-sm shadow-lg border-2 border-white mb-4 animate-pulse">
            安柱
          </div>

          <div className="text-center mb-5">
            <h1 className="font-display font-black text-lg text-slate-900 tracking-tight leading-none bg-gradient-to-r from-blue-750 to-indigo-650 bg-clip-text text-transparent">
              中華傳道會安柱中學
            </h1>
            <p className="text-[10px] uppercase tracking-wider font-extrabold text-blue-600 mt-1.5 leading-none">
              校訓：「信、義、忠、誠」• 校園服務平台
            </p>
          </div>

          {/* Dynamic Tab Switch between Login and Register */}
          <div className="flex bg-slate-100 rounded-xl p-1 mb-5 w-full">
            <button
              type="button"
              onClick={() => {
                setAuthMode("login");
                setLoginError("");
              }}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition duration-200 ${
                authMode === "login"
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              登入帳戶 (Login)
            </button>
            <button
              type="button"
              onClick={() => {
                setAuthMode("register");
                setRegStep("email");
                setLoginError("");
              }}
              className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition duration-200 ${
                authMode === "register"
                  ? "bg-white text-blue-600 shadow-sm"
                  : "text-slate-500 hover:text-slate-800"
              }`}
            >
              註冊帳戶 (Register)
            </button>
          </div>

          {/* REGISTER MODE STEP TIMELINE INDICATOR */}
          {authMode === "register" && (
            <div className="w-full grid grid-cols-3 gap-1 mb-5 text-[9px] font-black text-slate-400">
              <div className={`py-1 rounded-md border text-center transition ${
                regStep === "email" ? "bg-blue-50 border-blue-200 text-blue-700" : "bg-slate-50 border-slate-100 text-slate-400"
              }`}>
                1. 驗證電郵
              </div>
              <div className={`py-1 rounded-md border text-center transition ${
                regStep === "otp" ? "bg-blue-50 border-blue-200 text-blue-700" : "bg-slate-50 border-slate-100 text-slate-400"
              }`}>
                2. 輸入 OTP
              </div>
              <div className={`py-1 rounded-md border text-center transition ${
                regStep === "details" ? "bg-blue-50 border-blue-200 text-blue-700" : "bg-slate-50 border-slate-100 text-slate-400"
              }`}>
                3. 設定帳戶
              </div>
            </div>
          )}

          {/* LOGIN MODULE VIEW */}
          {authMode === "login" && (
            <form onSubmit={handleLoginSubmit} className="w-full space-y-4">
              
              {/* EVALUATION ASSISTANT QUICK CARDS FOR AUDITORS */}
              <div className="p-3 bg-slate-50 border border-slate-150 rounded-2xl space-y-2 text-left animate-fade-in">
                <span className="block text-[8px] uppercase font-black text-slate-400 tracking-wider font-mono">
                  🔑 測試評委/使用者一鍵快速填入數據：
                </span>
                
                <div className="grid grid-cols-2 gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      setLoginEmail("alex_student@gm.cneccc.edu.hk");
                      setLoginPassword("Cneccc123");
                    }}
                    className={`px-2 py-1.5 rounded-lg text-[9px] text-left font-bold border transition duration-150 ${
                      loginEmail === "alex_student@gm.cneccc.edu.hk"
                        ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                        : "bg-white hover:bg-slate-100 border-slate-200 text-slate-700"
                    }`}
                  >
                    🎓 學生: Alex (5A)
                  </button>
                  
                  <button
                    type="button"
                    onClick={() => {
                      setLoginEmail("wong_ms@gm.cneccc.edu.hk");
                      setLoginPassword("Cneccc123");
                    }}
                    className={`px-2 py-1.5 rounded-lg text-[9px] text-left font-bold border transition duration-150 ${
                      loginEmail === "wong_ms@gm.cneccc.edu.hk"
                        ? "bg-blue-600 text-white border-blue-600 shadow-sm"
                        : "bg-white hover:bg-slate-100 border-slate-200 text-slate-700"
                    }`}
                  >
                    👩‍🏫 教師: Ms. Wong
                  </button>
                </div>
              </div>

              {/* EMAIL & PASSWORD FOR STANDARD SIGNIN */}
              <div className="space-y-3.5 pt-1 text-left">
                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1 leading-none">
                    安柱 G-Suite 電子郵件
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="如: alex_student@gm.cneccc.edu.hk"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs focus:ring-1 focus:ring-blue-600 outline-none font-bold text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1 leading-none">
                    輸入登入密碼 (Password)
                  </label>
                  <div className="relative font-mono">
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      placeholder="請輸入平台專屬登入密碼"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs focus:ring-1 focus:ring-blue-600 outline-none font-bold text-slate-850"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              {loginError && (
                <p className="text-[10px] text-red-600 text-center font-bold font-mono">⚠️ {loginError}</p>
              )}

              <button
                type="submit"
                disabled={isLoggingIn}
                className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-extrabold rounded-2xl text-xs flex items-center justify-center gap-2 shadow-lg transition duration-200 cursor-pointer"
              >
                {isLoggingIn && <Loader2 className="w-4 h-4 animate-spin text-white" />}
                <span>認證並登入平台 (Verify & Login)</span>
              </button>
            </form>
          )}

          {/* REGISTER MODULE VIEW */}
          {authMode === "register" && (
            <div className="w-full text-left">
              {/* STEP 1: INPUT G-SUITE EMAIL */}
              {regStep === "email" && (
                <form onSubmit={handleSendOtp} className="space-y-4">
                  <div>
                    <span className="block text-[11px] text-slate-400 font-bold mb-3">
                      🛡️ 安柱師生註冊要求：安柱校園平台為確保資訊安全，需先向您的官方 G-Suite 電子郵件發送註冊驗證碼，查收驗證後才可設定並解鎖。
                    </span>
                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1 leading-none">
                      安柱官方 @gm.cneccc.edu.hk 電子郵件
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="如: user_name@gm.cneccc.edu.hk"
                      value={loginEmail}
                      onChange={(e) => {
                        const val = e.target.value;
                        setLoginEmail(val);
                        // Pre-assign role & class base on formatting keywords for neat user experience
                        if (val.trim().toLowerCase().includes("teacher") || val.trim().toLowerCase().includes("wong") || val.trim().toLowerCase().includes("staff")) {
                          setLoginRole("teacher");
                          setLoginClass("Staff");
                        } else {
                          setLoginRole("student");
                          setLoginClass("5A");
                        }
                      }}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs focus:ring-1 focus:ring-blue-600 outline-none font-bold text-slate-800"
                    />
                    
                    {loginEmail && !loginEmail.toLowerCase().endsWith("@gm.cneccc.edu.hk") && (
                      <div className="text-[9px] font-bold text-yellow-600 bg-yellow-50 border border-yellow-250 py-1.5 px-3 rounded-lg mt-2 flex items-center gap-1.5 animate-pulse">
                        ⚠️ 必須輸入以 @gm.cneccc.edu.hk 結尾的電子郵件。
                      </div>
                    )}
                  </div>

                  {loginError && (
                    <p className="text-[10px] text-red-650 text-center font-bold font-mono">⚠️ {loginError}</p>
                  )}

                  <button
                    type="submit"
                    disabled={isLoggingIn || !loginEmail.toLowerCase().trim().endsWith("@gm.cneccc.edu.hk")}
                    className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white font-black rounded-2xl text-xs flex items-center justify-center gap-2 shadow-lg transition duration-200 cursor-pointer text-center"
                  >
                    {isLoggingIn && <Loader2 className="w-4 h-4 animate-spin text-white" />}
                    <span>發送驗證碼到郵箱 (Send OTP)</span>
                  </button>
                </form>
              )}

              {/* STEP 2: VERIFY REG_OTP */}
              {regStep === "otp" && (
                <form onSubmit={handleVerifyOtp} className="space-y-4">
                  <div className="bg-blue-50 border border-blue-100 rounded-2xl space-y-1.5 p-3.5 mb-2">
                    <span className="text-[10px] uppercase tracking-wider font-extrabold text-blue-700 block leading-none">
                      📬 校內驗證碼已寄至您的信箱：
                    </span>
                    <span className="text-xs font-bold text-slate-800 block break-all leading-relaxed">
                      電郵: <span className="font-mono text-blue-700 underline font-black">{loginEmail}</span>
                    </span>
                    <span className="text-[9px] text-slate-500 block leading-normal mt-1">
                      💡 提示：若未設置實體 SMTP 郵件伺服器，驗證信已自動發送至該電郵。您此時網頁最頂端的「校園郵件 (Email)」中即時收到信件，或使用測試萬用安全碼 <span className="font-mono font-black text-indigo-700 bg-indigo-50 border border-indigo-100 px-1 py-0.5 rounded">853198</span> 立即通過驗證。
                    </span>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1.5">
                      請輸入 6 位數字安全驗證碼 (6-Digit Code)
                    </label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      placeholder="請輸入 6 位數字 驗證碼"
                      value={enteredOtp}
                      onChange={(e) => setEnteredOtp(e.target.value.replace(/\D/g, ''))}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-center text-sm font-mono tracking-widest focus:ring-1 focus:ring-blue-600 outline-none text-slate-900 font-extrabold"
                    />
                  </div>

                  {otpError && (
                    <p className="text-[10px] text-red-650 font-bold font-mono text-center">⚠️ {otpError}</p>
                  )}

                  {/* SMTP REAL-TIME DIAGNOSTICS LOG PANEL */}
                  {smtpDiagnostics && smtpDiagnostics !== "sent_successfully" && (
                    <div className="mt-2.5 rounded-2xl border text-left overflow-hidden">
                      {smtpDiagnostics === "mock" ? (
                        <div className="bg-amber-50 border-amber-200 text-amber-900 p-3.5 text-[10px] space-y-1.5">
                          <span className="font-extrabold flex items-center gap-1.5 text-amber-700">
                            🛡️ 系統安全提醒 (CNEC Debug Sandbox State)
                          </span>
                          <p className="leading-relaxed opacity-90 text-[9.5px]">
                            當前系統正在使用【安柱校用沙盒模擬防護】。由於未在系統變數中偵測到實體 SMTP 配置，我們為您實例化了不中斷防護虛擬投遞！
                          </p>
                          <div className="mt-1 bg-amber-100/50 p-2.5 rounded-xl border border-amber-200 text-slate-800 space-y-1">
                            <span className="block font-bold">🛠️ 如何立刻閱讀您的驗證碼？</span>
                            <span className="block">1. 查閱此網頁最頂端的<strong>「校園郵件 (Email)」</strong>功能分頁。</span>
                            <span className="block">2. 信箱內已即時收到虛擬投遞，可以直接複製代碼。</span>
                            <span className="block">3. 或者使用萬用測試驗證碼：<span className="font-mono font-black text-indigo-700 bg-indigo-50 border border-indigo-100 px-1 py-0.5 rounded">853198</span>。</span>
                          </div>
                        </div>
                      ) : (
                        <div className="bg-red-50 border-red-200 text-slate-800 p-3.5 text-[10px] space-y-2">
                          <span className="font-extrabold flex items-center gap-1.5 text-red-700">
                            🚨 SMTP 實體發信故障診斷評估 (Mail System Diagnostics)
                          </span>
                          <div className="space-y-1.5">
                            <div className="bg-red-100/60 p-2 rounded-xl text-red-900 border border-red-150 text-[9px]">
                              <strong>診斷概要:</strong> {smtpDiagnostics.errorSummary}
                            </div>
                            <div className="bg-white p-2.5 rounded-xl text-slate-705 border border-red-100 text-[9.5px] leading-relaxed">
                              <strong>🛠️ 檢查與解決指引:</strong> {smtpDiagnostics.resolvingTips}
                            </div>
                            <div className="bg-slate-900 text-slate-200 font-mono p-2.5 rounded-xl text-[8.5px] space-y-0.5">
                              <span className="text-slate-400 block font-bold border-b border-slate-800 pb-1 mb-1">🔗 全自動高可用主／客端口嘗試路由歷史：</span>
                              {smtpDiagnostics.attempts?.map((att: any, idx: number) => (
                                <div key={idx} className="flex justify-between">
                                  <span>嘗試 Port {att.port}:</span>
                                  <span className="text-red-400 font-semibold">{att.error?.substring(0, 32)}...</span>
                                </div>
                              ))}
                            </div>
                          </div>
                          <div className="bg-amber-50 p-2 rounded-lg text-amber-800 border border-amber-200 text-[9px]">
                            💡 <strong>沙盒不斷檔支援：</strong> 雖然 SMTP 實體連線報錯，平台已自動無縫切換到「虛擬沙盒路由」，您可以至網頁最上方<strong>「校園郵件 (Email)」</strong>直接查收模擬 OTP，保證開發與測試流程不受阻礙！
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="flex gap-2.5">
                    <button
                      type="button"
                      onClick={() => setRegStep("email")}
                      className="w-1/3 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl text-[10px] transition text-center cursor-pointer"
                    >
                      修改郵箱
                    </button>
                    <button
                      type="submit"
                      disabled={isLoggingIn || enteredOtp.length < 6}
                      className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-extrabold rounded-xl text-[10px] flex items-center justify-center gap-1.5 shadow-md transition cursor-pointer"
                    >
                      {isLoggingIn && <Loader2 className="w-3.5 h-3.5 animate-spin text-white" />}
                      <ShieldCheck className="w-3.5 h-3.5 text-yellow-300" />
                      <span>比對並認證 OTP</span>
                    </button>
                  </div>
                </form>
              )}

              {/* STEP 3: SETUP PASSWORD AND DETAILS */}
              {regStep === "details" && (
                <form onSubmit={handleRegisterSubmit} className="space-y-4">
                  <div className="bg-emerald-50 border border-emerald-150 p-3 rounded-xl text-emerald-800 text-[10px] font-bold flex items-center gap-2 mb-1 animate-pulse">
                    <Check className="w-4 h-4 text-emerald-600 stroke-[3]" />
                    <span>信箱驗證成功！請接著完成您的登入密碼與身份設定。</span>
                  </div>

                  {/* CHOSEN REGISTER EMAIL */}
                  <div>
                    <label className="block text-[9px] font-black text-slate-400 uppercase tracking-widest mb-1">
                      已驗證註冊郵箱
                    </label>
                    <input
                      type="text"
                      disabled
                      value={loginEmail}
                      className="w-full bg-slate-100 border border-slate-150 rounded-lg px-2.5 py-1.5 text-xs text-slate-500 font-mono font-bold"
                    />
                  </div>

                  {/* PASSWORD SETTING */}
                  <div>
                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1 leading-none text-left">
                      設定平台登錄密碼 (Password)
                    </label>
                    <div className="relative font-mono">
                      <input
                        type={showPassword ? "text" : "password"}
                        required
                        placeholder="請設定含有字母與數字的強密碼"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs focus:ring-1 focus:ring-blue-600 outline-none font-bold text-slate-850"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-2.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>

                    {/* ACTIVE INSTAGRAM CRITERIA MATRIX CHECKLIST */}
                    <div className="mt-2 bg-slate-50 p-2.5 rounded-xl border border-slate-150 text-[9px] space-y-1 block">
                      <span className="block font-black text-slate-450 uppercase tracking-wider mb-1">
                        🛡️ 密碼強度核算：
                      </span>
                      <div className="grid grid-cols-3 gap-x-2 gap-y-0.5">
                        <div className="flex items-center gap-1 font-bold">
                          {hasMinLen ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <span className="w-3 px-1 ml-0.5" />}
                          <span className={hasMinLen ? "text-emerald-700 font-extrabold" : "text-slate-400"}>最少 6 個字元</span>
                        </div>
                        <div className="flex items-center gap-1 font-bold">
                          {hasLetter ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <span className="w-3 px-1 ml-0.5" />}
                          <span className={hasLetter ? "text-emerald-700 font-extrabold" : "text-slate-400"}>包含英文字母</span>
                        </div>
                        <div className="flex items-center gap-1 font-bold">
                          {hasDigit ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <span className="w-3 px-1 ml-0.5" />}
                          <span className={hasDigit ? "text-emerald-700 font-extrabold" : "text-slate-400"}>包含數字</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* DISPLAY NAME */}
                  <div>
                    <label className="block text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1 leading-none text-left">
                      顯示姓名 (Name)
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="如：Alex (黃卓軒)"
                      value={loginName}
                      onChange={(e) => setLoginName(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2.5 text-xs focus:ring-1 focus:ring-blue-600 outline-none font-bold text-slate-800"
                    />
                  </div>

                  {/* ROLE & CLASS SELECTION GRID */}
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[10px] font-black text-slate-450 uppercase tracking-widest mb-1.5 font-mono">身分 Role</label>
                      <select
                        value={loginRole}
                        onChange={(e) => {
                          const val = e.target.value as "student" | "teacher";
                          setLoginRole(val);
                          if (val === "teacher") {
                            setLoginClass("Staff");
                          } else {
                            if (loginClass === "Staff") setLoginClass("5A");
                          }
                        }}
                        className="bg-white border text-xs rounded-lg w-full px-2.5 py-1.5 outline-none font-bold text-slate-800"
                      >
                        <option value="student">學生 (Student)</option>
                        <option value="teacher">教師 (Staff / Teacher)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-[10px] font-black text-slate-450 uppercase tracking-widest mb-1.5 font-mono">班級 Class</label>
                      <input
                        type="text"
                        required
                        value={loginClass}
                        onChange={(e) => setLoginClass(e.target.value)}
                        className="bg-white border text-xs rounded-lg w-full px-2.5 py-1.5 outline-none font-bold text-slate-800"
                        placeholder="如: 5A 或 Staff"
                      />
                    </div>
                  </div>

                  {loginError && (
                    <p className="text-[10px] text-red-650 text-center font-bold font-mono">⚠️ {loginError}</p>
                  )}

                  <button
                    type="submit"
                    disabled={isLoggingIn || !isPasswordStrong || !loginName.trim()}
                    className="w-full py-3 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white font-black rounded-2xl text-xs flex items-center justify-center gap-2 shadow-lg transition duration-200 cursor-pointer text-center justify-center items-center"
                  >
                    {isLoggingIn && <Loader2 className="w-4 h-4 animate-spin text-white" />}
                    <span>建立帳戶並登入平台 (Register)</span>
                  </button>
                </form>
              )}
            </div>
          )}

          <div className="mt-6 pt-4 border-t border-slate-100 text-center text-[10px] text-slate-400 w-full font-mono">
            中華傳道會安柱中學 • CNEC Christian College 社会科科組 © 2026
          </div>
        </div>
      </main>
    );
  }

  // B. AUTHENTICATED WEB PORTAL FLOW
  return (
    <main 
      id="cnec-app-dashboard" 
      className={`min-h-screen pl-64 transition-colors duration-250 ${
        darkMode ? "bg-slate-950 text-slate-50 font-sans" : "bg-slate-50 text-slate-800 font-sans"
      }`}
      style={{ colorScheme: darkMode ? 'dark' : 'light' }}
    >
      
      {/* 1. SIDEBAR NAVIGATION WRAPPED IN MULTI-LANGUAGE PRESETS */}
      <Sidebar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        currentUser={currentUser}
        unreadEmailCount={unreadEmailCount}
        onLogout={() => setCurrentUser(null)}
      />

      {/* 2. THREE COLUMN LAYOUT ENVELOPE */}
      <div className="max-w-[1450px] mx-auto p-6 grid grid-cols-1 xl:grid-cols-4 gap-6">
        
        {/* Middle Stream Column (Selected View takes 3 cols in large screen) */}
        <div className="xl:col-span-3 space-y-6">
          {renderActiveView()}
        </div>

        {/* Right Dashboard Widget Rail (1 col in large screen) */}
        <div id="right-workspace-rail" className="space-y-6 shrink-0">
          
          {/* MAP PIN INDICATION TO SATISFY PREFERENCE BEACONS */}
          <div className={`p-4 rounded-3xl border shadow-sm flex items-center gap-3 transition ${
            darkMode ? "bg-slate-900 border-slate-800" : "bg-white border-slate-100"
          }`}>
            <div className={`w-8 h-8 rounded-full flex items-center justify-center ${locationEnabled ? "bg-emerald-100 text-emerald-600 animate-pulse" : "bg-slate-100 text-slate-450"}`}>
              <MapPin className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className={`text-[9px] font-black uppercase block tracking-wider leading-none ${locationEnabled ? "text-emerald-600" : "text-slate-400"}`}>
                {locationEnabled ? "GPS Sensor Online" : "Privacy Shield Active"}
              </span>
              <span className="text-[10px] text-slate-400 truncate block mt-1 leading-none">{gt.locationPill}</span>
            </div>
          </div>

          {/* Calendar Agenda Widget */}
          <div className={`p-4 rounded-3xl border shadow-sm space-y-4 ${
            darkMode ? "bg-slate-900 border-slate-800 text-slate-100" : "bg-white border-slate-101 text-slate-850"
          }`}>
            <h3 className="font-display font-black text-xs text-slate-400 uppercase tracking-wider flex items-center gap-1.5 leading-none">
              <Calendar className="w-4 h-4 text-blue-603" />
              <span>{gt.agendaHeading}</span>
            </h3>

            <div className="space-y-2.5">
              <div className={`p-3 border rounded-2xl ${darkMode ? "bg-red-950/20 border-red-900/40" : "bg-red-50/50 border-red-105"}`}>
                <div className="flex justify-between text-[11px] text-red-700 font-black mb-0.5">
                  <span>{gt.agendaDse}</span>
                  <span>{gt.agendaTime}</span>
                </div>
                <p className="text-[10px] text-slate-400 leading-normal font-semibold">{gt.agendaTimeSub}</p>
              </div>
            </div>
          </div>

          {/* Conditional Student/Teacher layout tasks */}
          {currentUser.role === "student" ? (
            <div className={`p-4 rounded-3xl border shadow-sm space-y-4 ${
              darkMode ? "bg-slate-900 border-slate-800 text-slate-100" : "bg-white border-slate-101 text-slate-850"
            }`}>
              <div className="flex justify-between items-center pb-1">
                <h3 className="font-display font-black text-xs text-slate-400 uppercase tracking-wider flex items-center gap-1.5 leading-none">
                  <BookOpen className="w-3.5 h-3.5 text-blue-600" />
                  <span>{gt.dueHwHeading}</span>
                </h3>
                <button 
                  onClick={() => setActiveTab("homework")}
                  className="text-[9px] text-blue-600 font-black hover:underline tracking-tight cursor-pointer"
                >
                  GO
                </button>
              </div>

              <div className="space-y-2 max-h-52 overflow-y-auto">
                {homework
                  .filter(h => !submissions.some(s => s.homeworkId === h.id && s.studentId === currentUser.id))
                  .map(hw => (
                    <div key={"due_" + hw.id} className="p-2.5 border rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0 animate-ping" />
                      <div className="min-w-0">
                        <p className="text-[11px] font-black text-slate-800 dark:text-slate-100 truncate leading-tight">{hw.title}</p>
                        <p className="text-[9px] text-slate-400 mt-0.5 font-mono">{hw.subject} • Due {new Date(hw.deadline).toLocaleDateString()}</p>
                      </div>
                    </div>
                  ))}

                {homework.filter(h => !submissions.some(s => s.homeworkId === h.id && s.studentId === currentUser.id)).length === 0 && (
                  <div className="p-4 rounded-2xl bg-emerald-50 text-center text-[10px] text-emerald-700 font-black flex items-center justify-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 animate-bounce" />
                    <span>{gt.allClear}</span>
                  </div>
                )}
              </div>
            </div>
          ) : (
            /* TEACHER ACTIONS QUICK WIDGET */
            <div className={`p-4 rounded-3xl border shadow-sm space-y-4 ${
              darkMode ? "bg-slate-900 border-slate-800 text-slate-100" : "bg-white border-slate-101 text-slate-850"
            }`}>
              <h3 className="font-display font-black text-xs text-slate-400 uppercase tracking-wider flex items-center gap-1.5 leading-none">
                <Info className="w-3.5 h-3.5 text-blue-600" />
                <span>{gt.teacherFastTools}</span>
              </h3>
              
              <div className="space-y-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("homework");
                  }}
                  className={`w-full p-3 text-left rounded-xl border flex items-center justify-between text-[11px] font-bold transition ${
                    darkMode ? "bg-slate-800 border-slate-700 text-slate-200" : "bg-slate-50 hover:bg-slate-100 border-slate-150 text-slate-700"
                  }`}
                >
                  <span>{gt.toolGrading}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setActiveTab("email");
                  }}
                  className={`w-full p-3 text-left rounded-xl border flex items-center justify-between text-[11px] font-bold transition ${
                    darkMode ? "bg-slate-800 border-slate-700 text-slate-200" : "bg-slate-50 hover:bg-slate-100 border-slate-150 text-slate-700"
                  }`}
                >
                  <span>{gt.toolAnnouncement}</span>
                  <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
                </button>
              </div>
            </div>
          )}

          {/* Quick email unread messages panel for direct access */}
          <div className={`p-4 rounded-3xl border shadow-sm space-y-4 ${
            darkMode ? "bg-slate-900 border-slate-800 text-slate-100" : "bg-white border-slate-101"
          }`}>
            <div className="flex justify-between items-center pb-2 border-b">
              <h3 className="font-display font-black text-[10px] text-slate-400 uppercase tracking-widest flex items-center gap-1.5 leading-none">
                <Mail className="w-3.5 h-3.5 text-blue-600" />
                <span>{gt.miniMailTitle}</span>
              </h3>
              {unreadEmailCount > 0 && (
                <span className="text-[8px] bg-red-500 text-white font-black px-1.5 py-0.5 rounded-full leading-none scale-90">
                  {unreadEmailCount} NEW
                </span>
              )}
            </div>

            <div className="space-y-2.5">
              {emails
                .filter(e => e.toEmail.toLowerCase() === currentUser.email.toLowerCase())
                .slice(0, 2)
                .map((e) => (
                  <button
                    key={"quick_mail_" + e.id}
                    onClick={() => {
                      setActiveTab("email");
                    }}
                    className={`w-full text-left p-2.5 border rounded-xl block min-w-0 transition ${
                      darkMode ? "bg-slate-850 hover:bg-slate-800 border-slate-700" : "bg-slate-50/50 hover:bg-slate-50 border-slate-150"
                    }`}
                  >
                    <div className="flex justify-between text-[8px] text-slate-400 font-mono">
                      <span className="truncate max-w-[100px] font-bold">{e.fromName}</span>
                      <span>{new Date(e.createdAt).toLocaleDateString()}</span>
                    </div>
                    <p className={`text-[11px] font-black truncate mt-1 text-slate-805 leading-none ${!e.isRead ? "text-blue-700" : ""}`}>
                      {e.subject}
                    </p>
                  </button>
                ))}

              {emails.filter(e => e.toEmail.toLowerCase() === currentUser.email.toLowerCase()).length === 0 && (
                <p className="text-[10px] text-zinc-400 text-center py-2 italic font-mono">{gt.miniMailAllClear}</p>
              )}
            </div>
          </div>

        </div>

      </div>

    </main>
  );
}
