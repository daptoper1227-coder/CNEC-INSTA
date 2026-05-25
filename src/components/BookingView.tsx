/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Building2, 
  Clock, 
  Calendar, 
  User, 
  FileText, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  Bell, 
  ShieldCheck, 
  Sparkles, 
  Trash2,
  Lock,
  ChevronRight,
  ExternalLink,
  BookOpen
} from "lucide-react";
import { User as UserType } from "../types";

export interface Booking {
  id: string;
  applicantName: string;
  applicantClass: string;
  applicantStudentId: string;
  venue: string;
  roomNumber?: string;
  customVenueText?: string;
  date: string;
  startTime: string;
  endTime: string;
  status: 'pending' | 'approved' | 'rejected';
  teacherId?: string;
  teacherName?: string;
  teacherRemarks?: string;
  createdAt: string;
}

interface BookingViewProps {
  currentUser: UserType;
  bookings: Booking[];
  onCreateBooking: (bookingData: Omit<Booking, 'id' | 'status' | 'createdAt'>) => Promise<{ success: boolean; error?: string }>;
  onApproveBooking: (id: string, remarks: string) => Promise<void>;
  onRejectBooking: (id: string, remarks: string) => Promise<void>;
  onDeleteBooking?: (id: string) => Promise<void>;
  language: 'zh' | 'en';
}

