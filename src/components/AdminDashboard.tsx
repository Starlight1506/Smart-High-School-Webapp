/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Users, Award, Gift, MessageSquare, Plus, Lock, Unlock, Trash2, 
  Send, Calendar, DollarSign, ListFilter, UserPlus, CheckCircle, AlertTriangle 
} from 'lucide-react';
import { User, Material, ChatMessage, PurchaseLog } from '../types';

interface AdminDashboardProps {
  students: User[];
  materials: Material[];
  chatMessages: ChatMessage[];
  purchaseLogs: PurchaseLog[];
  addStudent: (fullName: string, uName: string, passwordStr: string, groupName: string) => { success: boolean; error?: string };
  toggleBlockStudent: (studentId: string) => void;
  deleteStudent: (studentId: string) => void;
  awardPointsAndCoins: (studentId: string, pointsAmount: number, coinsAmount: number) => void;
  sendChatMessage: (text: string, receiverId?: string) => void;
  payoutMonthlyRewards: () => { success: boolean; error?: string; winners?: any };
}

export function AdminDashboard({
  students,
  materials,
  chatMessages,
  purchaseLogs,
  addStudent,
  toggleBlockStudent,
  deleteStudent,
  awardPointsAndCoins,
  sendChatMessage,
  payoutMonthlyRewards,
}: AdminDashboardProps) {
  // Tabs
  const [activeTab, setActiveTab] = useState<'students' | 'payout' | 'purchases' | 'chat'>('students');
  const [chatType, setChatType] = useState<'group' | 'direct'>('group');
  const [selectedDirectUserId, setSelectedDirectUserId] = useState<string>('');

  // Form State
  const [showAddForm, setShowAddForm] = useState(false);
  const [newFullName, setNewFullName] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [newGroup, setNewGroup] = useState('10-A');
  const [formError, setFormError] = useState<string | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);

  // Award points form state
  const [awardPointsValue, setAwardPointsValue] = useState<number>(10);
  const [awardCoinsValue, setAwardCoinsValue] = useState<number>(5);

  // Chat message state
  const [msgInput, setMsgInput] = useState('');

  // Payout Simulator state
  const [payoutResult, setPayoutResult] = useState<any | null>(null);

  const handleCreateStudent = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    if (!newFullName.trim() || !newUsername.trim() || !newPassword.trim()) {
      setFormError('Iltimos, barcha maydonlarni to\'ldiring!');
      return;
    }

    const res = addStudent(newFullName, newUsername, newPassword, newGroup);
    if (res.success) {
      setFormSuccess(`Yangi o'quvchi ${newFullName} muvaffaqiyatli saqlandi! Boshlang'ich balans: 0 Smart Coin.`);
      setNewFullName('');
      setNewUsername('');
      setNewPassword('');
      setTimeout(() => {
        setShowAddForm(false);
        setFormSuccess(null);
      }, 2000);
    } else {
      setFormError(res.error || 'Xatolik yuz berdi!');
    }
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgInput.trim()) return;

    if (chatType === 'group') {
      sendChatMessage(msgInput);
    } else {
      if (!selectedDirectUserId) return;
      sendChatMessage(msgInput, selectedDirectUserId);
    }
    setMsgInput('');
  };

  const handleTriggerPayout = () => {
    const res = payoutMonthlyRewards();
    if (res.success) {
      setPayoutResult(res.winners);
      alert("🏆 Oylik reyting yakunlandi! 1, 2, 3-o'rinlarga jami mukofot ballari ko'chirildi va umumiy chatga e'lon yuborildi!");
    } else {
      alert(res.error || "Poyga mukofotlash tizimida xatolik yuz berdi!");
    }
  };

  // Group chat filter
  const filteredMessages = chatMessages.filter(msg => {
    if (chatType === 'group') {
      return msg.isGroup;
    } else {
      if (!selectedDirectUserId) return false;
      return (
        !msg.isGroup &&
        ((msg.senderId === 'admin-main' && msg.receiverId === selectedDirectUserId) ||
          (msg.senderId === selectedDirectUserId && msg.receiverId === 'admin-main'))
      );
    }
  });

  // Calculate some stats
  const totalStudentsCount = students.length;
  const activeBlockedCount = students.filter(s => s.isBlocked).length;
  const activeMaterialsCount = materials.length;
  const totalPurchasesSum = purchaseLogs.reduce((sum, log) => sum + log.price, 0);

  // Group students by group for display
  const studentGroups: { [key: string]: User[] } = {};
  students.forEach(st => {
    const gr = st.group || 'Noma\'lum';
    if (!studentGroups[gr]) {
      studentGroups[gr] = [];
    }
    studentGroups[gr].push(st);
  });

  // Target direct users (Teacher and Students) for chat selector
  const availableChatUsers = [
    { id: 'teacher-asadxoja', fullName: 'Asadxoja (O\'qituvchi)', role: 'teacher' },
    ...students.map(st => ({ id: st.id, fullName: `${st.fullName} (${st.group})`, role: 'student' }))
  ];

  return (
    <div className="w-full">
      {/* Top Banner stats with Vibrant Palette curves and borders */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8 mt-2">
        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex items-center gap-4 hover:shadow-md transition duration-200">
          <div className="p-3.5 bg-indigo-50 text-indigo-600 rounded-xl">
            <Users className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Jami O'quvchilar</p>
            <h3 className="text-xl font-black text-slate-800">{totalStudentsCount} nafar</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex items-center gap-4 hover:shadow-md transition duration-200">
          <div className="p-3.5 bg-indigo-50 text-indigo-600 rounded-xl">
            <Calendar className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Faol Mavzular</p>
            <h3 className="text-xl font-black text-slate-800">{activeMaterialsCount} ta dars</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex items-center gap-4 hover:shadow-md transition duration-200">
          <div className="p-3.5 bg-rose-50 text-rose-600 rounded-xl">
            <Lock className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Bloklanganlar</p>
            <h3 className="text-xl font-black text-slate-800">{activeBlockedCount} nafar</h3>
          </div>
        </div>

        <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex items-center gap-4 hover:shadow-md transition duration-200">
          <div className="p-3.5 bg-amber-50 text-amber-500 rounded-xl">
            <Gift className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Magazin Savdolari</p>
            <h3 className="text-xl font-black text-slate-800">{totalPurchasesSum} Coin</h3>
          </div>
        </div>
      </div>

      {/* Main Tabs Selection - Sleek modern segments bar */}
      <div className="flex flex-wrap p-1.5 bg-slate-100/90 rounded-2xl mb-8 gap-1.5 border border-slate-200/60 max-w-4xl">
        <button
          onClick={() => setActiveTab('students')}
          className={`px-4 py-2.5 font-bold text-xs md:text-sm rounded-xl transition flex items-center gap-2 cursor-pointer ${
            activeTab === 'students' 
              ? 'bg-indigo-600 text-white shadow-md' 
              : 'text-slate-600 hover:bg-white/50 hover:text-slate-900'
          }`}
        >
          <Users className="w-4 h-4" />
          O'quvchilarni Boshqarish
        </button>

        <button
          onClick={() => setActiveTab('payout')}
          className={`px-4 py-2.5 font-bold text-xs md:text-sm rounded-xl transition flex items-center gap-2 cursor-pointer ${
            activeTab === 'payout' 
              ? 'bg-indigo-600 text-white shadow-md' 
              : 'text-slate-650 hover:bg-white/50 hover:text-slate-900'
          }`}
        >
          <Award className="w-4 h-4" />
          Reyting Yakunlash (Yangi)
        </button>

        <button
          onClick={() => setActiveTab('purchases')}
          className={`px-4 py-2.5 font-bold text-xs md:text-sm rounded-xl transition flex items-center gap-2 cursor-pointer ${
            activeTab === 'purchases' 
              ? 'bg-indigo-600 text-white shadow-md' 
              : 'text-slate-655 hover:bg-white/50 hover:text-slate-900'
          }`}
        >
          <Gift className="w-4 h-4" />
          Do'kon Savdo Tarixi
        </button>

        <button
          onClick={() => setActiveTab('chat')}
          className={`px-4 py-2.5 font-bold text-xs md:text-sm rounded-xl transition flex items-center gap-2 cursor-pointer ${
            activeTab === 'chat' 
              ? 'bg-indigo-600 text-white shadow-md' 
              : 'text-slate-650 hover:bg-white/50 hover:text-slate-900'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          Aloqa & Chatlar
        </button>
      </div>

      {/* RENDER ACTIVE TAB */}
      {activeTab === 'students' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-100 shadow-sm">
            <div>
              <h2 className="text-lg font-bold text-slate-800">Tizimdagi O'quvchilar Ro'yxati</h2>
              <p className="text-xs text-slate-500 mt-0.5">O'quvchi hisoblarini bloklash, o'chirish yoki ballarini tahrirlash paneli.</p>
            </div>
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition duration-150-out flex items-center gap-1.5 shadow-sm shadow-blue-100"
            >
              <UserPlus className="w-4 h-4" />
              Yangi O'quvchi Qo'shish
            </button>
          </div>

          {/* Add Student Form */}
          {showAddForm && (
            <form onSubmit={handleCreateStudent} className="bg-white p-6 rounded-2xl border border-blue-100 shadow-md space-y-4 animate-fadeIn">
              <h3 className="font-bold text-slate-800 flex items-center gap-2 text-sm">
                <UserPlus className="w-5 h-5 text-blue-600" /> Yangi o'quvchi anketasi
              </h3>

              {formError && (
                <div className="p-3 bg-red-50 text-red-700 rounded-xl text-xs flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  {formError}
                </div>
              )}

              {formSuccess && (
                <div className="p-3 bg-green-50 text-green-700 rounded-xl text-xs flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 shrink-0" />
                  {formSuccess}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">To'liq ism-familiyasi</label>
                  <input
                    type="text"
                    required
                    placeholder="Masalan: Dilshod Aliyev"
                    value={newFullName}
                    onChange={(e) => setNewFullName(e.target.value)}
                    className="w-full text-slate-800 text-xs p-2.5 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-500 bg-slate-50/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Tizim Logini (Kirish ismi)</label>
                  <input
                    type="text"
                    required
                    placeholder="dilshod99"
                    value={newUsername}
                    onChange={(e) => setNewUsername(e.target.value)}
                    className="w-full text-slate-800 text-xs p-2.5 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-500 bg-slate-50/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Maxfiy parol</label>
                  <input
                    type="password"
                    required
                    placeholder="Parol kiritish"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full text-slate-800 text-xs p-2.5 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-500 bg-slate-50/50"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Guruh / Sinf</label>
                  <select
                    value={newGroup}
                    onChange={(e) => setNewGroup(e.target.value)}
                    className="w-full text-slate-800 text-xs p-2.5 rounded-lg border border-slate-200 focus:outline-none focus:border-blue-500 bg-slate-50/50"
                  >
                    <option value="9-A">9-A sinf</option>
                    <option value="9-B">9-B sinf</option>
                    <option value="10-A">10-A sinf</option>
                    <option value="10-B">10-B sinf</option>
                    <option value="11-A">11-A sinf</option>
                    <option value="11-B">11-B sinf</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-lg text-xs"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-lg text-xs"
                >
                  Saqlash (0 Smart Coin)
                </button>
              </div>
            </form>
          )}

          {/* Table display */}
          <div className="bg-white shadow-xs rounded-3xl border border-slate-200 overflow-hidden">
            <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex flex-wrap gap-4 items-center justify-between">
              <span className="text-xs font-bold text-slate-700 uppercase">Hozirdagi o'quvchilar ro'yxati</span>
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-500">Sinov uchun mukofotlash miqdori:</span>
                <input 
                  type="number" 
                  value={awardPointsValue}
                  onChange={(e) => setAwardPointsValue(Number(e.target.value))}
                  className="w-14 p-1 text-xs border border-slate-200 rounded text-center font-bold"
                  title="Points" 
                />
                <span className="text-xs text-slate-500">Ball,</span>
                <input 
                  type="number" 
                  value={awardCoinsValue}
                  onChange={(e) => setAwardCoinsValue(Number(e.target.value))}
                  className="w-14 p-1 text-xs border border-slate-200 rounded text-center font-bold text-amber-600"
                  title="Smart Coins" 
                />
                <span className="text-xs text-slate-500">Coin</span>
              </div>
            </div>

            {students.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-sm">
                O'quvchilar yo'q. Birinchisini yuqoridagi formadan qo'shing!
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-slate-400 text-xs font-semibold border-b border-slate-100 uppercase">
                      <th className="p-4">Rasm & Ism</th>
                      <th className="p-4">Login</th>
                      <th className="p-4">Parol</th>
                      <th className="p-4">Guruh</th>
                      <th className="p-4 text-center">Toplangan Ballar</th>
                      <th className="p-4 text-center">Smart Coins</th>
                      <th className="p-4 text-center">Sinov Mukofoti</th>
                      <th className="p-4 text-right">Amallar</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700 text-sm">
                    {students.map((st) => (
                      <tr key={st.id} className={`hover:bg-slate-50/50 transition duration-150-out ${st.isBlocked ? 'bg-slate-100/50 opacity-90' : ''}`}>
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 overflow-hidden shrink-0 flex items-center justify-center text-blue-600 font-bold">
                              {st.profileImage ? (
                                <img src={st.profileImage} alt={st.fullName} className="w-full h-full object-cover" referrerpolicy="no-referrer" />
                              ) : (
                                st.fullName.charAt(0)
                              )}
                            </div>
                            <div>
                              <p className="font-semibold text-slate-800 flex items-center gap-1.5">
                                {st.fullName}
                                {st.isBlocked && (
                                  <span className="bg-rose-100 text-rose-700 px-1.5 py-0.5 rounded text-[10px] font-bold">
                                    Bloklangan
                                  </span>
                                )}
                              </p>
                              <p className="text-xs text-slate-400">Qo'shildi: {new Date(st.createdAt).toLocaleDateString('uz-UZ')}</p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 font-mono text-xs">{st.username}</td>
                        <td className="p-4 text-slate-400 font-mono text-xs">{st.password}</td>
                        <td className="p-4">
                          <span className="bg-blue-50 text-blue-700 font-medium px-2.5 py-1 rounded-full text-xs">
                            {st.group}
                          </span>
                        </td>
                        <td className="p-4 text-center font-bold text-indigo-600">{st.points} Ball</td>
                        <td className="p-4 text-center">
                          <span className="inline-flex items-center gap-1 font-bold text-amber-500 bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-100 text-xs">
                            Coins: {st.smartCoins}
                          </span>
                        </td>
                        <td className="p-4 text-center">
                          <button
                            onClick={() => awardPointsAndCoins(st.id, awardPointsValue, awardCoinsValue)}
                            className="bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 text-[11px] font-bold px-2 py-1 rounded transition"
                            title="Ball va Smart Coin yuborish"
                          >
                            +{awardPointsValue} B / +{awardCoinsValue} C
                          </button>
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {/* Block Toggle Lock Button */}
                            <button
                              onClick={() => toggleBlockStudent(st.id)}
                              className={`p-1.5 rounded-lg transition ${
                                st.isBlocked 
                                  ? 'bg-rose-100 hover:bg-rose-200 text-rose-700' 
                                  : 'bg-slate-100 hover:bg-slate-200 text-slate-500 hover:text-slate-700'
                              }`}
                              title={st.isBlocked ? "Blokdan ochish" : "Bloklash"}
                            >
                              {st.isBlocked ? <Lock className="w-4 h-4" /> : <Unlock className="w-4 h-4" />}
                            </button>

                            {/* Delete Trash Button */}
                            <button
                              onClick={() => {
                                if (confirm(`Haqiqatdan ham ${st.fullName} o'quvchini butunlay o'chirib tashlamoqchimisiz?`)) {
                                  deleteStudent(st.id);
                                }
                              }}
                              className="p-1.5 rounded-lg bg-slate-100 hover:bg-red-50 text-slate-500 hover:text-red-600 transition"
                              title="O'chirish"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {activeTab === 'payout' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-6">
          <div className="border-b border-slate-100 pb-4">
            <h2 className="text-lg font-bold text-slate-800">Taqdirlash va Komissiya Bo'limi</h2>
            <p className="text-xs text-slate-500 mt-1">
              O'quv markazi tomonidan faol o'quvchilarni rag'batlantirish tizimi. 
              Agar o'quvchi umumiy reytingda uchinchi yoki undan yuqori o'rinni egallasa, ular mukofotlanadi.
            </p>
          </div>

          <div className="bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-2xl p-6 shadow-md grid grid-cols-1 md:grid-cols-3 gap-6 relative overflow-hidden">
            <div className="absolute -right-10 -bottom-10 opacity-10 font-bold text-9xl">SHS</div>
            
            <div className="space-y-2 border-r border-white/20 pr-4">
              <div className="flex gap-2 items-center">
                <span className="text-3xl">🥇</span>
                <span className="font-extrabold text-lg">1-O'rin G'olibi</span>
              </div>
              <p className="text-2xl font-black">50 Smart Coin</p>
              <p className="text-xs text-white/80">Oylik eng yuqori ball sohibining hisobiga avtomatik qo'shiladi.</p>
            </div>

            <div className="space-y-2 border-r border-white/20 pr-4 pl-0 md:pl-4">
              <div className="flex gap-2 items-center">
                <span className="text-3xl">🥈</span>
                <span className="font-extrabold text-lg">2-O'rin G'olibi</span>
              </div>
              <p className="text-2xl font-black">25 Smart Coin</p>
              <p className="text-xs text-white/80 font-normal">Ikkinchi o'rindagi o'quvchining shaxsiy balansiga ko'chiriladi.</p>
            </div>

            <div className="space-y-2 pl-0 md:pl-4">
              <div className="flex gap-2 items-center">
                <span className="text-3xl">🥉</span>
                <span className="font-extrabold text-lg">3-O'rin G'olibi</span>
              </div>
              <p className="text-2xl font-black">13 Smart Coin</p>
              <p className="text-xs text-white/80">Uchinchi o'rindagi tirishqoq talabaning balans hisobiga tushadi.</p>
            </div>
          </div>

          <div className="bg-slate-50 p-6 rounded-2xl border border-slate-200 text-center max-w-xl mx-auto space-y-4">
            <Award className="w-12 h-12 text-indigo-500 mx-auto" />
            <h3 className="font-bold text-slate-800 text-base">Oylik Mukofotlarni Tarqatishni Simulyatsiya Qilish</h3>
            <p className="text-xs text-slate-500 leading-relaxed">
              Ushbu tugmani bosganingizda, tizim maktabdagi barcha o'quvchilar ballarini solishtiradi, g'oliblar ro'yxatini aniqlab, 
              mukofot koinlarini balanslariga yozib qayd etadi hamda guruh chati orqali rasmiy e'lon beradi.
            </p>
            <button
              onClick={handleTriggerPayout}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs py-3 px-6 rounded-xl shadow-md cursor-pointer transition"
            >
              🏆 Hozirgi Top O'quvchilarni Mukofotlash
            </button>
          </div>

          {payoutResult && (
            <div className="bg-green-50 border border-green-200 rounded-xl p-5 max-w-xl mx-auto space-y-3">
              <p className="text-sm font-bold text-green-800 flex items-center gap-1.5 justify-center">
                <CheckCircle className="w-5 h-5 text-green-600" />
                Hisob kitob muvaffaqiyatli tantana qilindi!
              </p>
              <div className="divide-y divide-green-100 text-xs text-green-800">
                <div className="py-2 flex justify-between font-semibold">
                  <span>🥇 1-o'rin: {payoutResult.first.name}</span>
                  <span>+50 Coins hisoblandi</span>
                </div>
                {payoutResult.second && (
                  <div className="py-2 flex justify-between font-semibold">
                    <span>🥈 2-o'rin: {payoutResult.second.name}</span>
                    <span>+25 Coins hisoblandi</span>
                  </div>
                )}
                {payoutResult.third && (
                  <div className="py-2 flex justify-between font-semibold">
                    <span>🥉 3-o'rin: {payoutResult.third.name}</span>
                    <span>+13 Coins hisoblandi</span>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'purchases' && (
        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm space-y-4">
          <div>
            <h2 className="text-lg font-bold text-slate-800">Students Do'kon Savdolari Logi</h2>
            <p className="text-xs text-slate-500 mt-0.5">O'quvchilar tomonidan Smart Coin evaziga sotib olingan barcha kiyimlar va imtiyozlar.</p>
          </div>

          {purchaseLogs.length === 0 ? (
            <div className="p-8 text-center text-slate-400 text-sm border-2 border-dashed border-slate-100 rounded-xl">
              Hozircha o'quvchilar tomonidan biror narsa harid qilinmadi.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 text-slate-400 uppercase font-bold border-b border-slate-100">
                    <th className="p-3">Sana & Vaqt</th>
                    <th className="p-3">O'quvchi</th>
                    <th className="p-3">Sotib olingan Tovarlar</th>
                    <th className="p-3 text-right">Amaldagi Narxi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {purchaseLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50/40">
                      <td className="p-3 font-mono text-slate-500">{log.date}</td>
                      <td className="p-3 font-bold text-slate-800">{log.studentName}</td>
                      <td className="p-3 text-slate-700 font-semibold">{log.itemName}</td>
                      <td className="p-3 text-right text-amber-600 font-bold">-{log.price} Smart Coin</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {activeTab === 'chat' && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[500px]">
          {/* Left users panel */}
          <div className="md:col-span-4 border-r border-slate-100 p-4 space-y-4">
            <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider mb-2">Suhbat turini tanlang</h3>
            
            <div className="space-y-1">
              <button
                onClick={() => setChatType('group')}
                className={`w-full text-left p-3 rounded-xl text-xs font-bold transition flex items-center gap-2.5 ${
                  chatType === 'group' 
                    ? 'bg-blue-50 text-blue-700' 
                    : 'hover:bg-slate-50 text-slate-600'
                }`}
              >
                <div className="w-8 h-8 rounded-lg bg-blue-100 text-blue-700 flex items-center justify-center font-bold">G</div>
                <div>
                  <p className="font-bold">Sinergiya (Umumiy Guruh)</p>
                  <p className="text-[10px] text-slate-400 font-normal">Barcha a'zolar ochiq suhbati</p>
                </div>
              </button>

              <div className="pt-4 border-t border-slate-100 mt-4">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">Shaxsiy xabarlar</span>
                <div className="max-h-[300px] overflow-y-auto space-y-1">
                  {availableChatUsers.map((user) => (
                    <button
                      key={user.id}
                      onClick={() => {
                        setChatType('direct');
                        setSelectedDirectUserId(user.id);
                      }}
                      className={`w-full text-left p-2.5 rounded-lg text-xs transition flex items-center gap-2 ${
                        chatType === 'direct' && selectedDirectUserId === user.id
                          ? 'bg-indigo-50 text-indigo-700'
                          : 'hover:bg-slate-50 text-slate-600'
                      }`}
                    >
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                        user.role === 'teacher' ? 'bg-indigo-100 text-indigo-700' : 'bg-emerald-150 bg-emerald-50 text-emerald-700'
                      }`}>
                        {user.fullName.charAt(0)}
                      </div>
                      <span className="font-medium truncate">{user.fullName}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right chat logs area */}
          <div className="md:col-span-8 flex flex-col min-h-[500px]">
            <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center shrink-0">
              <div>
                <h4 className="font-bold text-slate-800 text-sm">
                  {chatType === 'group' ? 'Umumiy Maktab Guruhi' : 'Shaxsiy Suhbatdoshingiz'}
                </h4>
                <p className="text-[10px] text-slate-400">
                  {chatType === 'group' 
                    ? "Barcha o'qituvchi, o'quvchi va ma'murlar ishtirokidagi suhbat" 
                    : `Admin <=> ${availableChatUsers.find(u => u.id === selectedDirectUserId)?.fullName || 'Suhbatdosh'} shaxsiy suhbati`}
                </p>
              </div>
            </div>

            {/* Message Flow */}
            <div className="flex-1 p-4 overflow-y-auto bg-slate-50/30 space-y-3 max-h-[360px]">
              {filteredMessages.length === 0 ? (
                <div className="h-full flex items-center justify-center text-slate-400 text-xs">
                  Xabarlar mavjud emas. Suhbatni birinchi bo'lib boshlang!
                </div>
              ) : (
                filteredMessages.map((msg) => {
                  const isAdminSelf = msg.senderId === 'admin-main';
                  return (
                    <div
                      key={msg.id}
                      className={`flex gap-2.5 max-w-[85%] ${
                        isAdminSelf ? 'ml-auto flex-row-reverse' : 'mr-auto'
                      }`}
                    >
                      {/* Avatar */}
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold select-none shrink-0 border ${
                        isAdminSelf 
                          ? 'bg-blue-600 text-white' 
                          : msg.senderRole === 'teacher'
                            ? 'bg-indigo-100 text-indigo-700 border-indigo-200'
                            : 'bg-emerald-100 text-emerald-700 border-emerald-200'
                      }`}>
                        {msg.senderName.charAt(0)}
                      </div>

                      {/* Msg text wrapper */}
                      <div className="space-y-1">
                        <div className={`text-[10px] text-slate-400 ${isAdminSelf ? 'text-right' : ''}`}>
                          {msg.senderName} <span className="font-semibold text-slate-400/80">({msg.senderRole})</span>
                        </div>
                        <div className={`p-3 rounded-2xl text-xs whitespace-pre-wrap ${
                          isAdminSelf 
                            ? 'bg-blue-600 text-white rounded-tr-none shadow-sm' 
                            : 'bg-white text-slate-800 border border-slate-250 rounded-tl-none shadow-sm'
                        }`}>
                          {msg.text}
                        </div>
                        <div className={`text-[9px] text-slate-350 ${isAdminSelf ? 'text-right' : ''}`}>
                          {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Send Message Input */}
            <form onSubmit={handleSendChat} className="p-3 border-t border-slate-100 bg-white flex gap-2 shrink-0">
              <input
                type="text"
                required
                placeholder={chatType === 'group' ? "Sinf uchun xabar yuboring..." : "Shaxsiy xabar yuborish..."}
                value={msgInput}
                onChange={(e) => setMsgInput(e.target.value)}
                className="flex-1 px-4 py-2.5 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-blue-500 text-slate-800"
              />
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white p-2.5 rounded-xl transition shadow-inner shrink-0"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
