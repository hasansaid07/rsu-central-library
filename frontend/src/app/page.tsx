"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export default function UniversityLoginPage() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await fetch(API + "/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Gelitaanku wuu fashilmay.");
        setLoading(false);
        return;
      }

      localStorage.setItem("rsu_token", data.token);
      localStorage.setItem("rsu_user", JSON.stringify(data.user));

      if (data.user.role === "ADMIN") {
        router.push("/admin/dashboard");
      } else {
        router.push("/librarian/dashboard");
      }
    } catch (err) {
      setError("Server-ka lama xiriiri karo.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      <header className="bg-gradient-to-r from-[#0a4d8c] to-[#1268b3] text-white py-5 px-6 shadow-md">
        <div className="max-w-5xl mx-auto flex items-center gap-4">
          <div className="w-16 h-16 bg-white rounded-full p-1.5 flex items-center justify-center shadow-md shrink-0">
            <img src="/rsu-logo.png" alt="Red Sea University Logo" className="w-full h-full object-contain rounded-full" />
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Red Sea University</h1>
            <p className="text-blue-100 text-sm sm:text-base font-normal">Central Library Management System</p>
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 overflow-hidden">
          <div className="bg-slate-50 border-b border-slate-200 px-8 py-5 text-center">
            <div className="w-20 h-20 bg-white rounded-full p-1.5 mx-auto mb-3 shadow border border-slate-200 flex items-center justify-center">
              <img src="/rsu-logo.png" alt="Red Sea University Logo" className="w-full h-full object-contain rounded-full" />
            </div>
            <h2 className="text-lg font-bold text-slate-800">Staff & Admin Sign In</h2>
            <p className="text-xs text-slate-500 mt-0.5">Ku soo gal akoonkaaga maktabadda jaamacadda</p>
          </div>

          <div className="p-8">
            {error && (
              <div className="bg-red-50 border-l-4 border-red-600 text-red-700 p-3.5 rounded mb-5 text-sm">{error}</div>
            )}

            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">Username</label>
                <input type="text" required placeholder="Gali username-kaaga (tusaale: admin)" value={username} onChange={(e) => setUsername(e.target.value)} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-slate-900 text-sm focus:outline-none focus:border-[#0a4d8c] focus:ring-2 focus:ring-blue-100" />
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">Password</label>
                <input type="password" required placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} className="w-full px-4 py-2.5 rounded-lg border border-slate-300 text-slate-900 text-sm focus:outline-none focus:border-[#0a4d8c] focus:ring-2 focus:ring-blue-100" />
              </div>
              <button type="submit" disabled={loading} className="w-full bg-[#0a4d8c] hover:bg-[#083b6c] text-white font-semibold py-2.5 rounded-lg transition text-sm shadow-sm disabled:opacity-50">
                {loading ? "Waa la hubinayaa..." : "Soo Gal Nidaamka (Sign In)"}
              </button>
            </form>

            <div className="mt-6 pt-4 border-t border-slate-100 text-center text-xs text-slate-400">
              © 2026 Red Sea University • Central Library Services
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
