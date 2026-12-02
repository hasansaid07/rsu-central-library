"use client";
export default function OverviewTab({ stats }: { stats: any }) {
  const cards = [
    { label: "Total Book Titles", val: stats.totalTitles ?? 0 },
    { label: "Physical Book Copies", val: stats.totalCopies ?? 0 },
    { label: "Available Copies", val: stats.availableCopies ?? 0 },
    { label: "Borrowed Copies", val: stats.borrowedCopies ?? 0 },
    { label: "Total Students", val: stats.totalStudents ?? 0 },
    { label: "Total Teachers", val: stats.totalTeachers ?? 0 },
    { label: "Total Librarians", val: stats.totalLibrarians ?? 0 },
    { label: "Student Active Loans", val: stats.currentStudentBorrowings ?? 0 },
    { label: "Teacher Active Loans", val: stats.currentTeacherBorrowings ?? 0 },
    { label: "Overdue Books", val: stats.overdueBooks ?? 0 },
    { label: "Total Thesis Records", val: stats.totalTheses ?? 0 },
  ];

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {cards.map((c, i) => (
          <div key={i} className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
            <span className="text-xs font-medium text-slate-500">{c.label}</span>
            <p className="text-2xl font-bold text-[#0a4d8c] mt-1">{c.val}</p>
          </div>
        ))}
      </div>
      <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
        <h3 className="font-bold text-sm text-[#0a2540] mb-3">Recent System Activities (Audit Logs)</h3>
        <table className="w-full text-left text-xs">
          <thead className="bg-slate-50 border-b text-slate-600">
            <tr><th className="p-2.5">Action</th><th className="p-2.5">Description</th><th className="p-2.5">Role</th><th className="p-2.5">Time</th></tr>
          </thead>
          <tbody className="divide-y">
            {(stats.recentActivities || []).map((l: any) => (
              <tr key={l.id}><td className="p-2.5 font-mono font-semibold text-blue-700">{l.action}</td><td className="p-2.5">{l.description}</td><td className="p-2.5">{l.userRole}</td><td className="p-2.5 text-slate-500">{new Date(l.createdAt).toLocaleString()}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
