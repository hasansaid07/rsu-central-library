"use client";
import { useState } from "react";

export default function LibrariansTab({ librarians, postData }: { librarians: any[]; postData: any }) {
  const [form, setForm] = useState({ fullName: "", username: "", password: "", phone: "", role: "LIBRARIAN" });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    postData("librarians", form, () => setForm({ fullName: "", username: "", password: "", phone: "", role: "LIBRARIAN" }));
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <form onSubmit={handleSubmit} className="bg-white p-5 rounded-xl shadow-sm border space-y-3 h-fit">
        <h3 className="font-bold text-sm text-[#0a2540]">Create System Account</h3>
        <input required placeholder="Full Name" value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} className="w-full p-2.5 border rounded-lg text-sm" />
        <input required placeholder="Username" value={form.username} onChange={(e) => setForm({ ...form, username: e.target.value })} className="w-full p-2.5 border rounded-lg text-sm" />
        <input required type="password" placeholder="Password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="w-full p-2.5 border rounded-lg text-sm" />
        <input placeholder="Phone Number" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} className="w-full p-2.5 border rounded-lg text-sm" />
        <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="w-full p-2.5 border rounded-lg text-sm">
          <option value="LIBRARIAN">LIBRARIAN</option>
          <option value="ADMIN">ADMIN</option>
        </select>
        <button type="submit" className="w-full bg-[#0a4d8c] text-white py-2.5 rounded-lg text-sm font-semibold">Create Account</button>
      </form>
      <div className="lg:col-span-2 bg-white p-5 rounded-xl shadow-sm border overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-50 border-b text-xs text-slate-600">
            <tr><th className="p-2.5">Name</th><th className="p-2.5">Username</th><th className="p-2.5">Role</th><th className="p-2.5">Status</th><th className="p-2.5">Actions</th></tr>
          </thead>
          <tbody className="divide-y">
            {librarians.map((u) => (
              <tr key={u.id}>
                <td className="p-2.5 font-medium">{u.fullName}</td><td className="p-2.5 text-slate-600">{u.username}</td><td className="p-2.5 text-xs font-semibold">{u.role}</td><td className="p-2.5 text-xs">{u.status}</td>
                <td className="p-2.5 flex gap-2">
                  <button onClick={() => postData("librarians/" + u.id + "/toggle", {})} className="bg-amber-100 text-amber-800 px-2.5 py-1 rounded text-xs">{u.status === "ACTIVE" ? "Deactivate" : "Activate"}</button>
                  <button onClick={() => { const p = prompt("New Password:"); if (p) postData("librarians/" + u.id + "/reset-password", { newPassword: p }); }} className="bg-blue-100 text-blue-800 px-2.5 py-1 rounded text-xs">Reset Pass</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
