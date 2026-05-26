/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { 
  Trophy, BookOpen, Gift, MessageSquare, User, Lock, 
  Send, Camera, Save, ShoppingBag, Eye, Star, AlertTriangle, Key,
  History, TrendingUp, TrendingDown
} from 'lucide-react';
import { User as UserType, Material, ChatMessage, ShopItem, CoinTransaction } from '../types';
import { INITIAL_SHOP_ITEMS } from '../initialData';

interface StudentDashboardProps {
  currentUser: UserType;
  students: UserType[];
  materials: Material[];
  chatMessages: ChatMessage[];
  purchaseShopItem: (studentId: string, itemId: string, itemName: string, price: number) => { success: boolean; error?: string };
  updateProfileImage: (studentId: string, base64Data: string) => void;
  updateProfileInfo: (studentId: string, newFullName: string, newPassword?: string) => void;
  sendChatMessage: (text: string, receiverId?: string) => void;
  coinTransactions: CoinTransaction[];
}

export function StudentDashboard({
  currentUser,
  students,
  materials,
  chatMessages,
  purchaseShopItem,
  updateProfileImage,
  updateProfileInfo,
  sendChatMessage,
  coinTransactions,
}: StudentDashboardProps) {
  // Tabs
  const [activeTab, setActiveTab] = useState<'rating' | 'lessons' | 'shop' | 'chat' | 'profile' | 'coin-history'>('rating');
  const [ratingSubTab, setRatingSubTab] = useState<'group' | 'overall'>('group');
  const [chatType, setChatType] = useState<'group' | 'teacher'>('group');

  // Profile Edit fields
  const [editFullName, setEditFullName] = useState(currentUser.fullName);
  const [editPassword, setEditPassword] = useState(currentUser.password || '');
  const [profileSuccess, setProfileSuccess] = useState<string | null>(null);

  // Chat message input
  const [studentChatMsg, setStudentChatMsg] = useState('');

  // Image Ref
  const profileInputRef = useRef<HTMLInputElement>(null);

  const handleProfileImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      
      // Safety size check
      if (file.size > 3 * 1024 * 1024) {
        alert("Fayl hajmi juda katta! Profil rasmi uchun 3MB-dan kichik rasm yuklang.");
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new window.Image();
        img.onload = () => {
          // Compress the image to a small 128x128 canvas for persistent storage (saves space in localStorage)
          const canvas = document.createElement('canvas');
          const ctx = canvas.getContext('2d');
          const size = 128;
          canvas.width = size;
          canvas.height = size;
          
          if (ctx) {
            // Draw cropped center square
            const sourceSize = Math.min(img.width, img.height);
            const sourceX = (img.width - sourceSize) / 2;
            const sourceY = (img.height - sourceSize) / 2;
            
            ctx.drawImage(
              img, 
              sourceX, sourceY, sourceSize, sourceSize, 
              0, 0, size, size
            );
            
            const compressedBase64 = canvas.toDataURL('image/jpeg', 0.82);
            updateProfileImage(currentUser.id, compressedBase64);
          }
        };
        img.src = event.target?.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  const handleUpdateProfile = (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSuccess(null);

    if (!editFullName.trim()) {
      alert("Ism-familiyani bo'sh qoldirish mumkin emas!");
      return;
    }

    updateProfileInfo(currentUser.id, editFullName, editPassword);
    setProfileSuccess("Profil muvaffaqiyatli tahrirlandi!");
    setTimeout(() => setProfileSuccess(null), 2500);
  };

  const handleBuyItem = (item: ShopItem) => {
    // Block check
    if (currentUser.isBlocked) {
      alert("Ta'qiqlangan! Akkauntingiz bloklangani sababli do'kondan narsa xarid qila olmaysiz.");
      return;
    }

    if (confirm(`Rostdan ham "${item.name}" itemini ${item.price} Smart Coin evaziga sotib olasizmi?`)) {
      const res = purchaseShopItem(currentUser.id, item.id, item.name, item.price);
      if (res.success) {
        alert(`Tabriklaymiz! "${item.name}" muvaffaqiyatli xarid qilindi! Tovaringiz maktab idorasiga yetkaziladi.`);
      } else {
        alert(res.error || "Sotib olishda xatolik yuz berdi.");
      }
    }
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentChatMsg.trim()) return;

    if (chatType === 'group') {
      sendChatMessage(studentChatMsg);
    } else {
      // Direct message with the Teacher (Asadxoja)
      sendChatMessage(studentChatMsg, 'teacher-asadxoja');
    }
    setStudentChatMsg('');
  };

  // Chat message filters
  const filteredMessages = chatMessages.filter(msg => {
    if (chatType === 'group') {
      return msg.isGroup;
    } else {
      // Chat history between student (myself) and teacher (Asadxoja)
      return (
        !msg.isGroup &&
        ((msg.senderId === currentUser.id && msg.receiverId === 'teacher-asadxoja') ||
          (msg.senderId === 'teacher-asadxoja' && msg.receiverId === currentUser.id))
      );
    }
  });

  // Calculations for Rankings
  // Filter and sort students inside the active group
  const groupStudentsList = students
    .filter(st => st.group === currentUser.group)
    .sort((a, b) => b.points - a.points);

  const overallStudentsList = [...students].sort((a, b) => b.points - a.points);

  const groupRankIndex = groupStudentsList.findIndex(s => s.id === currentUser.id) + 1;
  const overallRankIndex = overallStudentsList.findIndex(s => s.id === currentUser.id) + 1;

  // Transaction History Math
  const studentTxs = coinTransactions ? coinTransactions.filter(tx => tx.studentId === currentUser.id) : [];
  const totalEarned = studentTxs
    .filter(tx => tx.amount > 0)
    .reduce((sum, tx) => sum + tx.amount, 0);
  const totalSpent = Math.abs(
    studentTxs
      .filter(tx => tx.amount < 0)
      .reduce((sum, tx) => sum + tx.amount, 0)
  );

  return (
    <div className="w-full relative">
      {/* Block Alert Banner */}
      {currentUser.isBlocked && (
        <div className="bg-rose-50 border-2 border-rose-200 rounded-2xl p-5 mb-8 flex items-start gap-4 shadow-sm animate-shake">
          <div className="p-3 bg-rose-100 text-rose-700 rounded-xl shrink-0">
            <Lock className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-extrabold text-rose-800 text-sm md:text-base">Akkauntingiz Blok Holatida! 🔒</h4>
            <p className="text-xs text-rose-700 leading-relaxed mt-1">
              Hurmatli o'quvchi, qoidabuzarlik yoki to'lov kechikishi sababli tizim administratori tomonidan hisobingiz cheklangan. 
              <strong> Video darslarni tomosha qilish va Smart do'kondan qog'ozlar yoki kiyimlar sotib olish imkoniyatingiz vaqtincha muzlatilgan.</strong> 
              Siz hozirda faqat balansingiz, suhbatlar va maktab reytingini ko'rishingiz mumkin. Savollar bo'yicha ma'muriyat bilan ulashing.
            </p>
          </div>
        </div>
      )}

      {/* Student Overview Header */}
      <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs mb-8 flex flex-col md:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-4 flex-wrap justify-center md:justify-start">
          {/* Avatar frame */}
          <div className="relative group/avatar">
            <div className="w-16 h-16 rounded-full bg-slate-50 border-2 border-indigo-100 overflow-hidden shrink-0 flex items-center justify-center font-bold text-indigo-600 text-xl shadow-inner">
              {currentUser.profileImage ? (
                <img src={currentUser.profileImage} alt={currentUser.fullName} className="w-full h-full object-cover" referrerpolicy="no-referrer" />
              ) : (
                currentUser.fullName.charAt(0)
              )}
            </div>
            <button 
              onClick={() => {
                setActiveTab('profile');
                setTimeout(() => profileInputRef.current?.click(), 100);
              }}
              className="absolute -right-1.5 -bottom-1 p-1 bg-indigo-600 rounded-full text-white border-2 border-white hover:bg-indigo-700 transition cursor-pointer"
              title="Rasm yuklash"
            >
              <Camera className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-1 text-center md:text-left">
            <h2 className="text-xl font-black text-indigo-950 tracking-tight flex items-center gap-2 justify-center md:justify-start">
              {currentUser.fullName}
              <span className="bg-indigo-50 text-indigo-750 px-2.5 py-0.5 rounded-full text-[10px] font-black tracking-wider border border-indigo-100 uppercase">
                {currentUser.group} sinf
              </span>
            </h2>
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs text-slate-500">
              <span className="flex items-center gap-1 font-bold text-indigo-600">
                <Star className="w-4 h-4 fill-indigo-100" /> {currentUser.points} Reyting Ball
              </span>
              <span className="text-slate-300">•</span>
              <span>Guruhdagi o'rin: <strong className="text-slate-700 font-bold">#{groupRankIndex > 0 ? groupRankIndex : '-'}</strong></span>
              <span className="text-slate-300">•</span>
              <span>Umumiy o'rin: <strong className="text-slate-700 font-bold">#{overallRankIndex > 0 ? overallRankIndex : '-'}</strong></span>
            </div>
          </div>
        </div>

        {/* Top-Right Coin Balance - Highlighted */}
        <div id="student-main-balance" className="bg-amber-50 border border-amber-200/60 rounded-2xl py-3 px-5 text-center flex items-center gap-3 shadow-xs shrink-0 leading-tight">
          <div className="w-10 h-10 bg-amber-500 rounded-xl text-white flex items-center justify-center text-xl font-black shadow animate-bounce">
            $
          </div>
          <div className="text-left">
            <p className="text-[10px] font-extrabold text-amber-600 uppercase tracking-wider">Hisobingiz Balansi</p>
            <h3 className="text-lg font-black text-amber-700">{currentUser.smartCoins} <span className="text-xs font-bold font-sans">Coins</span></h3>
          </div>
        </div>
      </div>

      {/* Tabs Menu Navigation styled as sleek modern segments bar */}
      <div className="flex flex-wrap p-1.5 bg-slate-100/90 rounded-2xl mb-8 gap-1.5 border border-slate-200/60 max-w-4xl text-sm font-semibold">
        <button
          onClick={() => setActiveTab('rating')}
          className={`px-4 py-2.5 font-bold text-xs md:text-sm rounded-xl transition flex items-center gap-2 cursor-pointer ${
            activeTab === 'rating' 
              ? 'bg-indigo-600 text-white shadow-md' 
              : 'text-slate-650 hover:bg-white/50 hover:text-slate-900'
          }`}
        >
          <Trophy className="w-4 h-4" />
          Maktab Reytinglari
        </button>

        <button
          onClick={() => {
            if (currentUser.isBlocked) {
              alert("Akkauntingiz bloklanganligi sababli Video darslar yopiq!");
              return;
            }
            setActiveTab('lessons');
          }}
          disabled={currentUser.isBlocked}
          className={`px-4 py-2.5 font-bold text-xs md:text-sm rounded-xl transition flex items-center gap-2 cursor-pointer ${
            currentUser.isBlocked ? 'opacity-40 cursor-not-allowed' : ''
          } ${
            activeTab === 'lessons' 
              ? 'bg-indigo-600 text-white shadow-md' 
              : 'text-slate-650 hover:bg-white/50 hover:text-slate-900'
          }`}
          title={currentUser.isBlocked ? "Bloklangan" : ""}
        >
          <BookOpen className="w-4 h-4" />
          Video & PDF Darsliklar
          {currentUser.isBlocked && <Lock className="w-3.5 h-3.5 text-rose-500" />}
        </button>

        <button
          onClick={() => {
            if (currentUser.isBlocked) {
              alert("Akkauntingiz bloklanganligi sababli Smart Magazin yopiq!");
              return;
            }
            setActiveTab('shop');
          }}
          disabled={currentUser.isBlocked}
          className={`px-4 py-2.5 font-bold text-xs md:text-sm rounded-xl transition flex items-center gap-2 cursor-pointer ${
            currentUser.isBlocked ? 'opacity-40 cursor-not-allowed' : ''
          } ${
            activeTab === 'shop' 
              ? 'bg-indigo-600 text-white shadow-md' 
              : 'text-slate-650 hover:bg-white/50 hover:text-slate-900'
          }`}
          title={currentUser.isBlocked ? "Bloklangan" : ""}
        >
          <Gift className="w-4 h-4" />
          Smart Do'kon
          {currentUser.isBlocked && <Lock className="w-3.5 h-3.5 text-rose-500" />}
        </button>

        <button
          onClick={() => setActiveTab('coin-history')}
          className={`px-4 py-2.5 font-bold text-xs md:text-sm rounded-xl transition flex items-center gap-2 cursor-pointer ${
            activeTab === 'coin-history' 
              ? 'bg-indigo-600 text-white shadow-md' 
              : 'text-slate-700 hover:bg-white/50 hover:text-slate-900'
          }`}
        >
          <History className="w-4 h-4" />
          Coin Tarixi
        </button>

        <button
          onClick={() => setActiveTab('chat')}
          className={`px-4 py-2.5 font-bold text-xs md:text-sm rounded-xl transition flex items-center gap-2 cursor-pointer ${
            activeTab === 'chat' 
              ? 'bg-indigo-600 text-white shadow-md' 
              : 'text-slate-700 hover:bg-white/50 hover:text-slate-900'
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          Aloqa & Chatlar
        </button>

        <button
          onClick={() => setActiveTab('profile')}
          className={`px-4 py-2.5 font-bold text-xs md:text-sm rounded-xl transition flex items-center gap-2 cursor-pointer ${
            activeTab === 'profile' 
              ? 'bg-indigo-600 text-white shadow-md' 
              : 'text-slate-700 hover:bg-white/50 hover:text-slate-900'
          }`}
        >
          <User className="w-4 h-4" />
          Profil Sozlamalari
        </button>
      </div>

      {/* RENDER ACTIVE STUDENT CONTENT */}

      {/* 1. RATING TAB (Must be divided into 2 split sections representing Class and General school rankings) */}
      {activeTab === 'rating' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-br from-indigo-50 to-blue-50 border border-indigo-150 rounded-2xl p-5 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-[10px] font-extrabold text-blue-700 bg-blue-100 px-2 py-0.5 rounded uppercase tracking-wider">Tanlov qoidalari</span>
              <h3 className="font-bold text-slate-800 text-sm md:text-base">Oylik Top-3 Chempionlar uchun Smart Coinlar! 🏆</h3>
              <p className="text-xs text-slate-550 max-w-xl">
                Har oy yakunida umumiy maktab reytingida eng ko'p ball to'plagan 3 nafar o'quvchi avtomatik ravishda pul mukofotlarini oladi: 
                <strong> 1-o'rin (50 Coin)</strong>, <strong>2-o'rin (25 Coin)</strong>, <strong>3-o'rin (13 Coin)</strong>. Balingizni oshirish uchun darslarni o'zlashtiring!
              </p>
            </div>
            <div className="flex gap-2">
              <button
                onClick={() => setRatingSubTab('group')}
                className={`px-4 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${
                  ratingSubTab === 'group' 
                    ? 'bg-indigo-600 text-white shadow' 
                    : 'bg-white text-slate-650 hover:bg-slate-105 border border-slate-200'
                }`}
              >
                👥 Guruhim Reytingi ({currentUser.group})
              </button>
              <button
                onClick={() => setRatingSubTab('overall')}
                className={`px-4 py-2 text-xs font-bold rounded-xl transition cursor-pointer ${
                  ratingSubTab === 'overall' 
                    ? 'bg-indigo-600 text-white shadow' 
                    : 'bg-white text-slate-650 hover:bg-slate-105 border border-slate-200'
                }`}
              >
                🌍 Maktab Umumiy Reytingi
              </button>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm space-y-4">
            <h3 className="font-extrabold text-slate-800 text-base flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-500 animate-bounce" />
              {ratingSubTab === 'group' 
                ? `Sizning "${currentUser.group}" Guruhingizdagi O'quvchilar Reytingi` 
                : 'Barcha Maktab O\'quvchilari O\'rtasidagi Umumiy Reyting'}
            </h3>

            {(ratingSubTab === 'group' ? groupStudentsList : overallStudentsList).length === 0 ? (
              <p className="text-center text-slate-400 text-sm py-4">Reyting ballari kiritilmagan.</p>
            ) : (
              <div className="overflow-hidden border border-slate-100 rounded-xl">
                <div className="bg-slate-50 border-b border-slate-100 p-3 grid grid-cols-12 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-left">
                  <span className="col-span-2 text-center">Inom/O'rin</span>
                  <span className="col-span-6">Ism Familiya</span>
                  <span className="col-span-2 text-center">Guruh</span>
                  <span className="col-span-2 text-right pr-4">To'plangan ball</span>
                </div>

                <div className="divide-y divide-slate-100 text-slate-700 text-xs">
                  {(ratingSubTab === 'group' ? groupStudentsList : overallStudentsList).map((st, idx) => {
                    const rank = idx + 1;
                    const isSelf = st.id === currentUser.id;
                    
                    let bgDecoration = "";
                    let medal = "";
                    
                    if (st.isBlocked) {
                      bgDecoration = "opacity-75 bg-slate-50";
                    }

                    if (rank === 1) {
                      medal = "🥇";
                      if (ratingSubTab === 'overall') bgDecoration = "bg-amber-50/40";
                    } else if (rank === 2) {
                      medal = "🥈";
                      if (ratingSubTab === 'overall') bgDecoration = "bg-slate-50/40";
                    } else if (rank === 3) {
                      medal = "🥉";
                      if (ratingSubTab === 'overall') bgDecoration = "bg-amber-50/15";
                    }

                    return (
                      <div 
                        key={st.id} 
                        className={`p-3.5 grid grid-cols-12 items-center hover:bg-slate-50/35 transition ${bgDecoration} ${
                          isSelf ? 'ring-2 ring-indigo-500 ring-inset bg-indigo-50/20 font-bold' : ''
                        }`}
                      >
                        <span className="col-span-2 text-center text-sm font-black flex items-center justify-center gap-0.5">
                          {medal ? (
                            <span className="text-base select-none">{medal}</span>
                          ) : (
                            <span className="text-slate-400">#{rank}</span>
                          )}
                          {isSelf && <span className="text-[9px] text-indigo-700 bg-indigo-150 border px-1 rounded-md ml-0.5" title="Mening hisobim">Men</span>}
                        </span>

                        <div className="col-span-6 flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center overflow-hidden font-bold text-[11px] text-blue-600 border border-slate-200">
                            {st.profileImage ? (
                              <img src={st.profileImage} alt={st.fullName} className="w-full h-full object-cover" referrerpolicy="no-referrer" />
                            ) : (
                              st.fullName.charAt(0)
                            )}
                          </div>
                          <div>
                            <span className="font-semibold text-slate-800 text-xs md:text-sm">{st.fullName}</span>
                            {ratingSubTab === 'overall' && rank <= 3 && (
                              <span className="text-[9px] block text-amber-600 font-bold">
                                {rank === 1 ? '+50 Smart Coin kutilmoqda' : rank === 2 ? '+25 Smart Coin kutilmoqda' : '+13 Smart Coin kutilmoqda'}
                              </span>
                            )}
                          </div>
                        </div>

                        <span className="col-span-2 text-center">
                          <span className="bg-slate-100 font-mono text-[10px] px-2 py-0.5 rounded text-slate-600">
                            {st.group}
                          </span>
                        </span>

                        <span className="col-span-2 text-right pr-4 font-black text-indigo-600">
                          {st.points} ball
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. LESSONS TAB (Materials - Only accessible if NOT blocked) */}
      {activeTab === 'lessons' && !currentUser.isBlocked && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-fadeIn">
          {materials.length === 0 ? (
            <div className="bg-white p-8 border rounded-2xl text-center text-slate-400 text-sm col-span-3">
              Yuklatilgan darslar topilmadi.
            </div>
          ) : (
            materials.map((mat) => (
              <div key={mat.id} className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-center mb-3">
                    <span className="bg-blue-50 text-blue-700 px-2.5 py-0.5 rounded text-[10px] uppercase font-extrabold tracking-wider border">
                      {mat.type === 'url' ? 'Internet Havolasi' : mat.type === 'video_image' ? 'Video Kurs' : 'PDF Qo\'llanma'}
                    </span>
                    <span className="text-[10px] text-slate-400 font-semibold">{mat.date}</span>
                  </div>

                  <h3 className="font-bold text-slate-800 text-sm leading-snug">{mat.title}</h3>
                  <p className="text-xs text-slate-500 mt-2 line-clamp-3">{mat.description}</p>
                  
                  {mat.fileName && (
                    <div className="mt-3 p-2 bg-slate-50 rounded-lg border flex items-center justify-between text-[10px] text-slate-600 font-mono">
                      <span className="truncate max-w-[150px]">{mat.fileName}</span>
                      <strong className="bg-slate-200 px-1 py-0.2 rounded font-bold">{mat.fileSize}</strong>
                    </div>
                  )}
                </div>

                <div className="mt-4 pt-4 border-t border-slate-100">
                  {mat.type === 'url' ? (
                    <a 
                      href={mat.content} 
                      target="_blank" 
                      rel="noreferrer"
                      className="text-xs text-indigo-600 font-extrabold hover:underline block text-center bg-indigo-50 border border-indigo-100 rounded-lg py-2 transition"
                    >
                      Dars Havolasiga O'tish →
                    </a>
                  ) : (
                    <button 
                      onClick={() => alert(`Dars faylini tekshirish: \nFayl nomi: ${mat.fileName} \nHajmi: ${mat.fileSize} \n(Yuklangan qurilmangizning ichidagi dars materialidir!)`)}
                      className="w-full text-xs text-indigo-600 font-extrabold hover:underline block text-center bg-indigo-50 border border-indigo-100 rounded-lg py-2 transition"
                    >
                      Dars Faylini Ochish →
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* 3. SMART STORE (SHOP - Only accessible if NOT blocked) */}
      {activeTab === 'shop' && !currentUser.isBlocked && (
        <div className="space-y-6 animate-fadeIn">
          <div className="border-b pb-2">
            <h2 className="text-lg font-bold text-slate-800">Smart High School Koins do'koni 🛍️</h2>
            <p className="text-xs text-slate-500 mt-0.5">Yig'gan Smart Coinlaringiz evaziga dars imtiyozlari yoki maktab kiyimlarini harid qiling.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {INITIAL_SHOP_ITEMS.map((item) => {
              const canAfford = currentUser.smartCoins >= item.price;
              return (
                <div key={item.id} className="bg-white rounded-2xl border border-slate-100 p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between">
                  <div>
                    <div className="w-12 h-12 bg-amber-50 rounded-xl text-amber-500 flex items-center justify-center text-xl mb-4 font-black">
                      {item.iconName === 'Shirt' ? '👕' : item.iconName === 'CupSoda' ? '🥤' : item.iconName === 'FileCheck' ? '🎟️' : item.iconName === 'BookOpen' ? '📖' : item.iconName === 'PenTool' ? '🖋️' : '🧭'}
                    </div>

                    <div className="flex justify-between items-start mb-2">
                      <span className="text-[10px] bg-slate-100 px-2 py-0.5 rounded font-bold text-slate-500 uppercase">{item.category}</span>
                      <span className="font-extrabold text-amber-600 text-sm inline-flex items-center gap-0.5 bg-amber-50 px-2 py-0.5 rounded border border-amber-100">
                        🪙 {item.price} Coin
                      </span>
                    </div>

                    <h4 className="font-bold text-slate-800 text-sm md:text-base">{item.name}</h4>
                    <p className="text-xs text-slate-500 mt-1">{item.description}</p>
                  </div>

                  <button
                    onClick={() => handleBuyItem(item)}
                    disabled={!canAfford}
                    className={`w-full font-bold text-xs py-2.5 rounded-xl mt-5 transition border shadow-sm ${
                      canAfford 
                        ? 'bg-amber-500 hover:bg-amber-600 text-white border-amber-600 cursor-pointer' 
                        : 'bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed'
                    }`}
                  >
                    {canAfford ? 'Harid qilish 🪙' : 'Smart Coiningiz yetarli emas'}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 4. CHAT SUITE */}
      {activeTab === 'chat' && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[460px]">
          {/* Left panel */}
          <div className="md:col-span-4 border-r border-slate-100 p-4 space-y-4">
            <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider">Muloqot Guruhi</h3>
            
            <div className="space-y-1">
              <button
                onClick={() => setChatType('group')}
                className={`w-full text-left p-3 rounded-xl text-xs font-bold transition flex items-center gap-2.5 ${
                  chatType === 'group' ? 'bg-indigo-50 text-indigo-700' : 'hover:bg-slate-50 text-slate-600'
                }`}
              >
                <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">G</div>
                <div>
                  <p className="font-bold">Sinergiya (Umumiy Guruh)</p>
                  <p className="text-[10px] text-slate-400 font-normal">Ustozlar va administrator bilan</p>
                </div>
              </button>

              <button
                onClick={() => setChatType('teacher')}
                className={`w-full text-left p-3 rounded-xl text-xs font-bold transition flex items-center gap-2.5 ${
                  chatType === 'teacher' ? 'bg-indigo-50 text-indigo-700 font-bold' : 'hover:bg-slate-50 text-slate-600'
                }`}
              >
                <div className="w-8 h-8 rounded-full bg-blue-105 bg-blue-100 text-blue-700 flex items-center justify-center font-bold font-sans">A</div>
                <div>
                  <p className="font-bold">Asadxoja (Ustoz)</p>
                  <p className="text-[10px] text-slate-400 font-normal">Matematika & Fizika o'qituvchisi</p>
                </div>
              </button>
            </div>
          </div>

          {/* Right message log */}
          <div className="md:col-span-8 flex flex-col min-h-[460px]">
            <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
              <div>
                <h4 className="font-bold text-slate-800 text-sm">
                  {chatType === 'group' ? 'Umumiy Maktab Guruhi' : "Asadxoja Ustoz bilan Shaxsiy Chat"}
                </h4>
                <p className="text-[10px] text-slate-400">
                  {chatType === 'group' 
                    ? "Guruhdagi barcha ustoz va ma'murlar xabarlari" 
                    : "Sizning ustozingiz bilan sirlashish va vazifa so'rash xonasi"}
                </p>
              </div>
            </div>

            {/* Msg display */}
            <div className="flex-1 p-4 overflow-y-auto bg-slate-50/30 space-y-3 max-h-[300px]">
              {filteredMessages.length === 0 ? (
                <p className="text-center text-slate-400 text-xs py-10">Muloqot yozishmalari mavjud emas. Suhbatni boshlang!</p>
              ) : (
                filteredMessages.map((msg) => {
                  const isSelf = msg.senderId === currentUser.id;
                  return (
                    <div
                      key={msg.id}
                      className={`flex gap-2.5 max-w-[85%] ${
                        isSelf ? 'ml-auto flex-row-reverse' : 'mr-auto'
                      }`}
                    >
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold shrink-0 border ${
                        isSelf 
                          ? 'bg-indigo-600 text-white' 
                          : msg.senderRole === 'teacher'
                            ? 'bg-blue-100 text-blue-700 border-blue-200'
                            : msg.senderRole === 'admin'
                              ? 'bg-amber-100 text-amber-700 border-amber-250'
                              : 'bg-emerald-100 text-emerald-750 border-emerald-200'
                      }`}>
                        {msg.senderName.charAt(0)}
                      </div>

                      <div className="space-y-1">
                        <div className={`text-[9px] text-slate-400 ${isSelf ? 'text-right' : ''}`}>
                          {msg.senderName} <span className="font-semibold text-slate-400/80">({msg.senderRole})</span>
                        </div>
                        <div className={`p-3 rounded-2xl text-xs whitespace-pre-wrap ${
                          isSelf 
                            ? 'bg-indigo-600 text-white rounded-tr-none' 
                            : 'bg-white text-slate-800 border border-slate-200 rounded-tl-none'
                        }`}>
                          {msg.text}
                        </div>
                        <div className={`text-[9px] text-slate-350 ${isSelf ? 'text-right' : ''}`}>
                          {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Input form */}
            <form onSubmit={handleSendChat} className="p-3 border-t border-slate-100 bg-white flex gap-2">
              <input
                type="text"
                required
                placeholder={chatType === 'group' ? "Guruh uchun xabar yozing..." : "Ustozingizga xabar kiritish..."}
                value={studentChatMsg}
                onChange={(e) => setStudentChatMsg(e.target.value)}
                className="flex-1 px-4 py-2.5 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-800"
              />
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-700 text-white p-2.5 rounded-xl transition"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 5. PROFILE SETTINGS */}
      {activeTab === 'profile' && (
        <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-sm max-w-xl mx-auto space-y-6 animate-fadeIn">
          <div className="border-b pb-2">
            <h2 className="text-lg font-bold text-slate-800">Profil va Sozlamalar</h2>
            <p className="text-xs text-slate-500 mt-0.5">Rasm yuklashingiz, ismingizni o'zgartirishingiz va yangi parabol o'rnatishingiz mumkin.</p>
          </div>

          {profileSuccess && (
            <div className="p-3 bg-green-50 text-green-700 rounded-xl text-xs font-bold">
              {profileSuccess}
            </div>
          )}

          <div className="flex flex-col items-center gap-4 text-center border-b pb-6 border-slate-100">
            <div className="relative group">
              <div className="w-24 h-24 rounded-full bg-slate-50 border-4 border-indigo-100 overflow-hidden shrink-0 flex items-center justify-center font-black text-indigo-600 text-3xl shadow-inner">
                {currentUser.profileImage ? (
                  <img src={currentUser.profileImage} alt={currentUser.fullName} className="w-full h-full object-cover" referrerpolicy="no-referrer" />
                ) : (
                  currentUser.fullName.charAt(0)
                )}
              </div>
              <button 
                onClick={() => profileInputRef.current?.click()}
                className="absolute -right-1 -bottom-1 p-2 bg-indigo-600 text-white border-2 border-white rounded-full hover:bg-indigo-700 shadow-md transition cursor-pointer"
                title="Rasmni yuklash"
              >
                <Camera className="w-4 h-4" />
              </button>
              <input
                type="file"
                ref={profileInputRef}
                onChange={handleProfileImageUpload}
                accept="image/*"
                className="hidden"
              />
            </div>
            <div>
              <h4 className="font-bold text-slate-800 text-base">{currentUser.fullName}</h4>
              <p className="text-xs text-slate-400">Login: {currentUser.username} • Sinf: {currentUser.group}</p>
              <p className="text-[10px] text-slate-400 mt-1">Har qanday yuklangan rasm avtomatik ravishda compress qilinadi va saxlanadi.</p>
            </div>
          </div>

          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div>
              <label className="block text-xs font-bold text-slate-650 mb-1.5">To'liq Ism va Familiyangiz</label>
              <input
                type="text"
                required
                value={editFullName}
                onChange={(e) => setEditFullName(e.target.value)}
                className="w-full text-slate-800 text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50/50"
              />
            </div>

            <div>
              <div className="flex items-center gap-1 mb-1.5">
                <Key className="w-3.5 h-3.5 text-slate-500" />
                <label className="block text-xs font-bold text-slate-650">Yangi Maxfiy Parol</label>
              </div>
              <input
                type="password"
                placeholder="Yangi parol o'rnatish"
                value={editPassword}
                onChange={(e) => setEditPassword(e.target.value)}
                className="w-full text-slate-800 text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50/50"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer transition shadow-md"
            >
              <Save className="w-4 h-4" />
              O'zgarishlarni Saqlash
            </button>
          </form>
        </div>
      )}

      {/* 6. SMART COIN HISTORY */}
      {activeTab === 'coin-history' && (
        <div className="space-y-6 animate-fadeIn">
          {/* Header Segment */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <span className="bg-indigo-50 border border-indigo-100 text-indigo-700 text-[10px] px-2.5 py-1 rounded-full font-black uppercase tracking-wider">
                Moliyaviy Hisobot & Ko'rsatkichlar
              </span>
              <h2 className="text-xl font-black text-indigo-950 tracking-tight mt-1.5">Smart Coin Tranzaksiyalari Tarixi</h2>
              <p className="text-slate-500 text-xs mt-0.5">Siz to'plagan mukofot pullari hamda xaridlar tarixi tafsilotlari</p>
            </div>
            <div className="bg-indigo-50/50 border border-indigo-100 px-4 py-2 rounded-2xl flex items-center gap-2 shrink-0">
              <History className="w-4 h-4 text-indigo-600" />
              <span className="text-xs font-bold text-indigo-900">Jami amallar: {studentTxs.length} ta</span>
            </div>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Mavjud Balans</span>
                <h3 className="text-2xl font-black text-indigo-900">{currentUser.smartCoins} Coins</h3>
              </div>
              <div className="w-12 h-12 bg-amber-50 text-amber-500 rounded-2xl flex items-center justify-center font-black text-xl">
                $
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Jami To'plangan</span>
                <h3 className="text-2xl font-black text-emerald-600">+{totalEarned} Coins</h3>
              </div>
              <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6" />
              </div>
            </div>

            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-xs flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Jami Sarflangan</span>
                <h3 className="text-2xl font-black text-rose-600">-{totalSpent} Coins</h3>
              </div>
              <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center">
                <TrendingDown className="w-6 h-6" />
              </div>
            </div>
          </div>

          {/* Detailed History Table */}
          <div className="bg-white border border-slate-200 shadow-xs rounded-3xl overflow-hidden">
            <div className="p-5 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wider">Tranzaksiyalar Reestri</h3>
              <span className="text-[10px] font-semibold text-slate-400 uppercase">Avtomatik sinxronizatsiya</span>
            </div>

            {studentTxs.length === 0 ? (
              <div className="p-12 text-center space-y-3">
                <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto text-slate-400">
                  <History className="w-6 h-6" />
                </div>
                <div className="max-w-md mx-auto">
                  <h4 className="font-bold text-slate-700 text-sm">Hozircha tranzaksiyalar yo'q</h4>
                  <p className="text-xs text-slate-400 mt-1">
                    Sizda hali hech qanday tushum yoki xarajat mavjud emas. Reytingda yuqori o'rinlarni egallang, oylik bonuslarni qo'lga kiriting yoki o'qituvchingizdan rag'batlantirish so'rang!
                  </p>
                </div>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 text-[10px] font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100">
                      <th className="py-4 px-6">ID</th>
                      <th className="py-4 px-6">Turi</th>
                      <th className="py-4 px-6">Amaliyot / Izoh</th>
                      <th className="py-4 px-6">Sana & Vaqt</th>
                      <th className="py-4 px-6 text-right">Miqdor</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150 text-xs text-slate-700 font-sans">
                    {studentTxs.map((tx) => {
                      const isEarn = tx.amount > 0;
                      return (
                        <tr key={tx.id} className="hover:bg-slate-50/50 transition">
                          <td className="py-4 px-6 font-mono text-[10px] text-slate-400">
                            #{tx.id.split('-').length > 2 ? tx.id.split('-')[2] : tx.id.slice(-4)}
                          </td>
                          <td className="py-4 px-6">
                            <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold ${
                              isEarn 
                                ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                                : 'bg-rose-50 text-rose-700 border border-rose-100'
                            }`}>
                              {isEarn ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                              {isEarn ? 'KIRIM' : 'CHIQIM'}
                            </span>
                          </td>
                          <td className="py-4 px-6 font-medium text-slate-800">
                            {tx.description}
                          </td>
                          <td className="py-4 px-6 text-slate-400 font-mono text-[11px]">
                            {tx.date}
                          </td>
                          <td className={`py-4 px-6 text-right font-black text-sm ${isEarn ? 'text-emerald-600' : 'text-rose-600'}`}>
                            {isEarn ? `+${tx.amount}` : tx.amount} Coins
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
