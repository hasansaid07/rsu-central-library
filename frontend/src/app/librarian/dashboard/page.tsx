"use client";
import NotificationBell from "../../../components/shared/NotificationBell";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import StudentBorrowTab from "../../../components/librarian/StudentBorrowTab";
import TeacherBorrowTab from "../../../components/librarian/TeacherBorrowTab";
import ReturnsOverdueTab from "../../../components/librarian/ReturnsOverdueTab";
import { StudentsTab, TeachersTab } from "../../../components/admin/PeopleTab";
import ThesisManagementTab from "../../../components/shared/ThesisManagementTab";
import PoliciesReportsTab from "../../../components/shared/PoliciesReportsTab";

type LibTab = "stu_borrow" | "tea_borrow" | "returns" | "theses" | "reports" | "students" | "teachers";
const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function LibrarianDashboardPage() {
  const [tab, setTab] = useState<LibTab>("stu_borrow");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [stats, setStats] = useState<any>({});
  const [students, setStudents] = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [staffList, setStaffList] = useState<any[]>([]);
  const [books, setBooks] = useState<any[]>([]);
  const [faculties, setFaculties] = useState<any[]>([]);
  const [records, setRecords] = useState<any>({ studentTx: [], teacherTx: [] });
  const router = useRouter();

  const loadAll = async () => {
    const token = localStorage.getItem("rsu_token");
    const uStr = localStorage.getItem("rsu_user");
    if (!token || !uStr) return router.push("/");
    setUser(JSON.parse(uStr));

    const headers = { Authorization: "Bearer " + token };
    const [stRes, stuRes, teaRes, stfRes, bkRes, facRes, recRes] = await Promise.all([
      fetch(API + "/api/university/stats", { headers }),
      fetch(API + "/api/university/students", { headers }),
      fetch(API + "/api/university/teachers", { headers }),
      fetch(API + "/api/university/staff", { headers }),
      fetch(API + "/api/books", { headers }),
      fetch(API + "/api/university/faculties", { headers }),
      fetch(API + "/api/circulation/records", { headers }),
    ]);

    setStats(await stRes.json());
    setStudents(await stuRes.json());
    setTeachers(await teaRes.json());
    setStaffList(await stfRes.json());
    setBooks(await bkRes.json());
    setFaculties(await facRes.json());
    setRecords(await recRes.json());
  };

  useEffect(() => { loadAll(); }, []);

  const postData = async (url: string, body: any, resetFn?: () => void) => {
    const token = localStorage.getItem("rsu_token");
    const res = await fetch(API + "/api/university/" + url, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + token },
      body: JSON.stringify(body),
    });
    const d = await res.json();
    if (res.ok) { if (resetFn) resetFn(); loadAll(); }
    else alert(d.error || "Cilad ayaa dhacday.");
  };

  const deleteRecord = async (url: string, label: string) => {
    if (!confirm("Ma hubtaa inaad tirtirto " + label + "?")) return;
    const token = localStorage.getItem("rsu_token");
    const res = await fetch(API + "/api/university/" + url, {
      method: "DELETE",
      headers: { Authorization: "Bearer " + token },
    });
    if (res.ok) loadAll();
  };

  const handleLogout = async () => {
    const token = localStorage.getItem("rsu_token");
    await fetch(API + "/api/auth/logout", { method: "POST", headers: { Authorization: "Bearer " + token } });
    localStorage.clear();
    router.push("/");
  };

  const navItems = [
    { id: "stu_borrow", label: "Student Borrowing" },
    { id: "tea_borrow", label: "Teacher Borrowing" },
    { id: "returns", label: "Returns & Overdue" },
    { id: "theses", label: "Thesis & Research" },
    { id: "reports", label: "Policies & Reports" },
    { id: "students", label: "Student Directory" },
    { id: "teachers", label: "Teacher Directory" },
  ];

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col md:flex-row text-slate-900">
      <div className="md:hidden bg-[#0a2540] text-white px-4 py-3 flex items-center justify-between sticky top-0 z-40 shadow-md">
        <div className="flex items-center gap-2.5">
          <img src="/rsu-logo.png" alt="RSU" className="w-9 h-9 bg-white rounded-full p-0.5 object-contain" />
          <div>
            <h1 className="font-bold text-xs leading-tight">RED SEA UNIVERSITY</h1>
            <span className="text-[10px] text-emerald-300">Librarian Desk</span>
          </div>
        </div>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="bg-[#1268b3] px-3 py-1.5 rounded-lg text-xs font-semibold">
          {mobileMenuOpen ? "✕ Close" : "☰ Menu"}
        </button>
      </div>

      <aside className={(mobileMenuOpen ? "flex " : "hidden ") + "md:flex w-full md:w-64 bg-[#0a2540] text-white flex-col justify-between p-5 shrink-0"}>
        <div>
          <div className="hidden md:flex items-center gap-3 pb-6 border-b border-slate-700/70 mb-6">
            <img src="/rsu-logo.png" alt="RSU" className="w-11 h-11 bg-white rounded-full p-1 object-contain" />
            <div>
              <h1 className="font-bold text-sm">RED SEA UNIVERSITY</h1>
              <span className="text-[11px] text-emerald-300">Librarian Operations</span>
            </div>
          </div>
          <nav className="space-y-1 text-sm">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => { setTab(item.id as LibTab); setMobileMenuOpen(false); }}
                className={"w-full text-left px-3.5 py-2.5 rounded-lg font-medium transition " + (tab === item.id ? "bg-[#1268b3] text-white" : "text-slate-300 hover:bg-slate-800")}
              >
                {item.label}
              </button>
            ))}
          </nav>
        </div>
        <div className="pt-4 border-t border-slate-700/70 mt-6">
          <div className="text-xs text-slate-400 mb-3">Librarian: <strong className="text-white">{user?.fullName}</strong></div>
          <button onClick={handleLogout} className="w-full bg-red-600 hover:bg-red-700 text-white py-2 rounded-lg text-xs font-semibold">Sign Out</button>
        </div>
      </aside>

      <main className="flex-1 p-4 pb-24 md:p-6 overflow-y-auto">
        <header className="bg-white p-3.5 md:p-4 rounded-xl shadow-sm border mb-5 flex justify-between items-center">
          <h2 className="text-sm md:text-lg font-bold text-[#0a2540]">RSU Central Library — Circulation Desk</h2>
          <div className="flex items-center gap-3"><NotificationBell role="LIBRARIAN" /><span className="bg-emerald-50 text-emerald-800 border border-emerald-200 px-2.5 py-1 rounded-full text-[11px] font-semibold">LIBRARIAN</span></div>
        </header>
        {tab === "stu_borrow" && <StudentBorrowTab students={students} staffList={staffList} books={books} faculties={faculties} reload={loadAll} />}
        {tab === "tea_borrow" && <TeacherBorrowTab teachers={teachers} books={books} faculties={faculties} reload={loadAll} />}
        {tab === "returns" && <ReturnsOverdueTab records={records} reload={loadAll} />}
        {tab === "theses" && <ThesisManagementTab faculties={faculties} />}
        {tab === "reports" && <PoliciesReportsTab stats={stats} books={books} isAdmin={false} />}
        {tab === "students" && <StudentsTab students={students} faculties={faculties} postData={postData} deleteRecord={deleteRecord} />}
        {tab === "teachers" && <TeachersTab teachers={teachers} faculties={faculties} postData={postData} deleteRecord={deleteRecord} />}
      </main>
    </div>
  );
}
