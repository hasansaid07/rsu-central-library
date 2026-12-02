"use client";
import { useState, useEffect } from "react";
const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function ThesisManagementTab({ faculties }: { faculties: any[] }) {
  const [theses, setTheses] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [editing, setEditing] = useState<any>(null);
  const [form, setForm] = useState({ thesisTitle: "", studentFullName: "", supervisorName: "", academicYear: "2025-2026", facultyId: "", departmentId: "", batch: "Batch 12", researchTopic: "", accessionNumber: "", shelfLocation: "Thesis Rack A-1" });

  const token = () => localStorage.getItem("rsu_token");
  const loadTheses = async () => {
    const res = await fetch(API + "/api/research/theses", { headers: { Authorization: "Bearer " + token() } });
    if (res.ok) setTheses(await res.json());
  };
  useEffect(() => { loadTheses(); }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const url = editing ? API + "/api/research/theses/" + editing.id : API + "/api/research/theses";
    const res = await fetch(url, {
      method: editing ? "PUT" : "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + token() },
      body: JSON.stringify(editing || form),
    });
    if (res.ok) { setEditing(null); loadTheses(); }
  };

  const formDepts = faculties.find((f) => f.id === form.facultyId)?.departments || [];
  const filtered = theses.filter((t) => t.thesisTitle.toLowerCase().includes(search.toLowerCase()) || t.studentFullName.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <form onSubmit={handleSave} className="bg-white p-5 rounded-xl border space-y-2.5 h-fit">
        <h3 className="font-bold text-sm text-[#0a2540]">{editing ? "Edit Thesis" : "Register Thesis"}</h3>
        <input required placeholder="Thesis Title" value={editing ? editing.thesisTitle : form.thesisTitle} onChange={(e) => editing ? setEditing({ ...editing, thesisTitle: e.target.value }) : setForm({ ...form, thesisTitle: e.target.value })} className="w-full p-2 border rounded text-sm" />
        <input required placeholder="Student Name" value={editing ? editing.studentFullName : form.studentFullName} onChange={(e) => editing ? setEditing({ ...editing, studentFullName: e.target.value }) : setForm({ ...form, studentFullName: e.target.value })} className="w-full p-2 border rounded text-sm" />
        <input required placeholder="Supervisor" value={editing ? editing.supervisorName : form.supervisorName} onChange={(e) => editing ? setEditing({ ...editing, supervisorName: e.target.value }) : setForm({ ...form, supervisorName: e.target.value })} className="w-full p-2 border rounded text-sm" />
        <input required placeholder="Research Topic" value={editing ? editing.researchTopic : form.researchTopic} onChange={(e) => editing ? setEditing({ ...editing, researchTopic: e.target.value }) : setForm({ ...form, researchTopic: e.target.value })} className="w-full p-2 border rounded text-sm" />
        {!editing && (
          <>
            <input required placeholder="Accession No (THS-01)" value={form.accessionNumber} onChange={(e) => setForm({ ...form, accessionNumber: e.target.value })} className="w-full p-2 border rounded text-sm" />
            <select required value={form.facultyId} onChange={(e) => setForm({ ...form, facultyId: e.target.value, departmentId: "" })} className="w-full p-2 border rounded text-sm"><option value="">-- Faculty --</option>{faculties.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}</select>
            <select required value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value })} className="w-full p-2 border rounded text-sm"><option value="">-- Department --</option>{formDepts.map((d: any) => <option key={d.id} value={d.id}>{d.name}</option>)}</select>
          </>
        )}
        <button type="submit" className="w-full bg-[#0a4d8c] text-white py-2 rounded text-sm font-semibold">{editing ? "Update" : "Save Thesis"}</button>
      </form>
      <div className="lg:col-span-2 bg-white p-5 rounded-xl border space-y-4 overflow-x-auto">
        <input placeholder="Search Thesis..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full p-2 border rounded text-sm" />
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b"><tr><th className="p-2">Acc #</th><th className="p-2">Title</th><th className="p-2">Student</th><th className="p-2">Action</th></tr></thead>
          <tbody className="divide-y">
            {filtered.map((t) => (
              <tr key={t.id}>
                <td className="p-2 font-mono font-bold">{t.accessionNumber}</td><td className="p-2">{t.thesisTitle}</td><td className="p-2">{t.studentFullName}</td>
                <td className="p-2"><button onClick={() => setEditing(t)} className="bg-amber-100 px-2 py-1 rounded">Edit</button></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
