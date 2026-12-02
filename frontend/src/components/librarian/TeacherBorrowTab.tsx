"use client";
import { useState } from "react";
const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function TeacherBorrowTab({ teachers, books, faculties, reload }: any) {
  const [searchId, setSearchId] = useState("");
  const [foundTeacher, setFoundTeacher] = useState<any>(null);
  const [showQuickReg, setShowQuickReg] = useState(false);
  const [quickForm, setQuickForm] = useState({ teacherId: "", fullName: "", facultyId: "", departmentId: "", phone: "", shift: "Full-Time" });
  const [selectedCopies, setSelectedCopies] = useState<string[]>([]);
  const [notes, setNotes] = useState("");

  const token = () => localStorage.getItem("rsu_token");
  const depts = faculties.find((f: any) => f.id === quickForm.facultyId)?.departments || [];

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const tc = teachers.find((t: any) => t.teacherId.toLowerCase() === searchId.trim().toLowerCase());
    if (tc) { setFoundTeacher(tc); setShowQuickReg(false); }
    else { setFoundTeacher(null); setShowQuickReg(true); setQuickForm({ ...quickForm, teacherId: searchId.trim() }); }
  };

  const handleQuickRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(API + "/api/university/teachers", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + token() },
      body: JSON.stringify(quickForm),
    });
    const d = await res.json();
    if (res.ok) { setFoundTeacher(d); setShowQuickReg(false); reload(); }
    else alert(d.error);
  };

  const handleBorrowSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(API + "/api/circulation/teacher/borrow", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + token() },
      body: JSON.stringify({ teacherId: foundTeacher.id, copyIds: selectedCopies, notes }),
    });
    const d = await res.json();
    if (res.ok) { alert(d.message); setSelectedCopies([]); setNotes(""); reload(); }
    else alert(d.error);
  };

  const availableCopies = books.flatMap((b: any) => b.copies.filter((c: any) => c.status === "AVAILABLE").map((c: any) => ({ ...c, bookTitle: b.title })));

  return (
    <div className="space-y-6">
      <form onSubmit={handleSearch} className="bg-white p-5 rounded-xl border flex gap-3">
        <input required placeholder="Search Teacher ID..." value={searchId} onChange={(e) => setSearchId(e.target.value)} className="flex-1 p-2.5 border rounded-lg text-sm" />
        <button type="submit" className="bg-[#0a4d8c] text-white px-6 py-2.5 rounded-lg text-sm font-semibold">Search / Register</button>
      </form>
      {showQuickReg && (
        <form onSubmit={handleQuickRegister} className="bg-amber-50 p-5 rounded-xl border space-y-3">
          <h3 className="font-bold text-sm">Quick Register Teacher</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <input required placeholder="Teacher ID" value={quickForm.teacherId} onChange={(e) => setQuickForm({ ...quickForm, teacherId: e.target.value })} className="p-2 border rounded bg-white text-sm" />
            <input required placeholder="Full Name" value={quickForm.fullName} onChange={(e) => setQuickForm({ ...quickForm, fullName: e.target.value })} className="p-2 border rounded bg-white text-sm" />
            <input required placeholder="Phone" value={quickForm.phone} onChange={(e) => setQuickForm({ ...quickForm, phone: e.target.value })} className="p-2 border rounded bg-white text-sm" />
            <select required value={quickForm.facultyId} onChange={(e) => setQuickForm({ ...quickForm, facultyId: e.target.value, departmentId: "" })} className="p-2 border rounded bg-white text-sm"><option value="">-- Faculty --</option>{faculties.map((f: any) => <option key={f.id} value={f.id}>{f.name}</option>)}</select>
            <select required value={quickForm.departmentId} onChange={(e) => setQuickForm({ ...quickForm, departmentId: e.target.value })} className="p-2 border rounded bg-white text-sm"><option value="">-- Department --</option>{depts.map((d: any) => <option key={d.id} value={d.id}>{d.name}</option>)}</select>
          </div>
          <button type="submit" className="bg-emerald-700 text-white px-5 py-2 rounded text-sm">Save & Continue</button>
        </form>
      )}
      {foundTeacher && (
        <form onSubmit={handleBorrowSubmit} className="bg-white p-6 rounded-xl border space-y-4">
          <div className="bg-emerald-50 p-3 rounded border"><strong>{foundTeacher.fullName}</strong> ({foundTeacher.teacherId})</div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto border p-3 rounded">
            {availableCopies.map((c: any) => (
              <label key={c.id} className="flex items-center gap-2 text-xs p-2 border rounded">
                <input type="checkbox" checked={selectedCopies.includes(c.id)} onChange={() => setSelectedCopies((p) => (p.includes(c.id) ? p.filter((x) => x !== c.id) : [...p, c.id]))} />
                <strong>{c.accessionNumber}</strong> - {c.bookTitle}
              </label>
            ))}
          </div>
          <input placeholder="Notes" value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full p-2 border rounded text-sm" />
          <button type="submit" className="bg-[#0a4d8c] text-white px-6 py-2.5 rounded text-sm font-semibold">Confirm Borrowing</button>
        </form>
      )}
    </div>
  );
}
