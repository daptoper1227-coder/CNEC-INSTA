/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Inbox, 
  Send as SendIcon, 
  FileText, 
  Search, 
  Trash2, 
  Plus, 
  MailOpen, 
  Mail, 
  CheckCircle2, 
  CornerUpRight,
  ArrowLeft
} from "lucide-react";
import { Email, User } from "../types";

const MOCK_COWORKERS = [
  { email: "wong_ms@cneccc.edu.hk", name: "Ms. Wong (英文科主任)" },
  { email: "chan_mr@cneccc.edu.hk", name: "Mr. Chan (電腦及STEM老師)" },
  { email: "alex_student@cneccc.edu.hk", name: "Alex (學生會代表)" },
  { email: "chloe_student@cneccc.edu.hk", name: "Chloe (六班DSE考生)" },
  { email: "admin@cneccc.edu.hk", name: "安柱校務處通告處" },
  { email: "principal@cneccc.edu.hk", name: "Dr. Chim (安柱校長室)" }
];

interface EmailViewProps {
  emails: Email[];
  currentUser: User;
  onSendEmail: (toEmail: string, subject: string, body: string) => void;
  onReadEmail: (id: string) => void;
}

export default function EmailView({
  emails,
  currentUser,
  onSendEmail,
  onReadEmail
}: EmailViewProps) {
  const [folder, setFolder] = useState<"inbox" | "sent">("inbox");
  const [selectedMailId, setSelectedMailId] = useState<string | null>(null);
  
  // New mail composer
  const [showComposer, setShowComposer] = useState(false);
  const [searchRecipient, setSearchRecipient] = useState("");
  const [mailTo, setMailTo] = useState(MOCK_COWORKERS[0].email);
  const [mailSubject, setMailSubject] = useState("");
  const [mailBody, setMailBody] = useState("");

  const filteredMails = emails.filter((email) => {
    if (folder === "inbox") {
      return email.toEmail.toLowerCase() === currentUser.email.toLowerCase();
    } else {
      return email.fromEmail.toLowerCase() === currentUser.email.toLowerCase();
    }
  });

  const selectedMail = emails.find((e) => e.id === selectedMailId);

  const handleSelectMail = (mail: Email) => {
    setSelectedMailId(mail.id);
    if (!mail.isRead && folder === "inbox") {
      onReadEmail(mail.id);
    }
  };

  const handleSendSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mailTo || !mailSubject.trim() || !mailBody.trim()) return;

    onSendEmail(mailTo, mailSubject, mailBody);
    
    // Clear
    setMailSubject("");
    setMailBody("");
    setShowComposer(false);
    setSelectedMailId(null);
    setFolder("sent"); // Go to sent to see outgoing
  };

  return (
    <div id="school-email-system" className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden h-[78vh] flex">
      
      {/* 1. Left Email Sidebar Menu */}
      <div className="w-60 border-r border-gray-100 bg-slate-50 p-4 flex flex-col justify-between">
        <div>
          <button 
            id="btn-compose-email"
            onClick={() => {
              setShowComposer(true);
              setSelectedMailId(null);
            }}
            className="w-full py-2.5 px-4 bg-school-green-700 hover:bg-school-green-800 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow transition hover:scale-[1.01] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>撰寫新郵件</span>
          </button>

          <div className="mt-6 space-y-1">
            <button
              onClick={() => {
                setFolder("inbox");
                setSelectedMailId(null);
                setShowComposer(false);
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold ${
                folder === "inbox" && !showComposer
                  ? "bg-white text-school-green-700 shadow-sm border border-slate-100"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              <Inbox className="w-4 h-4" />
              <span className="flex-1 text-left">收件箱 (Inbox)</span>
              <span className="bg-school-green-100 text-school-green-700 px-1.5 py-0.5 rounded-[5px] text-[8px] font-bold">
                {emails.filter(e => e.toEmail.toLowerCase() === currentUser.email.toLowerCase() && !e.isRead).length}
              </span>
            </button>

            <button
              onClick={() => {
                setFolder("sent");
                setSelectedMailId(null);
                setShowComposer(false);
              }}
              className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold ${
                folder === "sent" && !showComposer
                  ? "bg-white text-school-green-700 shadow-sm border border-slate-100"
                  : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              <SendIcon className="w-4 h-4" />
              <span className="flex-1 text-left">寄件箱 (Sent)</span>
            </button>
          </div>
        </div>

        {/* Directory Card */}
        <div className="bg-school-green-50 p-3 rounded-xl border border-school-green-100 text-[10px]">
          <h4 className="font-bold text-school-green-950 mb-1 flex items-center gap-1">
            <span>🏫 安柱電子通訊協定</span>
          </h4>
          <p className="text-gray-500 leading-3">安柱校園電郵已加密，限向本校教職員與註冊學生收發。嚴禁發送推廣廣告。</p>
        </div>
      </div>

      {/* 2. Middle Mail List */}
      <div className="w-80 border-r border-gray-100 flex flex-col">
        <div className="p-3 border-b border-gray-100 bg-slate-50/50 flex items-center gap-2">
          <Search className="w-3.5 h-3.5 text-gray-400" />
          <input 
            type="text" 
            placeholder="搜索郵件、主旨或寄件人..."
            className="bg-transparent border-none text-xs w-full focus:outline-none placeholder-gray-400 font-medium"
          />
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-gray-50">
          {filteredMails.map((mail) => {
            const isSelected = selectedMailId === mail.id;
            const headingToShow = folder === "inbox" ? mail.fromName : `收件人: ${mail.toEmail.split("@")[0]}`;
            
            return (
              <button
                key={mail.id}
                id={`mail-item-${mail.id}`}
                onClick={() => {
                  setShowComposer(false);
                  handleSelectMail(mail);
                }}
                className={`w-full p-4 text-left transition ${
                  isSelected 
                    ? "bg-school-green-50/80 border-l-4 border-school-green-700" 
                    : "hover:bg-slate-50"
                } ${folder === "inbox" && !mail.isRead ? "font-bold" : ""}`}
              >
                <div className="flex justify-between items-start mb-1 gap-2">
                  <span className="text-xs text-gray-800 truncate">{headingToShow}</span>
                  <span className="text-[9px] text-gray-400 shrink-0">
                    {new Date(mail.createdAt).toLocaleDateString("zh-HK", { month: "numeric", day: "numeric" })}
                  </span>
                </div>
                
                <h4 className="text-xs text-slate-800 mb-1 truncate leading-4 font-semibold flex items-center gap-2">
                  {folder === "inbox" && !mail.isRead && (
                    <span className="w-1.5 h-1.5 rounded-full bg-red-400 shrink-0" />
                  )}
                  <span>{mail.subject}</span>
                </h4>
                
                <p className="text-[10px] text-gray-400 truncate leading-3 font-normal">
                  {mail.body}
                </p>
              </button>
            );
          })}

          {filteredMails.length === 0 && (
            <div className="py-12 text-center text-xs text-gray-400 italic">
              🍃 此文件夾暫無任何安柱郵件。
            </div>
          )}
        </div>
      </div>

      {/* 3. Right Panel (Mail Content or Composer) */}
      <div className="flex-1 bg-slate-50/30 flex flex-col">
        {showComposer ? (
          /* WRITE NEW MAIL COMPOSER */
          <form onSubmit={handleSendSubmit} className="p-6 bg-white h-full flex flex-col justify-between">
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-gray-100">
                <h2 className="font-display font-bold text-base text-school-green-950">撰寫安柱校園新郵件</h2>
                <button 
                  type="button" 
                  onClick={() => setShowComposer(false)}
                  className="text-xs text-gray-400 hover:text-gray-600 underline font-mono cursor-pointer"
                >
                  取消
                </button>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 mr-2 uppercase tracking-wider mb-1">收件人地址 (Recipient Email)</label>
                <select
                  value={mailTo}
                  onChange={(e) => setMailTo(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-school-green-700 focus:bg-white focus:outline-none font-medium"
                >
                  {MOCK_COWORKERS.map((coworker) => (
                    <option key={coworker.email} value={coworker.email}>
                      {coworker.name} ({coworker.email})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">郵件主旨 (Subject)</label>
                <input
                  type="text"
                  required
                  placeholder="請輸入極簡而明確的主旨..."
                  value={mailSubject}
                  onChange={(e) => setMailSubject(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-3 py-2 text-xs focus:ring-1 focus:ring-school-green-700 focus:bg-white focus:outline-none font-semibold"
                />
              </div>

              <div className="flex-1">
                <label className="block text-[10px] font-bold text-gray-400 uppercase tracking-wider mb-1">郵件正文 (Body Content)</label>
                <textarea
                  required
                  rows={10}
                  placeholder="敬啟者：

請在此輸入電郵具體細節內容。此電郵將發送給本校指定的教職員或學生，對方可在校園網上實時查收。

此致
安柱校園網用戶 "
                  value={mailBody}
                  onChange={(e) => setMailBody(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 text-xs focus:ring-1 focus:ring-school-green-700 focus:bg-white focus:outline-none font-medium leading-relaxed"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-gray-100 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setShowComposer(false)}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-gray-600 rounded-xl font-bold text-xs"
              >
                放棄
              </button>
              <button
                type="submit"
                id="btn-send-email-submit"
                className="px-5 py-2 bg-school-green-700 hover:bg-school-green-800 text-white rounded-xl font-bold text-xs shadow flex items-center gap-1.5 cursor-pointer"
              >
                <SendIcon className="w-3.5 h-3.5" />
                <span>立即發送郵件</span>
              </button>
            </div>
          </form>
        ) : selectedMail ? (
          /* READ SELECTED EMAIL PANEL */
          <div className="p-6 bg-white h-full flex flex-col justify-between overflow-y-auto">
            <div className="space-y-4">
              <div className="pb-4 border-b border-gray-100">
                <div className="flex justify-between items-start gap-3">
                  <h2 className="text-base font-bold text-gray-900 leading-normal font-display">
                    {selectedMail.subject}
                  </h2>
                  <span className="text-[10px] bg-school-green-100 text-school-green-700 font-mono px-2 py-0.5 rounded-[5px]">
                    ANJU_MAILPR
                  </span>
                </div>
                
                <div className="mt-3 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-slate-200 text-xs font-bold font-display flex items-center justify-center text-slate-700 leading-none">
                      {selectedMail.fromName.substring(0, 2)}
                    </div>
                    <div>
                      <p className="text-xs font-bold text-gray-800">{selectedMail.fromName}</p>
                      <p className="text-[10px] text-gray-500">
                        {"寄自 <" + selectedMail.fromEmail + ">  致 <" + selectedMail.toEmail + ">"}
                      </p>
                    </div>
                  </div>
                  
                  <span className="text-[10px] text-gray-400">
                    {new Date(selectedMail.createdAt).toLocaleString("zh-HK")}
                  </span>
                </div>
              </div>

              {/* Body */}
              <div className="text-xs text-gray-700 leading-relaxed whitespace-pre-wrap font-medium py-2">
                {selectedMail.body}
              </div>
            </div>

            {/* Quick action replying simulated */}
            <div className="mt-8 pt-4 border-t border-gray-100 flex justify-between items-center bg-slate-50/50 p-2.5 rounded-xl">
              <p className="text-[10px] text-gray-400">
                此信已標記為安全，來自安柱中學經認證的教研系統專線。
              </p>
              <button
                onClick={() => {
                  setMailTo(selectedMail.fromEmail);
                  setMailSubject(`回覆: ${selectedMail.subject}`);
                  setMailBody(`\n\n------------------\n於 ${new Date(selectedMail.createdAt).toLocaleDateString()}，${selectedMail.fromName} 寫道:\n> ${selectedMail.body.substring(0, 100)}...`);
                  setShowComposer(true);
                }}
                className="px-3.5 py-1.5 border border-school-green-700 hover:bg-school-green-50 text-school-green-700 font-bold text-[11px] rounded-lg transition flex items-center gap-1 cursor-pointer"
              >
                <CornerUpRight className="w-3.5 h-3.5" />
                <span>快捷回覆</span>
              </button>
            </div>
          </div>
        ) : (
          /* NO MAIL SELECTED LANDING */
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-gray-400">
            <Mail className="w-12 h-12 text-gray-200 mb-3" />
            <h3 className="font-semibold text-xs text-gray-600">安柱校園電子郵箱</h3>
            <p className="text-[10px] text-gray-400 max-w-xs mt-1 leading-4">
              請從左側點擊郵件直接查收，或點擊「撰寫新郵件」下發教學通告和討論組留言。
            </p>
          </div>
        )}
      </div>

    </div>
  );
}
