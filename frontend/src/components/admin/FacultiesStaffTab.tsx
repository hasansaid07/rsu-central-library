"use client";
import { useState } from "react";

export function FacultiesTab({ faculties, postData }: { faculties: any[]; postData: any }) {
  const [facName, setFacName] = useState("");
  const [deptForm, setDeptForm] = useState({ name: "", facultyId: "" });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <div className="space-y-4">
        <form onSubmit={(e) => { e.preventDefault(); postData("faculties", { name: facName }, () => setFacName("")); }} className="bg-white p-5 rounded-xl border space-y-3">
          <h3 className="font-bold text-sm text-[#0a2540]">Add Faculty</h3>
          <input required placeholder="Faculty Name" value={facName} onChange={(e) => setFacName(e.target.value)} className="w-full p-2 border rounded text-sm" />
          <button type="submit" className="w-full bg-[#0a4d8c] text-white py-2 rounded text-sm font-semibold">Save Faculty</button>
        </form>
        <form onSubmit={(e) => { e.preventDefault(); postData("departments", deptForm, () => setDeptForm({ name: "", facultyId: "" })); }} className="bg-white p-5 rounded-xl border space-y-3">
          <h3 className="font-bold text-sm text-[#0a2540]">Add Department</h3>
          <select required value={deptForm.facultyId} onChange={(e) =><option value="Student Affairs Officer">Student Affairs Officer</option><option value="Academic Advisor">Academic Advisor</option><option value="Head of Department">Head of Department</option><option value="Faculty Dean">Faculty Dean</option><option value="Registrar Officer">Registrar Officer</option></select>
        <select required value={form.facultyId} onChange={(e) => setForm({ ...form, facultyId: e.target.value, departmentId: "" })} className="w-full p-2 border rounded text-sm">
          <option value="">-- Select Faculty --</option>
          {faculties.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
        </select>
        <select required value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value })} className="w-full p-2 border rounded text-sm">
          <option value="">-- Select Department --</option>
          {depts.map((d: any) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </select>
        <input required placeholder="Phone Number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full p-2 border rounded text-sm" />
        <button type="submit" className="w-full bg-[#0a4d8c] text-white py-2 rounded text-sm font-semibold">Save Staff</button>
      </form>
      <div className="lg:col-span-2 bg-white p-5 rounded-xl border overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b text-xs"><tr><th className="p-2">ID</th><th className="p-2">Name</th><th className="p-2">Title</th><th className="p-2">Faculty</th><th className="p-2">Phone</th></tr></thead>
          <tbody className="divide-y">{staffList.map((s) => <tr key={s.id}><td className="p-2 text-xs font-mono">{s.staffId}</td><td className="p-2">{s.fullName}</td><td className="p-2 text-xs font-semibold text-blue-700">{s.title}</td><td className="p-2 text-xs">{s.faculty?.name}</td><td className="p-2 text-xs">{s.phone}</td></tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}
