"use client";
import { useState } from "react";
const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function BooksCatalogTab({ books, reload }: { books: any[]; reload: () => void }) {
  const [search, setSearch] = useState("");
  const [selectedBook, setSelectedBook] = useState<any>(null);
  const [bookForm, setBookForm] = useState({ isbn: "", title: "", author: "", publisher: "", publicationYear: "2024", edition: "1st", category: "Computer Science" });
  const [copyForm, setCopyForm] = useState({ accessionNumber: "", shelfLocation: "Shelf A-1", condition: "Good" });

  const token = () => localStorage.getItem("rsu_token");

  const handleCreateBook = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch(API + "/api/books", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + token() },
      body: JSON.stringify(bookForm),
    });
    if (res.ok) { setBookForm({ isbn: "", title: "", author: "", publisher: "", publicationYear: "2024", edition: "1st", category: "Computer Science" }); reload(); }
  };

  const handleAddCopy = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBook) return;
    const res = await fetch(API + "/api/books/" + selectedBook.id + "/copies", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + token() },
      body: JSON.stringify(copyForm),
    });
    if (res.ok) { setCopyForm({ accessionNumber: "", shelfLocation: "Shelf A-1", condition: "Good" }); reload(); }
  };

  const handleStatusChange = async (copyId: string, status: string) => {
    const res = await fetch(API + "/api/books/copies/" + copyId + "/status", {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + token() },
      body: JSON.stringify({ status }),
    });
    if (res.ok) reload();
  };

  const filtered = books.filter((b) => b.title.toLowerCase().includes(search.toLowerCase()) || b.isbn.toLowerCase().includes(search.toLowerCase()));
  const activeBook = books.find((b) => b.id === selectedBook?.id);

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <form onSubmit={handleCreateBook} className="bg-white p-5 rounded-xl border space-y-2.5 h-fit">
          <h3 className="font-bold text-sm text-[#0a2540]">1. Add Book Title</h3>
          <input required placeholder="ISBN" value={bookForm.isbn} onChange={(e) => setBookForm({ ...bookForm, isbn: e.target.value })} className="w-full p-2 border rounded text-sm" />
          <input required placeholder="Book Title" value={bookForm.title} onChange={(e) => setBookForm({ ...bookForm, title: e.target.value })} className="w-full p-2 border rounded text-sm" />
          <input required placeholder="Author" value={bookForm.author} onChange={(e) => setBookForm({ ...bookForm, author: e.target.value })} className="w-full p-2 border rounded text-sm" />
          <input required placeholder="Category" value={bookForm.category} onChange={(e) => setBookForm({ ...bookForm, category: e.target.value })} className="w-full p-2 border rounded text-sm" />
          <button type="submit" className="w-full bg-[#0a4d8c] text-white py-2 rounded-lg text-sm font-semibold">Save Book Title</button>
        </form>
        <div className="lg:col-span-2 bg-white p-5 rounded-xl border overflow-x-auto">
          <div className="flex justify-between items-center mb-4">
            <h3 className="font-bold text-sm">Book Catalog ({filtered.length})</h3>
            <input placeholder="Search..." value={search} onChange={(e) => setSearch(e.target.value)} className="p-2 border rounded-lg text-sm" />
          </div>
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b text-xs"><tr><th className="p-2">Title</th><th className="p-2">ISBN</th><th className="p-2">Copies</th><th className="p-2">Action</th></tr></thead>
            <tbody className="divide-y">
              {filtered.map((b) => (
                <tr key={b.id}>
                  <td className="p-2 font-semibold">{b.title}</td><td className="p-2 font-mono text-xs">{b.isbn}</td>
                  <td className="p-2 text-xs">{b.copies.filter((c: any) => c.status === "AVAILABLE").length} Avail / {b.copies.length}</td>
                  <td className="p-2"><button onClick={() => setSelectedBook(b)} className="bg-[#1268b3] text-white px-2.5 py-1 rounded text-xs">Copies</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      {activeBook && (
        <div className="bg-white p-5 rounded-xl border">
          <div className="flex justify-between items-center mb-4"><h4 className="font-bold">Copies: {activeBook.title}</h4><button onClick={() => setSelectedBook(null)} className="text-xs text-red-600">Close</button></div>
          <form onSubmit={handleAddCopy} className="grid grid-cols-1 sm:grid-cols-4 gap-3 mb-4">
            <input required placeholder="Accession No (RSU-001)" value={copyForm.accessionNumber} onChange={(e) => setCopyForm({ ...copyForm, accessionNumber: e.target.value })} className="p-2 border rounded text-sm" />
            <input placeholder="Shelf" value={copyForm.shelfLocation} onChange={(e) => setCopyForm({ ...copyForm, shelfLocation: e.target.value })} className="p-2 border rounded text-sm" />
            <select value={copyForm.condition} onChange={(e) => setCopyForm({ ...copyForm, condition: e.target.value })} className="p-2 border rounded text-sm"><option value="Good">Good</option><option value="Fair">Fair</option></select>
            <button type="submit" className="bg-emerald-700 text-white rounded text-sm font-semibold py-2">+ Add Copy</button>
          </form>
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-100"><tr><th className="p-2">Acc No</th><th className="p-2">Shelf</th><th className="p-2">Status</th><th className="p-2">Change</th></tr></thead>
            <tbody className="divide-y">
              {activeBook.copies.map((c: any) => (
                <tr key={c.id}>
                  <td className="p-2 font-mono font-bold">{c.accessionNumber}</td><td className="p-2">{c.shelfLocation}</td><td className="p-2">{c.status}</td>
                  <td className="p-2"><select disabled={c.status === "BORROWED"} value={c.status} onChange={(e) => handleStatusChange(c.id, e.target.value)} className="border rounded p-1"><option value="AVAILABLE">AVAILABLE</option><option value="DAMAGED">DAMAGED</option><option value="LOST">LOST</option></select></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
