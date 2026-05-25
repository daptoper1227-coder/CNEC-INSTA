/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  BookOpen, 
  Calendar, 
  Clock, 
  UploadCloud, 
  CheckCircle2, 
  AlertTriangle, 
  Plus, 
  X, 
  ClipboardList, 
  FileText, 
  User, 
  MessageSquare,
  Award,
  Upload
} from "lucide-react";
import { Homework, Submission, User as UserType } from "../types";

const SUBJECTS_LIST = ["中文科", "英文科 (English)", "數學及延伸單元", "通識及公民教育", "生物與物理科", "電腦及STEM", "體育與視覺藝術"];

interface HomeworkViewProps {
  homework: Homework[];
  submissions: Submission[];
  currentUser: UserType;
  onCreateHomework: (title: string, subject: string, description: string, deadline: string, googleDocTemplateUrl?: string, googleDocTemplateName?: string) => void;
  onSubmitHomework: (homeworkId: string, fileName: string, fileSize: string, cloudDocUrl?: string, cloudDocName?: string) => void;
  onGradeSubmission: (submissionId: string, grade: string, feedback: string) => void;
}

export default function HomeworkView({
  homework,
  submissions,
  currentUser,
  onCreateHomework,
  onSubmitHomework,
  onGradeSubmission
}: HomeworkViewProps) {
  const isTeacher = currentUser.role === "teacher";

  // Create homework launcher modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [hwTitle, setHwTitle] = useState("");
  const [hwSubject, setHwSubject] = useState(SUBJECTS_LIST[0]);
  const [hwDescription, setHwDescription] = useState("");
  const [hwDeadline, setHwDeadline] = useState("");
  const [googleDocTemplateUrl, setGoogleDocTemplateUrl] = useState("");
  const [googleDocTemplateName, setGoogleDocTemplateName] = useState("");

  // Student upload states
  const [activeHwToSubmit, setActiveHwToSubmit] = useState<Homework | null>(null);
  const [dragActive, setDragActive] = useState(false);
  const [manualFileName, setManualFileName] = useState("");
  const [cloudDocUrl, setCloudDocUrl] = useState("");
  const [cloudDocName, setCloudDocName] = useState("");

  // Teacher grading states
  const [selectedSubmissionToGrade, setSelectedSubmissionToGrade] = useState<Submission | null>(null);
  const [gradeValue, setGradeValue] = useState("A");
  const [feedbackValue, setFeedbackValue] = useState("");

  const handleCreateHw = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hwTitle.trim() || !hwDeadline) return;
    const finalDeadlineIso = new Date(hwDeadline).toISOString();
    onCreateHomework(
      hwTitle, 
      hwSubject, 
      hwDescription, 
      finalDeadlineIso,
      googleDocTemplateUrl.trim() || undefined,
      googleDocTemplateName.trim() || undefined
    );
    
    // reset
    setHwTitle("");
    setHwDescription("");
    setHwDeadline("");
    setGoogleDocTemplateUrl("");
    setGoogleDocTemplateName("");
    setShowCreateModal(false);
  };

  const handleStudentSubmit = () => {
    if (!activeHwToSubmit) return;
    
    if (cloudDocUrl.trim()) {
      // For cloud document submissions, manual file name is generated if empty
      const finalName = cloudDocName.trim() || "雲端 Google Drive 課業 document.lnk";
      onSubmitHomework(
        activeHwToSubmit.id, 
        finalName, 
        "15 KB", 
        cloudDocUrl.trim(),
        cloudDocName.trim() || undefined
      );
    } else {
      if (!manualFileName) return;
      const randSize = Math.floor(50 + Math.random() * 200) + " KB";
      onSubmitHomework(activeHwToSubmit.id, manualFileName, randSize);
    }
    
    setManualFileName("");
    setCloudDocUrl("");
    setCloudDocName("");
    setActiveHwToSubmit(null);
  };

  const handleTeacherGrade = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSubmissionToGrade) return;
    onGradeSubmission(selectedSubmissionToGrade.id, gradeValue, feedbackValue);
    
    setGradeValue("A");
    setFeedbackValue("");
    setSelectedSubmissionToGrade(null);
  };

  // Helper function to see remaining due hours or color classes
  const getDeadlineStyle = (deadlineIso: string) => {
    const hoursRemaining = (new Date(deadlineIso).getTime() - Date.now()) / (1000 * 3600);
    if (hoursRemaining < 0) {
      return { text: "已截止 Submission Closed", badgeClass: "bg-red-100 text-red-700 border-red-200" };
    } else if (hoursRemaining < 24) {
      return { text: `極度緊急! 剩餘少於 ${Math.ceil(hoursRemaining)} 小時`, badgeClass: "bg-red-500 text-white animate-pulse" };
    } else if (hoursRemaining < 72) {
      return { text: `剩餘約 ${Math.ceil(hoursRemaining / 24)} 天`, badgeClass: "bg-amber-100 text-amber-800 border-amber-200" };
    } else {
      return { text: `剩餘 ${Math.ceil(hoursRemaining / 24)} 天`, badgeClass: "bg-green-100 text-green-700 border-green-200" };
    }
  };

  return (
    <div id="homework-central" className="space-y-6">
      
      {/* HEADER BANNER WITH SWITCH MODE CONTEXT NOTIFICATION */}
      <div className="bg-gradient-to-r from-school-green-950 to-school-green-800 rounded-3xl p-6 text-white shadow-md relative overflow-hidden">
        <div className="absolute right-0 bottom-0 translate-y-4 translate-x-4 opacity-10">
          <BookOpen className="w-48 h-48" />
        </div>

        <div className="relative z-10">
          <div className="flex justify-between items-start gap-3">
            <div>
              <span className="text-[10px] bg-school-gold-500 text-school-green-950 uppercase px-2 py-0.5 rounded font-bold tracking-wider">
                安柱教務綜合工作台
              </span>
              <h1 className="font-display font-bold text-xl mt-1 text-white">課業與功課上載專區 (Homework Hub)</h1>
              <p className="text-xs text-gray-200 mt-1 max-w-xl">
                提供完全無紙化的電子功課收發通道。老師可發佈科目要求，學生拖拽上載作業文件，由科任老師在線打分和覆核。
              </p>
            </div>

            {isTeacher && (
              <button
                id="btn-trigger-add-hw"
                onClick={() => setShowCreateModal(true)}
                className="px-4 py-2 bg-school-gold-500 hover:bg-school-gold-600 text-school-green-950 font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-md transition hover:scale-[1.01] cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>發佈全新功課</span>
              </button>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-white/10 flex items-center justify-between text-xs text-gray-300">
            <span>目前登錄身份：<strong>{currentUser.name}</strong> ({isTeacher ? "教職員" : "學生"})</span>
            <span className="text-[10px] bg-white/10 px-2 py-0.5 rounded font-mono">D_MODE: {isTeacher ? "TEACHER_ADMIN" : "STUDENT_VIEW"}</span>
          </div>
        </div>
      </div>

      {/* DUAL WORKSPACE VIEWS */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT COLUMN(S): ASSIGNMENT LISTS (Takes 2 columns in large screens) */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
            <h3 className="font-display font-medium text-sm text-gray-800 mb-3 flex items-center gap-2">
              <ClipboardList className="w-5 h-5 text-school-green-700" />
              <span>所有功課列表 ({homework.length})</span>
            </h3>

            <div className="divide-y divide-gray-50">
              {homework.map((hw) => {
                const dlStyle = getDeadlineStyle(hw.deadline);
                const hasSubmitted = submissions.some(s => s.homeworkId === hw.id && s.studentId === currentUser.id);
                const submissionObj = submissions.find(s => s.homeworkId === hw.id && s.studentId === currentUser.id);

                return (
                  <div key={hw.id} className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row justify-between gap-4">
                    <div className="space-y-2 max-w-md">
                      <div>
                        <span className="bg-school-green-50 text-school-green-700 font-bold text-[9px] px-2 py-0.5 rounded">
                          {hw.subject}
                        </span>
                        <h4 className="font-semibold text-xs text-gray-900 mt-1 leading-normal font-sans">
                          {hw.title}
                        </h4>
                      </div>

                       <p className="text-xs text-gray-500 leading-normal font-normal">
                        {hw.description}
                      </p>

                      {hw.googleDocTemplateUrl && (
                        <div className="p-2 rounded-xl bg-orange-50 border border-orange-100 text-[10px] text-orange-800 flex items-center gap-1.5 font-sans animate-pulse">
                          <FileText className="w-3.5 h-3.5 text-orange-500 shrink-0" />
                          <span className="font-bold">🏫 附帶 Google Docs 範本：</span>
                          <a 
                            href={hw.googleDocTemplateUrl} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="bg-white px-2 py-0.5 rounded border border-orange-200 text-blue-600 hover:underline font-extrabold flex items-center gap-0.5 scale-95"
                          >
                            <span>{hw.googleDocTemplateName || "開啟範本檔案 (View/Copy Doc)"}</span>
                            <span>↗️</span>
                          </a>
                        </div>
                      )}

                      <div className="flex flex-wrap items-center gap-2 text-[10px] text-gray-400 font-medium">
                        <span className="flex items-center gap-1">
                          <User className="w-3.5 h-3.5" />
                          <span>發佈者: {hw.teacherName}</span>
                        </span>
                        <span>•</span>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>截至: {new Date(hw.deadline).toLocaleString("zh-HK", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })}</span>
                        </span>
                      </div>
                    </div>

                    <div className="flex sm:flex-col justify-between items-end gap-2 text-right">
                      {/* Deadline Countdown banner */}
                      <span className={`px-2 py-0.5 rounded-[5px] text-[10px] font-bold border ${dlStyle.badgeClass}`}>
                        {dlStyle.text}
                      </span>

                      {/* Student submission state */}
                      {!isTeacher ? (
                        hasSubmitted ? (
                          <div className="space-y-1">
                            <span className="bg-green-50 text-green-700 font-bold text-[10px] px-2.5 py-1 rounded-lg border border-green-200 inline-flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>已提交 (Submitted)</span>
                            </span>
                            {submissionObj?.grade ? (
                              <div className="p-1.5 bg-school-gold-400 bg-opacity-10 border border-school-gold-400/20 rounded-lg text-[10px] text-school-gold-500 font-medium text-center">
                                🎖️ 成績評級: <strong className="text-xs text-orange-600 font-display font-extrabold">{submissionObj.grade}</strong>
                              </div>
                            ) : (
                              <p className="text-[9px] text-gray-400 italic">⏳ 老師批改中...</p>
                            )}
                          </div>
                        ) : (
                          <button
                            id={`btn-submit-hw-${hw.id}`}
                            onClick={() => setActiveHwToSubmit(hw)}
                            className="px-3.5 py-1.5 bg-school-green-700 hover:bg-school-green-800 text-white font-bold rounded-lg text-[10px] shadow transition cursor-pointer"
                          >
                            上載提交文件
                          </button>
                        )
                      ) : (
                        /* Teacher stats preview */
                        <span className="text-[10px] text-gray-400 italic">
                          共收到 {submissions.filter(s => s.homeworkId === hw.id).length} 期學生作業
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}

              {homework.length === 0 && (
                <div className="py-8 text-center text-xs text-gray-400 font-mono">
                  ✏️ 本週沒有發佈任何安柱新功課。
                </div>
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: DETAIL WORK AREA (SUBMISSIONS OR UPLOADER) */}
        <div>
          
          {/* TEACHER DASHBOARD VIEW: GRADE PANEL */}
          {isTeacher ? (
            <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm space-y-4">
              <h3 className="font-display font-medium text-sm text-gray-800 flex items-center gap-1.5">
                <ClipboardList className="w-5 h-5 text-school-green-700" />
                <span>待審閱作業流 ({submissions.filter(s => !s.grade).length})</span>
              </h3>

              <div className="space-y-3.5 max-h-[50vh] overflow-y-auto pr-1">
                {submissions.map((sub) => {
                  const hwObj = homework.find(h => h.id === sub.homeworkId);
                  
                  return (
                    <div key={sub.id} className="p-3 bg-slate-50 border rounded-xl space-y-2">
                      <div className="flex justify-between items-start gap-1">
                        <div>
                          <p className="text-[9px] bg-school-green-800 text-school-gold-400 inline-block px-1.5 py-0.5 rounded font-mono font-bold uppercase">
                            {sub.studentClass} 班
                          </p>
                          <h4 className="font-bold text-xs text-gray-800 mt-1">{sub.studentName}</h4>
                          <span className="text-[10px] text-gray-400 truncate block max-w-[150px]">{hwObj?.title}</span>
                        </div>
                        
                        <span className="text-[9px] text-gray-400 shrink-0">
                          {new Date(sub.submittedAt).toLocaleTimeString("zh-HK", { hour: "numeric", minute: "2-digit" })}
                        </span>
                      </div>

                      <div className="p-2 bg-white rounded-lg border flex items-center justify-between text-[11px] text-slate-700 font-mono">
                        <span className="truncate max-w-[140px] font-medium">{sub.fileName}</span>
                        <span className="text-[9px] bg-slate-100 text-gray-500 scale-90 rounded px-1">{sub.fileSize}</span>
                      </div>

                      {sub.cloudDocUrl && (
                        <div className="p-2.5 rounded-xl bg-blue-50/70 border border-blue-100 text-[10px] text-blue-900 flex flex-col gap-1">
                          <span className="font-extrabold text-blue-800 flex items-center gap-1">🌐 雲端 Google Docs / Slides 作業:</span>
                          <a 
                            href={sub.cloudDocUrl} 
                            target="_blank" 
                            rel="noopener noreferrer" 
                            className="bg-white px-2.5 py-1 rounded border border-blue-200 text-blue-600 font-black hover:underline inline-flex items-center gap-1 shadow-sm w-fit"
                          >
                            <span>開啟學生雲端文件連結</span>
                            <span>↗️</span>
                          </a>
                        </div>
                      )}

                      {sub.grade ? (
                        <div className="flex items-center gap-1.5 p-2 bg-green-50 rounded-lg text-[10px] text-green-700 font-semibold border border-green-200">
                          <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                          <span>已打分: <strong className="text-xs">{sub.grade}</strong></span>
                        </div>
                      ) : (
                        <button
                          id={`btn-grade-trigger-${sub.id}`}
                          onClick={() => {
                            setSelectedSubmissionToGrade(sub);
                            setGradeValue("A");
                            setFeedbackValue("");
                          }}
                          className="w-full py-1 bg-school-gold-500 hover:bg-school-gold-600 text-school-green-950 font-bold text-[10px] rounded-lg shadow-sm transition cursor-pointer"
                        >
                          即刻在線點評打分 (Grade)
                        </button>
                      )}
                    </div>
                  );
                })}

                {submissions.length === 0 && (
                  <p className="text-[10px] text-gray-400 italic text-center py-6 font-mono">
                    🍃 暫時沒有學生提交新課業可批改。
                  </p>
                )}
              </div>
            </div>
          ) : (
            /* STUDENT VIEW: PREVIEW OF ALREADY GRADED RESULTS */
            <div className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm space-y-4">
              <h3 className="font-display font-medium text-sm text-gray-800 flex items-center gap-1.5">
                <Award className="w-5 h-5 text-school-green-700" />
                <span>個人課業回饋欄 (Grades & Remarks)</span>
              </h3>

              <div className="space-y-3.5">
                {submissions.filter(s => s.studentId === currentUser.id && s.grade).map((sub) => {
                  const hwObj = homework.find(h => h.id === sub.homeworkId);
                  return (
                    <div key={"graded_" + sub.id} className="p-3 bg-school-green-50/40 border border-school-green-100 rounded-2xl space-y-2">
                      <div className="flex justify-between items-start">
                        <div>
                          <span className="text-[8px] bg-school-green-700 text-white font-bold px-1.5 py-0.5 rounded uppercase">
                            {hwObj?.subject}
                          </span>
                          <h4 className="font-bold text-xs text-gray-800 mt-1 leading-tight">{hwObj?.title}</h4>
                        </div>
                        
                        <div className="w-10 h-10 rounded-full bg-school-gold-400 text-school-green-950 flex items-center justify-center font-display font-extrabold text-sm border-2 border-white shadow">
                          {sub.grade}
                        </div>
                      </div>

                      <div className="p-2 bg-white rounded-xl border text-[10px] leading-3 text-slate-500 font-normal">
                        <strong>老師點評:</strong> {sub.feedback || "老師未留評語。"}
                      </div>
                    </div>
                  );
                })}

                {submissions.filter(s => s.studentId === currentUser.id && s.grade).length === 0 && (
                  <p className="text-[10px] text-gray-400 italic text-center py-8 font-mono">
                    🛎️ 尚未有已發回評級的課業。
                  </p>
                )}
              </div>
            </div>
          )}
        </div>

      </div>

      {/* MODAL: STUDENT SUBMISSION POPUP */}
      {activeHwToSubmit && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => {
                setActiveHwToSubmit(null);
                setCloudDocUrl("");
                setCloudDocName("");
                setManualFileName("");
              }}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 bg-gray-50 hover:bg-gray-100 p-1 rounded-full"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="font-display font-bold text-base text-gray-900 mb-1 leading-none">
              提交安柱科目作業
            </h2>
            <p className="text-[10px] text-gray-400 mb-4">{activeHwToSubmit.title}</p>

            <div className="space-y-4">
              
              <div 
                className={`border-2 border-dashed rounded-2xl p-6 text-center shadow-sm cursor-pointer transition ${
                  dragActive ? "border-school-green-700 bg-school-green-50" : "border-gray-200 bg-slate-50"
                }`}
                onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
                onDragLeave={() => setDragActive(false)}
                onDrop={(e) => {
                  e.preventDefault();
                  setDragActive(false);
                  if (e.dataTransfer.files?.[0]) {
                    setManualFileName(e.dataTransfer.files[0].name);
                  }
                }}
              >
                <UploadCloud className="w-10 h-10 text-gray-400 mx-auto mb-2" />
                <p className="text-xs font-semibold text-gray-700">拖放功課檔案至此，或點擊上載</p>
                <p className="text-[9px] text-gray-400 mt-0.5">限制 pdf, docx, jpeg, zip 或 pdf 格式</p>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 mb-1 uppercase tracking-wider">或手動輸入作業文件名稱</label>
                <input
                  type="text"
                  placeholder="例如: 5A_23_Alex_EngEssay.pdf"
                  value={manualFileName}
                  onChange={(e) => setManualFileName(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-school-green-700 outline-none font-medium text-gray-700"
                />
              </div>

              {/* GOOGLE DRIVE INTEGRATION FIELDS FOR STUDENTS */}
              <div className="p-3 rounded-2xl bg-blue-50/55 border border-blue-100 space-y-2">
                <span className="text-[10px] bg-blue-100 text-blue-900 px-2 py-0.5 rounded font-black uppercase inline-block">
                  🌐 提交 Google Drive / Docs 雲端連結
                </span>
                
                <div>
                  <label className="block text-[9px] font-extrabold text-blue-900 mb-0.5">Google Drive 共享檔案網址 / URL</label>
                  <input
                    type="url"
                    placeholder="https://docs.google.com/document/d/..."
                    value={cloudDocUrl}
                    onChange={(e) => setCloudDocUrl(e.target.value)}
                    className="w-full bg-white border border-blue-200 rounded-lg px-2.5 py-1 text-[10px] focus:ring-1 focus:ring-blue-500 outline-none font-medium text-gray-700"
                  />
                  <p className="text-[7.5px] text-blue-600 mt-0.5 font-sans">※ 老師收到後可點擊一鍵跳轉批改評閱</p>
                </div>

                <div>
                  <label className="block text-[9px] font-extrabold text-blue-900 mb-0.5">雲端檔案顯示名稱 (如不填將採用默認名稱)</label>
                  <input
                    type="text"
                    placeholder="例如: 5A_23_陳家豪_組建成果報告.gdoc"
                    value={cloudDocName}
                    onChange={(e) => setCloudDocName(e.target.value)}
                    className="w-full bg-white border border-blue-200 rounded-lg px-2.5 py-1 text-[10px] focus:ring-1 focus:ring-blue-500 outline-none font-medium text-gray-700"
                  />
                </div>
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  onClick={() => {
                    setActiveHwToSubmit(null);
                    setCloudDocUrl("");
                    setCloudDocName("");
                    setManualFileName("");
                  }}
                  className="flex-1 py-1.5 bg-slate-100 text-gray-600 text-xs rounded-xl"
                >
                  取消
                </button>
                <button
                  disabled={!manualFileName.trim() && !cloudDocUrl.trim()}
                  onClick={handleStudentSubmit}
                  className="flex-1 py-1.5 bg-school-green-700 hover:bg-school-green-800 disabled:opacity-40 text-white font-bold text-xs rounded-xl shadow-sm cursor-pointer"
                >
                  確認上載提交
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: TEACHER CREATE ASSIGNMENT */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <form onSubmit={handleCreateHw} className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button 
              type="button"
              onClick={() => setShowCreateModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 bg-gray-50 hover:bg-gray-100 p-1 rounded-full"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="font-display font-semibold text-base text-gray-900 mb-1">
              發佈安柱新功課課業
            </h2>
            <p className="text-[10px] text-gray-400 mb-4">
              向全班或對應學科學生指派全新學習任務，並可選附加 Google Docs/Slides 導學模板。
            </p>

            <div className="space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-gray-500 mb-1 uppercase tracking-wider">課題標題 (Homework Title)</label>
                <input
                  type="text"
                  required
                  placeholder="例如: Ch.3 閱讀報告：誠信與道德思量"
                  value={hwTitle}
                  onChange={(e) => setHwTitle(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-school-green-700 outline-none font-medium text-gray-700"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 mb-1 uppercase tracking-wider">對應學科 (Subject Category)</label>
                <select
                  value={hwSubject}
                  onChange={(e) => setHwSubject(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-school-green-700 outline-none font-bold text-gray-700"
                >
                  {SUBJECTS_LIST.map((subject) => (
                    <option key={subject} value={subject}>{subject}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 mb-1 uppercase tracking-wider">課業描述與指引 (Instructions)</label>
                <textarea
                  rows={3}
                  placeholder="請在此說明功課要求、繳交格式、或評分重點..."
                  value={hwDescription}
                  onChange={(e) => setHwDescription(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 text-xs focus:ring-1 focus:ring-school-green-700 outline-none font-medium leading-relaxed text-gray-700"
                />
              </div>

              {/* GOOGLE DRIVE INTEGRATION FIELDS FOR TEACHERS */}
              <div className="p-3 rounded-2xl bg-orange-50/50 border border-orange-100 space-y-2">
                <span className="text-[10px] bg-orange-100 text-orange-850 px-2 py-0.5 rounded font-black uppercase inline-block">
                  🏫 雲端與 Google Workspace 動態整合
                </span>
                
                <div>
                  <label className="block text-[9px] font-extrabold text-orange-900 mb-0.5">Google Docs / Slides 功課範本 URL (可選)</label>
                  <input
                    type="url"
                    placeholder="https://docs.google.com/document/d/..."
                    value={googleDocTemplateUrl}
                    onChange={(e) => setGoogleDocTemplateUrl(e.target.value)}
                    className="w-full bg-white border border-orange-200 rounded-lg px-2.5 py-1 text-[10px] focus:ring-1 focus:ring-orange-500 outline-none font-medium text-gray-700"
                  />
                  <p className="text-[8px] text-orange-600 mt-0.5">※ 學生可以直接點擊打開該連結建立專屬副本</p>
                </div>

                <div>
                  <label className="block text-[9px] font-extrabold text-orange-900 mb-0.5">範本按鈕名稱 (如：建立作文大綱副本)</label>
                  <input
                    type="text"
                    placeholder="例如: Ch.3 作文大綱大綱"
                    value={googleDocTemplateName}
                    onChange={(e) => setGoogleDocTemplateName(e.target.value)}
                    className="w-full bg-white border border-orange-200 rounded-lg px-2.5 py-1 text-[10px] focus:ring-1 focus:ring-orange-500 outline-none font-medium text-gray-700"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 mb-1 uppercase tracking-wider">截止提交時間 (Deadline Date)</label>
                <input
                  type="datetime-local"
                  required
                  value={hwDeadline}
                  onChange={(e) => setHwDeadline(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-school-green-700 outline-none font-medium text-gray-700"
                />
              </div>

              <div className="flex gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 py-1.5 bg-slate-100 text-gray-600 text-xs rounded-xl hover:bg-slate-200"
                >
                  取消
                </button>
                <button
                  type="submit"
                  className="flex-1 py-1.5 bg-school-green-700 hover:bg-school-green-800 text-white font-bold text-xs rounded-xl shadow cursor-pointer"
                >
                  發布功課 (Post)
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

      {/* MODAL: TEACHER GRADING INTERFACE */}
      {selectedSubmissionToGrade && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <form onSubmit={handleTeacherGrade} className="bg-white rounded-3xl max-w-sm w-full p-6 shadow-2xl relative">
            <button 
              type="button"
              onClick={() => setSelectedSubmissionToGrade(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 bg-gray-50 hover:bg-gray-100 p-1 rounded-full"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="font-display font-semibold text-base text-gray-900 mb-1">
              作業評審與反饋系統
            </h2>
            <p className="text-[10px] text-gray-400 mb-4">
              學生: <strong>{selectedSubmissionToGrade.studentName}</strong> ({selectedSubmissionToGrade.studentClass} 班)
            </p>

            <div className="space-y-4">
              
              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">給予學術評級 (Grade)</label>
                <select
                  value={gradeValue}
                  onChange={(e) => setGradeValue(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-school-green-700 outline-none font-bold text-orange-600"
                >
                  <option value="A+">A+ (卓越卓越)</option>
                  <option value="A">A (極優極優)</option>
                  <option value="A-">A- (傑出傑出)</option>
                  <option value="B+">B+ (良好良優)</option>
                  <option value="B">B (中等良好)</option>
                  <option value="C">C (合格及格)</option>
                  <option value="D">D (需重新提交)</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">評語反饋 (Remarks / Suggestions)</label>
                <textarea
                  rows={4}
                  required
                  placeholder="請在此輸入對作業的指導或建議..."
                  value={feedbackValue}
                  onChange={(e) => setFeedbackValue(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 text-xs focus:ring-1 focus:ring-school-green-700 outline-none font-medium leading-relaxed"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setSelectedSubmissionToGrade(null)}
                  className="flex-1 py-2 bg-slate-100 text-gray-600 text-xs rounded-xl"
                >
                  取消
                </button>
                <button
                  type="submit"
                  id="btn-submit-grade"
                  className="flex-1 py-2 bg-school-green-700 hover:bg-school-green-800 text-white font-bold text-xs rounded-xl shadow cursor-pointer"
                >
                  保存發送評語
                </button>
              </div>
            </div>
          </form>
        </div>
      )}

    </div>
  );
}
