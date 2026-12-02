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
          <select required value={deptForm.facultyId} onChange={(e) => setDeptForm({ ...deptForm, facultyId: e.target.value })} className="w-full p-2 border rounded text-sm">
            <option value="">-- Select Faculty --</option>
            {faculties.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
          </select>
          <input required placeholder="Department Name" value={deptForm.name} onChange={(e) => setDeptForm({ ...deptForm, name: e.target.value })} className="w-full p-2 border rounded text-sm" />
          <button type="submit" className="w-full bg-emerald-700 text-white py-2 rounded text-sm font-semibold">Save Department</button>
        </form>
      </div>
      <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-4">
        {faculties.map((f) => (
          <div key={f.id} className="bg-white p-4 rounded-xl border">
            <h4 className="font-bold text-[#0a4d8c] border-b pb-1 mb-2">{f.name}</h4>
            <ul className="text-xs space-y-1 text-slate-700">
              {f.departments.map((d: any) => <li key={d.id}>• {d.name}</li>)}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

export function StaffTab({ staffList, faculties, postData }: { staffList: any[]; faculties: any[]; postData: any }) {
  const [form, setForm] = useState({ staffId: "", fullName: "", title: "STUDENT_AFFAIRS_OFFICER", facultyId: "", departmentId: "", phone: "" });
  const depts = faculties.find((f) => f.id === form.facultyId)?.departments || [];
  const isCentral = form.title === "STUDENT_AFFAIRS_OFFICER";
  const needsDept = ["HEAD_OF_DEPARTMENT", "ACADEMIC_ADVISOR", "TEACHER"].includes(form.title);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <form onSubmit={(e) => { e.preventDefault(); postData("staff", form, () => setForm({ staffId: "", fullName: "", title: "STUDENT_AFFAIRS_OFFICER", facultyId: "", departmentId: "", phone: "" })); }} className="bg-white p-5 rounded-xl border space-y-3 h-fit">
        <h3 className="font-bold text-sm text-[#0a2540]">Add Responsible Staff</h3>
        <input required placeholder="Staff ID" value={form.staffId} onChange={(e) => setForm({ ...form, staffId: e.target.value })} className="w-full p-2 border rounded text-sm" />
        <input required placeholder="Full Name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="w-full p-2 border rounded text-sm" />
        <select value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value, facultyId: "", departmentId: "" })} className="w-full p-2 border rounded text-sm font-medium text-[#0a4d8c]">
          <option value="STUDENT_AFFAIRS_OFFICER">Student Affairs Officer</option>
          <option value="ACADEMIC_ADVISOR">Academic Advisor</option>
          <option value="HEAD_OF_DEPARTMENT">Head of Department</option>
          <option value="DEAN">Faculty Dean</option>
          <option value="TEACHER">Teacher</option>
        </select>
        {isCentral ? (
          <div className="p-2.5 bg-blue-50 border border-blue-200 rounded text-xs text-[#0a4d8c] font-medium">
            Role Scope: Central Student Affairs Office (All Faculties &amp; Departments)
          </div>
        ) : (
          <select required value={form.facultyId} onChange={(e) => setForm({ ...form, facultyId: e.target.value, departmentId: "" })} className="w-full p-2 border rounded text-sm">
            <option value="">-- Select Faculty --</option>
            {faculties.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
          </select>
        )}
        {needsDept && (
          <select required value={form.departmentId} onChange={(e) => setForm({ ...form, departmentId: e.target.value })} className="w-full p-2 border rounded text-sm">
            <option value="">-- Select Department --</option>
            {depts.map((d: any) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        )}
        <input required placeholder="Phone Number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full p-2 border rounded text-sm" />
        <button type="submit" className="w-full bg-[#0a4d8c] hover:bg-[#083b6c] text-white py-2 rounded text-sm font-semibold">Save Staff</button>
      </form>
      <div className="lg:col-span-2 bg-white p-5 rounded-xl border overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b text-xs"><tr><th className="p-2">ID</th><th className="p-2">Name</th><th className="p-2">Title</th><th className="p-2">Faculty / Scope</th><th className="p-2">Phone</th></tr></thead>
          <tbody className="divide-y">{staffList.map((s) => <tr key={s.id}><td className="p-2 text-xs font-mono">{s.staffId}</td><td className="p-2">{s.fullName}</td><td className="p-2 font-semibold text-blue-700">{s.title}</td><td className="p-2 text-xs">{s.faculty?.name || "Central Student Affairs"}</td><td className="p-2 text-xs">{s.phone}</td></tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}