export default function BookingView({
  currentUser,
  bookings,
  onCreateBooking,
  onApproveBooking,
  onRejectBooking,
  onDeleteBooking,
  language
}: BookingViewProps) {
  // Localization dictionary
  const t = {
    zh: {
      title: "校內場地租借系統 (Venue Booking)",
      subtitle: "提供安柱師生安全快捷的場地申請與線上審批通道。請注意：單次租約限時 2 小時，且必須於 17:30 前交還。",
      applyTitle: "申請借用場地 (New Booking)",
      myBookings: "我的借用記錄 (My Applications)",
      facultyPanel: "🛡️ 場地審批控制中心 (Admin Dashboard)",
      allBookings: "全校場地租借總覽 (All Booking Records)",
      
      // Fields
      name: "申請人姓名",
      class: "班別 (如 5A)",
      studentId: "學號 / 教職員 ID",
      venueSelect: "欲借用場地",
      roomNum: "輸入課室房號",
      customVenue: "提供自訂其他場地名稱",
      date: "預約日期 (Date)",
      startTime: "開始時間 (Start Time)",
      endTime: "結束時間 (交還時間 - End Time)",
      remarks: "老師備註 (Remarks)",
      submit: "提交場地申請 (Apply)",
      submitting: "正在由安柱校網核驗並廣播...",
      
      // Validation warnings
      errMax2Hours: "🛑 規則限制：單次場地租借時長最多只可租借兩小時！",
      errDeadline: "🛑 規則限制：所有場地必須於 17:30 前交還，超過此時間的時段不允許預約！",
      errPastDate: "🛑 預約日期不能為過去時間！",
      errRequired: "請填妥所有必填欄位！",
      errTimeOrder: "開始時間必須早於交還時間！",
      successMsg: "🎉 申請提交成功！已轉為『等待老師審批（Pending）』狀態。",
      
      // Venues
      v_culture: "中華文化室 (Chinese Culture Room)",
      v_classroom: "各級班房 (Classrooms)",
      v_hall: "禮堂 (Assembly Hall)",
      v_basketball: "室外籃球場 (Outdoor Basketball Court)",
      v_football: "室外足球場 (Outdoor Football Court)",
      v_multipurpose: "多用途活動室 (Multi-purpose Activity Room)",
      v_steam: "STEAM ROOM",
      v_music: "音樂室 (Music Room)",
      v_library: "圖書館 (Library)",
      v_sci: "Science Lab",
      v_bio: "Biology Lab",
      v_chem: "Chemistry Lab",
      v_geo: "Geography ROOM",
      v_comp: "Computer Room",
      v_oasis: "心舍 (Xin She / Oasis)",
      v_other: "其他 (Other - 自訂輸入)",

      // Status
      pending: "等待審批 Pending",
      approved: "已批准 Approved",
      rejected: "已拒絕 Rejected",
      approveBtn: "批准借用",
      rejectBtn: "拒絕借用",
      deleteBtn: "撤回申請",
      actionRemarks: "輸入審查/反饋備註 (可選)",
      empty: "暫無場地預約記錄"
    },
    en: {
      title: "Campus Venue Booking Portal",
      subtitle: "Provides CNEC members a fast check-in and booking authorization network. Note: max duration is 2 hours, and all venues MUST be returned by 17:30.",
      applyTitle: "Create Booking Application",
      myBookings: "My Booking History",
      facultyPanel: "🛡️ Venue Authorization Panel (Admin)",
      allBookings: "All Academic Bookings Log",
      
      // Fields
      name: "Applicant Name",
      class: "Class (e.g. 5A)",
      studentId: "Student ID / Staff Work ID",
      venueSelect: "Select Campus Venue",
      roomNum: "Enter Classroom Number",
      customVenue: "Provide custom venue name",
      date: "Booking Date & Schedule",
      startTime: "Start Time",
      endTime: "End Time (Return time)",
      remarks: "Teacher Remarks / Notes",
      submit: "Submit Application",
      submitting: "Broadcasting and archiving request...",
      
      // Validation warnings
      errMax2Hours: "🛑 Hard limit: Single booking duration cannot exceed 2 hours!",
      errDeadline: "🛑 Hard limit: All venues must be returned strictly by 17:30!",
      errPastDate: "🛑 Booking date cannot be in the past!",
      errRequired: "Please complete all mandatory fields!",
      errTimeOrder: "Start time must be earlier than return time!",
      successMsg: "🎉 Application posted! Status set to 'Pending Review'.",
      
      // Venues
      v_culture: "Chinese Culture Room",
      v_classroom: "Classrooms (Specify Room)",
      v_hall: "Assembly Hall (Auditorium)",
      v_basketball: "Outdoor Basketball Court",
      v_football: "Outdoor Football Court",
      v_multipurpose: "Multi-purpose Activity Room",
      v_steam: "STEAM ROOM",
      v_music: "Music Room",
      v_library: "Library",
      v_sci: "Science Lab",
      v_bio: "Biology Lab",
      v_chem: "Chemistry Lab",
      v_geo: "Geography ROOM",
      v_comp: "Computer Room",
      v_oasis: "Xin She / Oasis",
      v_other: "Other (Custom description)",

      // Status
      pending: "Pending Review",
      approved: "Approved",
      rejected: "Rejected",
      approveBtn: "Approve Booking",
      rejectBtn: "Reject Request",
      deleteBtn: "Delete",
      actionRemarks: "Audit opinion/Remarks (Optional)",
      empty: "No booking reservations found"
    }
  }[language];

  // Forms state
  const [applicantName, setApplicantName] = useState(currentUser.name || "");
  const [applicantClass, setApplicantClass] = useState(currentUser.class || "");
  const [applicantStudentId, setApplicantStudentId] = useState(currentUser.studentId || "");
  const [selectedVenue, setSelectedVenue] = useState("中華文化室");
  const [roomNumber, setRoomNumber] = useState("");
  const [customVenueText, setCustomVenueText] = useState("");
  const [bookingDate, setBookingDate] = useState("");
  const [startTime, setStartTime] = useState("14:00");
  const [endTime, setEndTime] = useState("15:30");
  
  // Feedback state
  const [formError, setFormError] = useState("");
  const [serverFeedback, setServerFeedback] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [auditRemarks, setAuditRemarks] = useState<{ [bookingId: string]: string }>({});

  const VENUE_OPTIONS = [
    { value: "中華文化室", label: t.v_culture },
    { value: "各級班房", label: t.v_classroom },
    { value: "禮堂", label: t.v_hall },
    { value: "室外籃球場", label: t.v_basketball },
    { value: "室外足球場", label: t.v_football },
    { value: "多用途活動室", label: t.v_multipurpose },
    { value: "STEAM ROOM", label: t.v_steam },
    { value: "音樂室", label: t.v_music },
    { value: "圖書館", label: t.v_library },
    { value: "Science Lab", label: t.v_sci },
    { value: "Biology Lab", label: t.v_bio },
    { value: "Chemistry Lab", label: t.v_chem },
    { value: "Geography ROOM", label: t.v_geo },
    { value: "Computer Room", label: t.v_comp },
    { value: "心舍", label: t.v_oasis },
    { value: "其他", label: t.v_other },
  ];

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");
    setServerFeedback("");

    if (!applicantName.trim() || !applicantClass.trim() || !applicantStudentId.trim() || !bookingDate || !startTime || !endTime) {
      setFormError(t.errRequired);
      return;
    }

    // Hard verification rule 1 & 2
    // Calc durations
    const [startH, startM] = startTime.split(":").map(Number);
    const [endH, endM] = endTime.split(":").map(Number);
    const totalMinutes = (endH * 60 + endM) - (startH * 60 + startM);

    if (totalMinutes <= 0) {
      setFormError(t.errTimeOrder);
      return;
    }

    // Duration limit: 2 hours (120 minutes)
    if (totalMinutes > 120) {
      setFormError(t.errMax2Hours);
      return;
    }

    // Must be returned strictly before 17:30
    const limitMinutes = 17 * 60 + 30; // 1050 minutes
    const endMinutes = endH * 60 + endM;
    if (endMinutes > limitMinutes) {
      setFormError(t.errDeadline);
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await onCreateBooking({
        applicantName,
        applicantClass,
        applicantStudentId,
        venue: selectedVenue,
        roomNumber: selectedVenue === "各級班房" ? roomNumber : undefined,
        customVenueText: selectedVenue === "其他" ? customVenueText : undefined,
        date: bookingDate,
        startTime,
        endTime
      });

      if (response.success) {
        setServerFeedback(t.successMsg);
        // Clear local variables except applicant credentials
        setRoomNumber("");
        setCustomVenueText("");
        setBookingDate("");
      } else {
        setFormError(response.error || "傳輸失敗，請核對。");
      }
    } catch (err) {
      setFormError("連線異常，請稍後再試。");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleAuditRemarkChange = (id: string, text: string) => {
    setAuditRemarks({
      ...auditRemarks,
      [id]: text
    });
  };

  // Filter lists based on role
  // Students only see their own bookings, teachers see all
  const filteredBookings = currentUser.role === "teacher" 
    ? bookings 
    : bookings.filter(b => b.applicantStudentId === currentUser.studentId);

  return (
    <div className="space-y-6">
      {/* HEADER BAR */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-900 to-indigo-950 p-6 text-white shadow-xl">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <Building2 className="w-40 h-40" />
        </div>
        
        <div className="relative z-10 max-w-2xl space-y-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 text-[10px] uppercase font-black tracking-widest bg-emerald-500/25 text-emerald-300 rounded-full border border-emerald-500/20 leading-none">
            🏫 安柱綜合行政
          </span>
          <h1 className="font-display font-semibold text-lg md:text-xl tracking-tight leading-none text-white">
            {t.title}
          </h1>
          <p className="text-[11px] text-slate-300 font-sans leading-relaxed">
            {t.subtitle}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* VIEW 1: CREATION FORM (Left side) */}
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-4">
            <h2 className="font-display font-semibold text-sm text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Building2 className="w-5 h-5 text-blue-600" />
              <span>{t.applyTitle}</span>
            </h2>

            <form onSubmit={handleBookingSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 mb-1">{t.name}</label>
                  <input
                    type="text"
                    required
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-blue-600 outline-none font-bold text-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 mb-1">{t.class}</label>
                  <input
                    type="text"
                    required
                    value={applicantClass}
                    onChange={(e) => setApplicantClass(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-blue-600 outline-none font-bold text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 mb-1">{t.studentId}</label>
                <input
                  type="text"
                  required
                  value={applicantStudentId}
                  onChange={(e) => setApplicantStudentId(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-blue-600 outline-none font-bold text-slate-800 dark:text-slate-100"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 mb-1">{t.venueSelect}</label>
                <select
                  value={selectedVenue}
                  onChange={(e) => setSelectedVenue(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-blue-600 outline-none font-bold text-slate-800 dark:text-slate-100"
                >
                  {VENUE_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>

              {selectedVenue === "各級班房" && (
                <div className="animate-fade-in bg-blue-50/40 border border-blue-100 p-3 rounded-2xl">
                  <label className="block text-[10px] font-black text-blue-900 mb-1">{t.roomNum} *</label>
                  <input
                    type="text"
                    required={selectedVenue === "各級班房"}
                    placeholder="例如: 504 課室"
                    value={roomNumber}
                    onChange={(e) => setRoomNumber(e.target.value)}
                    className="w-full bg-white border border-blue-200 rounded-lg px-2.5 py-1 text-xs outline-none font-bold text-gray-800"
                  />
                </div>
              )}

              {selectedVenue === "其他" && (
                <div className="animate-fade-in bg-blue-50/40 border border-blue-100 p-3 rounded-2xl">
                  <label className="block text-[10px] font-black text-blue-900 mb-1">{t.customVenue} *</label>
                  <input
                    type="text"
                    required={selectedVenue === "其他"}
                    placeholder="例如: 禮堂側翼校園角"
                    value={customVenueText}
                    onChange={(e) => setCustomVenueText(e.target.value)}
                    className="w-full bg-white border border-blue-200 rounded-lg px-2.5 py-1 text-xs outline-none font-bold text-gray-800"
                  />
                </div>
              )}

              <div>
                <label className="block text-[10px] font-bold text-gray-500 mb-1">{t.date}</label>
                <input
                  type="date"
                  required
                  value={bookingDate}
                  onChange={(e) => setBookingDate(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-blue-600 outline-none font-bold text-slate-800 dark:text-slate-100"
                />
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 mb-1">{t.startTime}</label>
                  <input
                    type="time"
                    required
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-blue-600 outline-none font-bold text-slate-800 dark:text-slate-100"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-gray-500 mb-1">{t.endTime}</label>
                  <input
                    type="time"
                    required
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-blue-600 outline-none font-bold text-slate-800 dark:text-slate-100"
                  />
                </div>
              </div>

              {formError && (
                <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded-xl font-bold flex items-center gap-1.5 animate-pulse text-[10px] leading-relaxed">
                  <AlertCircle className="w-4.5 h-4.5 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {serverFeedback && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl font-bold text-[10px] leading-relaxed animate-fade-in">
                  <span>{serverFeedback}</span>
                </div>
              )}

              {/* Booking constraints quick alerts */}
              <div className="p-3 rounded-2xl bg-amber-50/50 border border-amber-200 text-[10px] dark:bg-slate-800 dark:border-amber-800 text-amber-800 dark:text-amber-400 font-medium space-y-1">
                <span className="font-extrabold uppercase tracking-wider block">⚠️ 安柱校規守則及時間硬性限制：</span>
                <p>1. 每次預配租借最長時段不允許超過 <strong className="font-black">2小時</strong>。</p>
                <p>2. 所有場地均必須在當日下午 <strong className="font-black">17:30</strong> 前交還結案。</p>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-40 text-white font-bold rounded-xl shadow cursor-pointer transition flex items-center justify-center gap-1.5"
              >
                <span>{isSubmitting ? t.submitting : t.submit}</span>
              </button>
            </form>
          </div>
        </div>

        {/* VIEW 2: BOOKING LOGS & AUDIT PANEL (Right side, spans 2 cols) */}
        <div className="lg:col-span-2 space-y-4">
          {/* TEACHER ADMING AUDIT VIEW */}
          {currentUser.role === "teacher" && (
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-4">
              <span className="text-[10px] bg-yellow-100 text-yellow-950 px-2 py-0.5 rounded font-black uppercase inline-block font-mono tracking-wider">
                {t.facultyPanel}
              </span>
              <h2 className="font-display font-semibold text-sm text-slate-800 dark:text-slate-100">
                {t.allBookings}
              </h2>

              <div className="space-y-3 max-h-[440px] overflow-y-auto pr-1">
                {bookings.length === 0 ? (
                  <p className="text-slate-400 font-black text-center text-xs py-10 font-mono italic">{t.empty}</p>
                ) : (
                  bookings.map((booking) => {
                    const durationInMin = (() => {
                      const [sh, sm] = booking.startTime.split(":").map(Number);
                      const [eh, em] = booking.endTime.split(":").map(Number);
                      return (eh * 60 + em) - (sh * 60 + sm);
                    })();

                    return (
                      <div 
                        key={"aud_" + booking.id} 
                        className={`p-4 border rounded-2xl flex flex-col md:flex-row justify-between md:items-center gap-3.5 transition ${
                          booking.status === "pending" 
                            ? "bg-amber-50/25 border-amber-205" 
                            : booking.status === "approved"
                            ? "bg-emerald-50/20 border-emerald-110"
                            : "bg-red-50/15 border-red-110"
                        }`}
                      >
                        <div className="space-y-1.5 flex-1 min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[10px] font-black uppercase text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded font-mono">
                              #{booking.id.slice(-5)}
                            </span>
                            <span className="font-bold text-xs text-slate-800 dark:text-slate-100">
                              {booking.venue === "各級班房" ? `各級班房 (${booking.roomNumber})` : booking.venue === "其他" ? `其他 (${booking.customVenueText})` : booking.venue}
                            </span>
                            
                            {booking.status === "pending" && (
                              <span className="text-[9px] bg-yellow-100 text-yellow-800 px-1.5 py-0.5 rounded font-black uppercase font-mono">
                                {t.pending}
                              </span>
                            )}
                            {booking.status === "approved" && (
                              <span className="text-[9px] bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-black uppercase font-mono">
                                {t.approved}
                              </span>
                            )}
                            {booking.status === "rejected" && (
                              <span className="text-[9px] bg-red-100 text-red-800 px-1.5 py-0.5 rounded font-black uppercase font-mono">
                                {t.rejected}
                              </span>
                            )}
                          </div>

                          <p className="text-[10px] text-slate-400 font-medium">
                            申請人：<span className="text-slate-700 dark:text-slate-300 font-extrabold">{booking.applicantName}</span> ({booking.applicantClass}) • 學號:{booking.applicantStudentId}
                          </p>

                          <div className="flex items-center gap-3 text-[10px] text-slate-500 bg-slate-50 dark:bg-slate-800 p-2 rounded-xl border border-slate-100 dark:border-slate-700 w-fit">
                            <span className="flex items-center gap-1">
                              <Calendar className="w-3.5 h-3.5 text-blue-600" />
                              <strong className="font-extrabold font-mono">{booking.date}</strong>
                            </span>
                            <span className="flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5 text-blue-600" />
                              <strong className="font-extrabold font-mono">{booking.startTime} - {booking.endTime}</strong>
                              <span>({durationInMin} 分鐘)</span>
                            </span>
                          </div>

                          {booking.teacherRemarks && (
                            <div className="text-[10px] bg-slate-100/60 dark:bg-slate-800 p-2 rounded-xl text-slate-600 dark:text-slate-300 leading-normal border border-slate-200/50">
                              ✒️ <span className="font-bold">教師備註：</span>{booking.teacherRemarks}
                            </div>
                          )}
                        </div>

                        {booking.status === "pending" && (
                          <div className="space-y-2 shrink-0 md:w-44">
                            <input
                              type="text"
                              value={auditRemarks[booking.id] || ""}
                              onChange={(e) => handleAuditRemarkChange(booking.id, e.target.value)}
                              placeholder={t.actionRemarks}
                              className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-2.5 py-1 text-[10px] outline-none"
                            />
                            <div className="flex gap-1.5">
                              <button
                                onClick={() => onApproveBooking(booking.id, auditRemarks[booking.id] || "")}
                                className="flex-1 py-1 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] rounded-lg shadow-xs cursor-pointer"
                              >
                                {t.approveBtn}
                              </button>
                              <button
                                onClick={() => onRejectBooking(booking.id, auditRemarks[booking.id] || "")}
                                className="flex-1 py-1 bg-red-600 hover:bg-red-700 text-white font-bold text-[10px] rounded-lg shadow-xs cursor-pointer"
                              >
                                {t.rejectBtn}
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}

          {/* BASIC LIST (Visible to all students showing history) */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-5 shadow-sm space-y-4">
            <h2 className="font-display font-semibold text-sm text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Calendar className="w-5 h-5 text-indigo-600" />
              <span>{t.myBookings}</span>
            </h2>

            <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
              {filteredBookings.length === 0 ? (
                <p className="text-slate-400 font-black text-center text-xs py-10 font-mono italic">{t.empty}</p>
              ) : (
                filteredBookings.map((booking) => {
                  const durationInMin = (() => {
                    const [sh, sm] = booking.startTime.split(":").map(Number);
                    const [eh, em] = booking.endTime.split(":").map(Number);
                    return (eh * 60 + em) - (sh * 60 + sm);
                  })();

                  return (
                    <div 
                      key={"stu_bk_" + booking.id} 
                      className={`p-4 border rounded-2xl flex flex-col md:flex-row justify-between md:items-center gap-3 transition ${
                        booking.status === "pending" 
                          ? "bg-amber-50/20 border-amber-200/60" 
                          : booking.status === "approved"
                          ? "bg-emerald-50/20 border-emerald-200/60 text-emerald-950"
                          : "bg-red-50/10 border-red-200/60"
                      }`}
                    >
                      <div className="space-y-1.5 flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[10px] font-black uppercase text-slate-400 bg-slate-105 px-1 rounded font-mono">
                            ID: #{booking.id.slice(-5)}
                          </span>
                          <span className="font-bold text-xs text-slate-800 dark:text-slate-100">
                            {booking.venue === "各級班房" ? `各級班房 (${booking.roomNumber || '未填房號'})` : booking.venue === "其他" ? `其他 (${booking.customVenueText || '自訂其他'})` : booking.venue}
                          </span>
                          
                          {booking.status === "pending" && (
                            <span className="text-[8.5px] bg-yellow-100 text-yellow-850 px-1.5 py-0.5 rounded font-black uppercase font-mono">
                              {t.pending}
                            </span>
                          )}
                          {booking.status === "approved" && (
                            <span className="text-[8.5px] bg-emerald-100 text-emerald-900 px-1.5 py-0.5 rounded font-black uppercase font-mono flex items-center gap-1 animate-pulse">
                              <CheckCircle className="w-3 h-3 text-emerald-600" />
                              <span>{t.approved}</span>
                            </span>
                          )}
                          {booking.status === "rejected" && (
                            <span className="text-[8.5px] bg-red-100 text-red-900 px-1.5 py-0.5 rounded font-black uppercase font-mono flex items-center gap-1">
                              <XCircle className="w-3 h-3 text-red-600" />
                              <span>{t.rejected}</span>
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-3 text-[10px] text-slate-500 focus:outline-none">
                          <span className="flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-slate-400" />
                            <strong className="font-extrabold font-mono">{booking.date}</strong>
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-slate-400" />
                            <strong className="font-extrabold font-mono">{booking.startTime} - {booking.endTime}</strong>
                            <span>({durationInMin} 分鐘)</span>
                          </span>
                        </div>

                        {booking.teacherRemarks && (
                          <div className="text-[10px] bg-slate-100 dark:bg-slate-800/80 p-2 rounded-xl text-slate-600 dark:text-slate-300 leading-normal border border-slate-200/50">
                            ✒️ <span className="font-bold">教師批覆備註：</span>{booking.teacherRemarks}
                          </div>
                        )}
                      </div>

                      {/* Students can withdraw/delete the pending booking */}
                      {onDeleteBooking && booking.status === "pending" && (
                        <button
                          onClick={() => onDeleteBooking(booking.id)}
                          className="p-2 bg-slate-100 hover:bg-red-50 hover:text-red-700 text-slate-400 rounded-xl transition cursor-pointer self-end md:self-center"
                          title={t.deleteBtn}
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
