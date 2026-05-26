/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { LogIn, ShieldAlert, GraduationCap, School } from 'lucide-react';

interface LoginViewProps {
  onLogin: (username: string, passwordStr: string) => { success: boolean; error?: string };
}

export function LoginView({ onLogin }: LoginViewProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    // Minor delay for polished transition effect
    setTimeout(() => {
      const res = onLogin(username, password);
      setIsLoading(false);
      if (!res.success && res.error) {
        setError(res.error);
      }
    }, 450);
  };

  return (
    <div id="login-container" className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div id="login-card" className="bg-white rounded-3xl shadow-xl w-full max-w-md p-8 border border-slate-200 relative overflow-hidden">
        {/* Decorative Top Accent */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-indigo-600"></div>

        {/* Logo Section */}
        <div className="text-center mb-8">
          <div className="mx-auto w-16 h-16 bg-indigo-600 text-white rounded-xl flex items-center justify-center font-black text-lg shadow-lg shadow-indigo-100 mb-4">
            SH
          </div>
          <h1 className="text-2xl font-black text-indigo-900 tracking-tight">Smart High School</h1>
          <p className="text-xs text-slate-500 mt-1">Interaktiv maktab boshqaruv va reyting tizimi</p>
        </div>

        {/* Info Credentials Alerts - Completely safe, keeping only Admin & Teacher without annoying banners */}
        <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 mb-6 text-xs text-slate-600">
          <p className="font-bold text-indigo-900 flex items-center gap-1.5 mb-1">
            <GraduationCap className="w-4 h-4 text-indigo-600" /> Tizim hisoblari haqida:
          </p>
          <p>• Administrator va O'qituvchi hisoblari maxsus tayinlangan.</p>
          <p className="mt-1">• O'quvchilar Administrator tomonidan ro'yxatdan o'tkazilgandan so'ng, ularga berilgan kirish ma'lumotlari orqali kiradilar.</p>
        </div>

        {/* Error notification */}
        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3.5 rounded-xl mb-6 text-xs flex items-start gap-2 animate-shake">
            <ShieldAlert className="w-4 h-4 shrink-0 text-rose-500 mt-0.5" />
            <div>
              <p className="font-bold text-rose-900">Kirish muvaffaqiyatsiz tugadi</p>
              <p className="text-[11px] opacity-90">{error}</p>
            </div>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">
              Foydalanuvchi nomi (Login)
            </label>
            <input
              type="text"
              required
              placeholder="Admin, Asadxoja yoki o'quvchi logini"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-800 text-xs md:text-sm focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition duration-150-out"
            />
          </div>

          <div>
            <div className="flex justify-between items-center mb-1.5">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                Maxfiy Parol
              </label>
            </div>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 bg-slate-50/50 text-slate-800 text-xs md:text-sm focus:outline-none focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 transition duration-150-out"
            />
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 px-4 rounded-xl shadow-lg shadow-indigo-100 transition duration-150-out flex items-center justify-center gap-2 text-xs md:text-sm cursor-pointer disabled:opacity-50"
          >
            {isLoading ? (
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <>
                <LogIn className="w-4 h-4" />
                Hisobga kirish
              </>
            )}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-slate-100 text-center">
          <p className="text-[11px] text-slate-400 flex items-center justify-center gap-1">
            <School className="w-3.5 h-3.5 text-slate-400" />
            Smart High School © 2026 • Barcha huquqlar himoyalangan.
          </p>
        </div>
      </div>
    </div>
  );
}
