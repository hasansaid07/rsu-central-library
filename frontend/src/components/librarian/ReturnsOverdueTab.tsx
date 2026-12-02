"use client";
const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function ReturnsOverdueTab({ records, reload }: { records: any; reload: () => void }) {
  const token = () => localStorage.getItem("rsu_token");
  const now = new Date();

  const handleReturnItem = async (type: "student" | "teacher", itemId: string, accNo: string) => {
    const isDamaged = confirm("Ma waxyeello (Damaged) ayaa gaartay " + accNo + "?");
    const res = await fetch(API + "/api/circulation/return/" + type + "/" + itemId, {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + token() },
      body: JSON.stringify({ isDamaged, returnNotes: "" }),
    });
    if (res.ok) reload();
  };

  const handleOverdueFollowup = async (type: "student" | "teacher", txId: string) => {
    const actionTaken = prompt("Tallaabada la qaaday:");
    if (!actionTaken) return;
    const res = await fetch(API + "/api/circulation/overdue-action", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: "Bearer " + token() },
      body: JSON.stringify({ studentBorrowingId: type === "student" ? txId : null, teacherBorrowingId: type === "teacher" ? txId : null, actionTaken }),
    });
    if (res.ok) reload();
  };

  return (
    <div className="space-y-6">
      <div className="bg-white p-5 rounded-xl border overflow-x-auto">
        <h3 className="font-bold text-sm mb-3">Student Borrowing & Returns</h3>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b"><tr><th className="p-2">Tx #</th><th className="p-2">Student</th><th className="p-2">Due Date</th><th className="p-2">Copies</th></tr></thead>
          <tbody className="divide-y">
            {(records?.studentTx || []).map((tx: any) => (
              <tr key={tx.id}>
                <td className="p-2 font-mono">{tx.transactionNumber}</td><td className="p-2">{tx.student.firstName} {tx.student.lastName}</td>
                <td className="p-2">{new Date(tx.dueDate).toLocaleDateString()} {now > new Date(tx.dueDate) && <button onClick={() => handleOverdueFollowup("student", tx.id)} className="bg-red-600 text-white px-2 py-0.5 rounded ml-1">Follow-up</button>}</td>
                <td className="p-2 space-y-1">{tx.items.map((i: any) => <div key={i.id}>{i.copy.accessionNumber} - {i.status === "BORROWED" ? <button onClick={() => handleReturnItem("student", i.id, i.copy.accessionNumber)} className="bg-emerald-700 text-white px-2 py-0.5 rounded">Return</button> : i.status}</div>)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="bg-white p-5 rounded-xl border overflow-x-auto">
        <h3 className="font-bold text-sm mb-3">Teacher Borrowing & Returns</h3>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b"><tr><th className="p-2">Tx #</th><th className="p-2">Teacher</th><th className="p-2">Due Date</th><th className="p-2">Copies</th></tr></thead>
          <tbody className="divide-y">
            {(records?.teacherTx || []).map((tx: any) => (
              <tr key={tx.id}>
                <td className="p-2 font-mono">{tx.transactionNumber}</td><td className="p-2">{tx.teacher.fullName}</td>
                <td className="p-2">{new Date(tx.dueDate).toLocaleDateString()} {now > new Date(tx.dueDate) && <button onClick={() => handleOverdueFollowup("teacher", tx.id)} className="bg-red-600 text-white px-2 py-0.5 rounded ml-1">Follow-up</button>}</td>
                <td className="p-2 space-y-1">{tx.items.map((i: any) => <div key={i.id}>{i.copy.accessionNumber} - {i.status === "BORROWED" ? <button onClick={() => handleReturnItem("teacher", i.id, i.copy.accessionNumber)} className="bg-emerald-700 text-white px-2 py-0.5 rounded">Return</button> : i.status}</div>)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
