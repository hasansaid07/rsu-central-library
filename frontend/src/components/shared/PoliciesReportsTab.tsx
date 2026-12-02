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
    const ifr = document.createElement("iframe"); ifr.style.display = "none"; document.body.appendChild(ifr); const win = ifr.contentWindow; if (!win) return;
    const logoUrl = window.location.origin + "/rsu-logo.png";
    const today = new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" });
    const rowsHtml = books.map((b, idx) => {
      const avail = b.copies.filter((c: any) => c.status === "AVAILABLE").length;
      return "<tr style='background:" + (idx % 2 === 0 ? "#ffffff" : "#f8fafc") + ";'>" +
        "<td style='padding:10px;border-bottom:1px solid #e2e8f0;'>" + (idx + 1) + "</td>" +
        "<td style='padding:10px;border-bottom:1px solid #e2e8f0;font-family:monospace;color:#0a4d8c;font-weight:700;'>" + b.isbn + "</td>" +
        "<td style='padding:10px;border-bottom:1px solid #e2e8f0;font-weight:600;'>" + b.title + "</td>" +
        "<td style='padding:10px;border-bottom:1px solid #e2e8f0;'>" + b.author + "</td>" +
        "<td style='padding:10px;border-bottom:1px solid #e2e8f0;text-align:center;font-weight:700;color:#059669;'>" + avail + " / " + b.copies.length + "</td></tr>";
    }).join("");
    const html = "<!DOCTYPE html><html><head><title>RSU Central Library Official Report</title>" +
      "<style>@page{size:A4;margin:18mm;}body{font-family:'Segoe UI',Arial,sans-serif;color:#1e293b;margin:0;-webkit-print-color-adjust:exact;print-color-adjust:exact;}</style></head><body>" +
      "<div style='border-bottom:4px solid #0a4d8c;padding-bottom:16px;margin-bottom:20px;display:flex;align-items:center;justify-content:space-between;'>" +
      "<div style='display:flex;align-items:center;gap:14px;'><img src='" + logoUrl + "' style='width:68px;height:68px;border-radius:50%;border:2px solid #0a4d8c;padding:3px;' />" +
      "<div><div style='font-size:21px;font-weight:800;color:#0a4d8c;'>RED SEA UNIVERSITY</div>" +
      "<div style='font-size:13px;font-weight:700;color:#1268b3;'>CENTRAL LIBRARY & RESEARCH SERVICES</div>" +
      "<div style='font-size:11px;color:#64748b;'>Bosaso, Puntland, Somalia • Official Inventory Report</div></div></div>" +
      "<div style='text-align:right;font-size:11px;'><div style='background:#eff6ff;color:#0a4d8c;font-weight:700;padding:4px 8px;border-radius:4px;border:1px solid #bfdbfe;margin-bottom:5px;'>OFFICIAL REPORT</div>" +
      "<div><strong>Date:</strong> " + today + "</div></div></div>" +
      "<div style='display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:20px;'>" +
      "<div style='background:#f0f7ff;border-left:4px solid #0a4d8c;padding:10px;border-radius:6px;'><div style='font-size:10px;color:#475569;font-weight:700;'>BOOK TITLES</div><div style='font-size:18px;font-weight:800;color:#0a4d8c;'>" + (stats.totalTitles ?? books.length) + "</div></div>" +
      "<div style='background:#f0fdf4;border-left:4px solid #059669;padding:10px;border-radius:6px;'><div style='font-size:10px;color:#475569;font-weight:700;'>AVAILABLE</div><div style='font-size:18px;font-weight:800;color:#059669;'>" + (stats.availableCopies ?? 0) + "</div></div>" +
      "<div style='background:#fffbeb;border-left:4px solid #d97706;padding:10px;border-radius:6px;'><div style='font-size:10px;color:#475569;font-weight:700;'>BORROWED</div><div style='font-size:18px;font-weight:800;color:#d97706;'>" + (stats.borrowedCopies ?? 0) + "</div></div>" +
      "<div style='background:#f8fafc;border-left:4px solid #334155;padding:10px;border-radius:6px;'><div style='font-size:10px;color:#475569;font-weight:700;'>PATRONS</div><div style='font-size:18px;font-weight:800;color:#0f172a;'>" + ((stats.totalStudents ?? 0) + (stats.totalTeachers ?? 0)) + "</div></div></div>" +
      "<table style='width:100%;border-collapse:collapse;font-size:12px;border:1px solid #cbd5e1;'><thead><tr style='background:#0a4d8c;color:#fff;text-align:left;'>" +
      "<th style='padding:10px;'>#</th><th style='padding:10px;'>ISBN</th><th style='padding:10px;'>Book Title</th><th style='padding:10px;'>Author</th><th style='padding:10px;text-align:center;'>Available / Total</th></tr></thead>" +
      "<tbody>" + (rowsHtml || "<tr><td colspan='5' style='padding:14px;text-align:center;'>No books cataloged yet.</td></tr>") + "</tbody></table>" +
      "<div style='margin-top:45px;display:flex;justify-content:space-between;padding-top:16px;font-size:11px;'>" +
      "<div style='width:42%;border-top:1.5px solid #334155;padding-top:6px;'><strong>Prepared By:</strong><br/>Chief Librarian, Central Library<br/>Red Sea University</div>" +
      "<div style='width:42%;border-top:1.5px solid #334155;padding-top:6px;text-align:right;'><strong>Approved By & Stamp:</strong><br/>Office of Academic Affairs<br/>Red Sea University</div></div>" +
      "<script>window.onload=function(){setTimeout(function(){window.focus();window.print();},300);}</script></body></html>";
    win.document.write(html);
    win.document.close();
  };
  const exportCsvReport = () => {
    const rows = [["ISBN", "Title", "Author", "Available Copies", "Total Copies"], ...books.map((b) => [b.isbn, b.title, b.author, b.copies.filter((c: any) => c.status === "AVAILABLE").length, b.copies.length])];
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([rows.map((r) => r.join(",")).join("\n")], { type: "text/csv" }));
    a.download = "RSU_Central_Library_Report.csv";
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
      <div className="bg-white p-5 rounded-xl border shadow-sm">
        <h3 className="font-bold text-sm text-[#0a2540] mb-3">University Borrowing Policies</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {policies.map((p) => (
            <div key={p.id} className="p-4 border rounded-lg bg-slate-50 flex justify-between items-center">
              <div><span className="text-xs font-bold text-[#0a4d8c]">{p.borrowerType} POLICY</span><p className="text-sm mt-1">Max Books: <strong>{p.maxBooks}</strong> • Days: <strong>{p.borrowDays}</strong></p></div>
              {isAdmin && <button onClick={() => setEditingPolicy({ id: p.id, borrowerType: p.borrowerType, maxBooks: String(p.maxBooks), borrowDays: String(p.borrowDays), maxRenewals: String(p.maxRenewals) })} className="bg-[#0a4d8c] hover:bg-[#083b6c] text-white px-3 py-1.5 rounded text-xs font-semibold">Edit Policy</button>}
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
      <div className="bg-white p-5 rounded-xl border shadow-sm space-y-4">
        <div className="flex flex-wrap justify-between items-center gap-3">
          <h3 className="font-bold text-sm text-[#0a2540]">Official Reports & Export</h3>
          <div className="flex flex-wrap gap-2">
            <input type="file" accept=".csv" ref={fileRef} onChange={handleImportCsv} className="hidden" />
            <button onClick={() => fileRef.current?.click()} className="bg-blue-700 hover:bg-blue-800 text-white px-3.5 py-2 rounded-lg text-xs font-semibold">Import CSV</button>
            <button onClick={handlePrint} className="bg-[#0a4d8c] hover:bg-[#083b6c] text-white px-3.5 py-2 rounded-lg text-xs font-semibold">Print Official PDF Report</button>
            <button onClick={exportCsvReport} className="bg-emerald-700 hover:bg-emerald-800 text-white px-3.5 py-2 rounded-lg text-xs font-semibold">Export CSV</button>
          </div>
        </div>
        {importedRows.length > 0 && <table className="w-full text-xs border"><tbody>{importedRows.map((r, i) => <tr key={i}>{r.map((c: string, j: number) => <td key={j} className="p-2 border">{c}</td>)}</tr>)}</tbody></table>}
      </div>
    </div>
  );
}
