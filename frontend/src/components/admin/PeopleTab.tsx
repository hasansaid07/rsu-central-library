"use client";
import { useState } from "react";

export function StudentsTab({ students, faculties, postData, deleteRecord }: any) {
  const [form, setForm] = useState({ studentId: "", firstName: "", middleName: "", lastName: "", gender: "Male", facultyId: "", departmentId: "", shift: "Morning", academicYear: "2025-2026", batch: "Batch 12", phone: "" });
  const depts = faculties.find((f: any) => f.id === form.facultyId)?.departments || [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <form onSubmit={(e) => { e.preventDefault(); postData("students", form, () => setForm({ studentId: "", firstName: "", middleName: "", lastName: "", gender: "Male", facultyId: "", departmentId: "", shift: "Morning", academicYear: "2025-2026", batch: "Batch 12", phone: "" })); }} className="bg-white p-5 rounded-xl border space-y-2.5 h-fit">
        <h3 className="font-bold text-sm text-[#0a2540]">Register Student</h3>
        <input required placeholder="Student ID" value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} className="w-full p-2 border rounded text-sm" />
        <input required placeholder="First Name" value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} className="w-full p-2 border rounded text-sm" />
        <input required placeholder="Last Name" value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} className="w-full p-2 border rounded text-sm" />
        <select required value={form.facultyId} onChange={(e) => setForm({ ...form, facultyId: e.target.value, departmentId: "" })} className="w-full p-2 border rounded text-sm"><option value="">-- Faculty --</option>{faculties.map((f: any) => <option key={f.id} value={f.id}>{f.name}</option>)}</select>
        <select required value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value })} className="w-full p-2 border rounded text-sm"><option value="">-- Department --</option>{depts.map((d: any) => <option key={d.id} value={d.id}>{d.name}</option>)}</select>
        <input required placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full p-2 border rounded text-sm" />
        <button type="submit" className="w-full bg-[#0a4d8c] text-white py-2 rounded text-sm font-semibold">Save Student</button>
      </form>
      <div className="lg:col-span-2 bg-white p-5 rounded-xl border overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b text-xs"><tr><th className="p-2">ID</th><th className="p-2">Name</th><th className="p-2">Faculty</th><th className="p-2">Phone</th><th className="p-2">Action</th></tr></thead>
          <tbody className="divide-y">{students.map((st: any) => <tr key={st.id}><td className="p-2 text-xs font-mono">{st.studentId}</td><td className="p-2">{st.firstName} {st.lastName}</td><td className="p-2 text-xs">{st.faculty?.name}</td><td className="p-2 text-xs">{st.phone}</td><td className="p-2"><button onClick={() => deleteRecord("students/" + st.id, st.studentId)} className="text-red-600 text-xs">Remove</button></td></tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}

export function TeachersTab({ teachers, faculties, postData, deleteRecord }: any) {
  const [form, setForm] = useState({ teacherId: "", fullName: "", facultyId: "", departmentId: "", phone: "", shift: "Full-Time" });
  const depts = faculties.find((f: any) => f.id === form.facultyId)?.departments || [];

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <form onSubmit={(e) => { e.preventDefault(); postData("teachers", form, () => setForm({ teacherId: "", fullName: "", facultyId: "", departmentId: "", phone: "", shift: "Full-Time" })); }} className="bg-white p-5 rounded-xl border space-y-2.5 h-fit">
        <h3 className="font-bold text-sm text-[#0a2540]">Register Teacher</h3>
        <input required placeholder="Teacher ID" value={form.teacherId} onChange={(e) => setForm({ ...form, teacherId: e.target.value })} className="w-full p-2 border rounded text-sm" />
        <input required placeholder="Full Name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="w-full p-2 border rounded text-sm" />
        <select required value={form.facultyId} onChange={(e) => setForm({ ...form, facultyId: e.target.value, departmentId: "" })} className="w-full p-2 border rounded text-sm"><option value="">-- Faculty --</option>{faculties.map((f: any) => <option key={f.id} value={f.id}>{f.name}</option>)}</select>
        <select required value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value })} className="w-full p-2 border rounded text-sm"><option value="">-- Department --</option>{depts.map((d: any) => <option key={d.id} value={d.id}>{d.name}</option>)}</select>
        <input required placeholder="Phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full p-2 border rounded text-sm" />
        <button type="submit" className="w-full bg-[#0a4d8c] text-white py-2 rounded text-sm font-semibold">Save Teacher</button>
      </form>
      <div className="lg:col-span-2 bg-white p-5 rounded-xl border overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b text-xs"><tr><th className="p-2">ID</th><th className="p-2">Name</th><th className="p-2">Faculty</th><th className="p-2">Phone</th><th className="p-2">Action</th></tr></thead>
          <tbody className="divide-y">{teachers.map((t: any) => <tr key={t.id}><td className="p-2 text-xs font-mono">{t.teacherId}</td><td className="p-2">{t.fullName}</td><td className="p-2 text-xs">{t.faculty?.name}</td><td className="p-2 text-xs">{t.phone}</td><td className="p-2"><button onClick={() => deleteRecord("teachers/" + t.id, t.teacherId)} className="text-red-600 text-xs">Remove</button></td></tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}
