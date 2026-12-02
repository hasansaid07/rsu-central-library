"use client";
import { useState, useEffect, useRef } from "react";
const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function PoliciesReportsTab({ stats, books, isAdmin }: { stats: any; books: any[]; isAdmin: boolean }) {
  const [policies, setPolicies] = useState<any[]>([]);
  const [editingPolicy, setEditingPolicy] = useState<any>(null);
  const [importedRows, setImportedRows] = useState<any[]>([]);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const token = () => localStorage.getItem("rsu_token");
  const loadPolicies = async () => {
    const res = await fetch(API + "/api/research/policies", { headers: { Authorization: "Bearer " + token() } });
    if (res.ok) setPolicies(await res.json());
  };
  useEffect(() => { loadPolicies(); }, []);

  const handleSavePolicy = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(API + "/api/research/policies/" + editingPolicy.id, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + token() },
      body: JSON.stringify({ maxBooks: Number(editingPolicy.maxBooks), borrowDays: Number(editingPolicy.borrowDays), maxRenewals: Number(editingPolicy.maxRenewals) }),
    });
    if (res.ok) { setEditingPolicy(null); loadPolicies(); }
  };

  const handlePrint = () => {
    const win = window.open("", "_blank", "width=900,height=700");
    if (!win) return;
    const rowsHtml = books.map((b) => "<tr><td>" + b.isbn + "</td><td>" + b.title + "</td><td>" + b.author + "</td><td>" + b.copies.length + "</td></tr>").join("");
    win.document.write("<html><body><h2>RSU Central Library Report</h2><table border='1'><tr><th>ISBN</th><th>Title</th><th>Author</th><th>Copies</th></tr>" + rowsHtml + "</table><script>window.onload=function(){window.print();}</script></body></html>");
    win.document.close();
  };

  const exportCsvReport = () => {
    const rows = [["ISBN", "Title", "Author", "Total Copies"], ...books.map((b) => [b.isbn, b.title, b.author, b.copies.length])];
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([rows.map((r) => r.join(",")).join("\n")], { type: "text/csv" }));
    a.download = "RSU_Library_Report.csv";
    a.click();
  };

  const handleImportCsv = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.item(0);
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const lines = (ev.target?.result as string).split(/\r?\n/).filter((l) => l.trim());
      setImportedRows(lines.slice(1).map((line) => line.split(",")));
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-5 rounded-xl border">
        <h3 className="font-bold text-sm mb-3">University Borrowing Policies</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {policies.map((p) => (
            <div key={p.id} className="p-4 border rounded-lg bg-slate-50 flex justify-between items-center">
              <div><span className="text-xs font-bold text-[#0a4d8c]">{p.borrowerType} POLICY</span><p className="text-sm mt-1">Max Books: <strong>{p.maxBooks}</strong> • Days: <strong>{p.borrowDays}</strong></p></div>
              {isAdmin && <button onClick={() => setEditingPolicy({ id: p.id, borrowerType: p.borrowerType, maxBooks: String(p.maxBooks), borrowDays: String(p.borrowDays), maxRenewals: String(p.maxRenewals) })} className="bg-[#0a4d8c] text-white px-3 py-1.5 rounded text-xs">Edit Policy</button>}
            </div>
          ))}
        </div>
      </div>
      {editingPolicy && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
          <form onSubmit={handleSavePolicy} className="bg-white p-6 rounded-xl w-full max-w-md space-y-4">
            <h4 className="font-bold">Edit {editingPolicy.borrowerType} Policy</h4>
            <input type="number" min={1} required value={editingPolicy.maxBooks} onChange={(e) => setEditingPolicy({ ...editingPolicy, maxBooks: e.target.value })} className="w-full p-2 border rounded text-sm" />
            <input type="number" min={1} required value={editingPolicy.borrowDays} onChange={(e) => setEditingPolicy({ ...editingPolicy, borrowDays: e.target.value })} className="w-full p-2 border rounded text-sm" />
            <div className="flex justify-end gap-2"><button type="button" onClick={() => setEditingPolicy(null)} className="bg-slate-200 px-4 py-2 rounded text-xs">Cancel</button><button type="submit" className="bg-[#0a4d8c] text-white px-4 py-2 rounded text-xs">Save</button></div>
          </form>
        </div>
      )}
      <div className="bg-white p-5 rounded-xl border space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-bold text-sm">Reports & Export</h3>
          <div className="flex gap-2">
            <input type="file" accept=".csv" ref={fileRef} onChange={handleImportCsv} className="hidden" />
            <button onClick={() => fileRef.current?.click()} className="bg-blue-700 text-white px-3 py-2 rounded text-xs">Import CSV</button>
            <button onClick={handlePrint} className="bg-slate-800 text-white px-3 py-2 rounded text-xs">Print Report</button>
            <button onClick={exportCsvReport} className="bg-emerald-700 text-white px-3 py-2 rounded text-xs">Export CSV</button>
          </div>
        </div>
        {importedRows.length > 0 && <table className="w-full text-xs border"><tbody>{importedRows.map((r, i) => <tr key={i}>{r.map((c: string, j: number) => <td key={j} className="p-2 border">{c}</td>)}</tr>)}</tbody></table>}
      </div>
    </div>
  );
}
