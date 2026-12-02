"use client";
import { useState, useEffect } from "react";
const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function NotificationBell({ role }: { role: "ADMIN" | "LIBRARIAN" }) {
  const [open, setOpen] = useState(false);
  const [alerts, setAlerts] = useState<any[]>([]);

  const loadNotifications = async () => {
    const token = localStorage.getItem("rsu_token");
    if (!token) return;
    try {
      const headers = { Authorization: "Bearer " + token };
      const [recRes, bkRes] = await Promise.all([
        fetch(API + "/api/circulation/records", { headers }),
        fetch(API + "/api/books", { headers }),
      ]);
      const recData = recRes.ok ? await recRes.json() : { studentTx: [], teacherTx: [] };
      const booksData = bkRes.ok ? await bkRes.json() : [];

      const list: any[] = [];
      const now = new Date();

      const checkTxList = (txList: any[], borrowerType: string) => {
        (txList || []).forEach((tx: any) => {
          const activeItems = (tx.items || []).filter((i: any) => i.status === "BORROWED");
          if (activeItems.length === 0) return;

          const due = new Date(tx.dueDate);
          const diffMs = due.getTime() - now.getTime();
          const diffHours = diffMs / (1000 * 60 * 60);
          const name = borrowerType === "Student"
            ? (tx.student?.firstName + " " + tx.student?.lastName)
            : tx.teacher?.fullName;
          const phone = borrowerType === "Student" ? tx.student?.phone : tx.teacher?.phone;
          const copiesStr = activeItems.map((i: any) => i.copy?.accessionNumber).join(", ");

          if (diffMs < 0) {
            const daysLate = Math.max(1, Math.ceil(Math.abs(diffMs) / (1000 * 60 * 60 * 24)));
            list.push({
              id: "ov-" + tx.id,
              type: "OVERDUE",
              title: "Overdue Book (" + daysLate + "d late)",
              detail: name + " (" + borrowerType + ") • Copies: " + copiesStr,
              sub: "Due: " + due.toLocaleDateString() + (phone ? " • Tel: " + phone : ""),
              phone,
              waText: "Asc " + name + ", maktabadda Red Sea University waxay ku xusuusinaysaa in buugga (" + copiesStr + ") uu dhaafay waqtigii soo celinta (" + due.toLocaleDateString() + "). Fadlan ku soo celi sida ugu dhaqsaha badan.",
            });
          } else if (diffHours <= 48) {
            const hrsLeft = Math.max(1, Math.ceil(diffHours));
            list.push({
              id: "due-" + tx.id,
              type: "DUE_SOON",
              title: "Due Soon (" + hrsLeft + "h left)",
              detail: name + " (" + borrowerType + ") • Copies: " + copiesStr,
              sub: "Return by: " + due.toLocaleDateString() + (phone ? " • Tel: " + phone : ""),
              phone,
              waText: "Asc " + name + ", xusuusin ka timid Red Sea University Library: buugga (" + copiesStr + ") waxaa la soo celinayaa " + due.toLocaleDateString() + ".",
            });
          }
        });
      };

      checkTxList(recData.studentTx, "Student");
      checkTxList(recData.teacherTx, "Teacher");

      if (role === "ADMIN") {
        (booksData || []).forEach((b: any) => {
          const avail = (b.copies || []).filter((c: any) => c.status === "AVAILABLE").length;
          if (avail <= 1) {
            list.push({
              id: "low-" + b.id,
              type: "LOW_STOCK",
              title: avail === 0 ? "Out of Physical Copies" : "Low Physical Copies (1 left)",
              detail: b.title + " (ISBN: " + b.isbn + ")",
              sub: "Available: " + avail + " / " + (b.copies?.length || 0) + " total copies",
            });
          }
        });
      }

      setAlerts(list);
    } catch (e) {}
  };

  useEffect(() => { loadNotifications(); }, []);
  const cleanPhone = (p?: string) => (p || "").replace(/[^0-9]/g, "");

  return (
    <div className="relative">
      <button
        onClick={() => { setOpen(!open); if (!open) loadNotifications(); }}
        className="relative p-2 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 transition flex items-center gap-1.5"
        title="Smart Notifications & Alerts"
      >
        <svg className="w-5 h-5 text-[#0a4d8c]" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        {alerts.length > 0 && (
          <span className="bg-red-600 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
            {alerts.length}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white rounded-xl shadow-2xl border border-slate-200 z-50 overflow-hidden">
          <div className="bg-[#0a2540] text-white px-4 py-3 flex justify-between items-center">
            <span className="font-bold text-xs uppercase tracking-wider">Smart Alerts ({alerts.length})</span>
            <button onClick={() => setOpen(false)} className="text-slate-300 hover:text-white text-xs">Close</button>
          </div>
          <div className="max-h-96 overflow-y-auto divide-y divide-slate-100">
            {alerts.length === 0 ? (
              <div className="p-6 text-center text-xs text-slate-500">
                No overdue books, upcoming due reminders, or low stock alerts right now.
              </div>
            ) : (
              alerts.map((a) => (
                <div key={a.id} className="p-3.5 hover:bg-slate-50 space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className={
                      "text-[10px] font-bold px-2 py-0.5 rounded uppercase " +
                      (a.type === "OVERDUE" ? "bg-red-100 text-red-700" :
                       a.type === "DUE_SOON" ? "bg-amber-100 text-amber-800" :
                       "bg-blue-100 text-[#0a4d8c]")
                    }>
                      {a.title}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-slate-800">{a.detail}</p>
                  <p className="text-[11px] text-slate-500">{a.sub}</p>
                  {a.phone && (
                    <div className="pt-1 flex gap-2">
                      <a
                        href={"https://wa.me" + cleanPhone(a.phone) + "?text=" + encodeURIComponent(a.waText)}
                        target="_blank"
                        rel="noreferrer"
                        className="bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold px-2.5 py-1 rounded"
                      >
                        WhatsApp Reminder
                      </a>
                      <a
                        href={"mailto:?subject=" + encodeURIComponent("RSU Library Reminder: " + a.title) + "&body=" + encodeURIComponent(a.waText)}
                        className="bg-slate-700 hover:bg-slate-800 text-white text-[11px] font-semibold px-2.5 py-1 rounded"
                      >
                        Email
                      </a>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
