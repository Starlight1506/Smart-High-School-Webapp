/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { useAppState } from './useAppState';
import { LoginView } from './components/LoginView';
import { AdminDashboard } from './components/AdminDashboard';
import { TeacherDashboard } from './components/TeacherDashboard';
import { StudentDashboard } from './components/StudentDashboard';

export default function App() {
  const {
    currentUser,
    students,
    materials,
    chatMessages,
    purchaseLogs,
    coinTransactions,
    login,
    logout,
    addStudent,
    toggleBlockStudent,
    deleteStudent,
    awardPointsAndCoins,
    updateProfileImage,
    updateProfileInfo,
    addMaterial,
    deleteMaterial,
    sendChatMessage,
    purchaseShopItem,
    payoutMonthlyRewards,
  } = useAppState();

  // Route to Login if user is not authorized
  if (!currentUser) {
    return <LoginView onLogin={login} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-800">
      {/* Dynamic Header adopting Vibrant Palette key elements */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          
          {/* Logo Section from Vibrant Palette template */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold shadow-lg shadow-indigo-200 shrink-0">
              SH
            </div>
            <div>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block leading-none">Smart Ta'lim</span>
              <h1 className="text-xl font-black text-indigo-900 tracking-tight leading-normal">Smart High School</h1>
            </div>
          </div>

          {/* User Meta & Log Out Section */}
          <div className="flex items-center gap-4">
            
            {/* Top-Right Coin Balance displayed specifically matching Smart Coins Display in Vibrant Palette header */}
            {currentUser.role === 'student' && (
              <div className="hidden sm:flex bg-amber-550 bg-amber-50 px-4 py-2 rounded-full border border-amber-100 items-center gap-2">
                <div className="w-6 h-6 bg-amber-400 rounded-full flex items-center justify-center text-white text-[10px] font-black">$</div>
                <span className="text-sm font-bold text-amber-700">{currentUser.smartCoins} Coins</span>
              </div>
            )}

            {/* Profile badge details */}
            <div className="text-right hidden md:block">
              <p className="text-xs font-bold text-slate-800 flex items-center gap-1 justify-end">
                {currentUser.fullName}
              </p>
              <span className={`text-[10px] font-extrabold uppercase px-2 py-0.2 rounded-full border ${
                currentUser.role === 'admin' 
                  ? 'bg-rose-50 text-rose-700 border-rose-100' 
                  : currentUser.role === 'teacher' 
                    ? 'bg-indigo-50 text-indigo-700 border-indigo-100' 
                    : 'bg-blue-50 text-blue-700 border-blue-105'
              }`}>
                {currentUser.role === 'admin' ? 'Administrator' : currentUser.role === 'teacher' ? 'O\'qituvchi' : `O'quvchi (${currentUser.group})`}
              </span>
            </div>

            {/* Avatar block with extra outer border layout */}
            <div className="w-10 h-10 rounded-full bg-slate-200 border-2 border-white shadow-sm overflow-hidden shrink-0 flex items-center justify-center font-bold text-xs text-indigo-700">
              {currentUser.profileImage ? (
                <img src={currentUser.profileImage} alt={currentUser.fullName} className="w-full h-full object-cover" referrerpolicy="no-referrer" />
              ) : (
                currentUser.fullName.charAt(0)
              )}
            </div>

            {/* Exit/Log Out Button */}
            <button
              onClick={() => logout()}
              className="p-2 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition duration-150 cursor-pointer"
              title="Tizimdan chiqish"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
              </svg>
            </button>
          </div>
        </div>
      </header>

      {/* Main Page Area */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {currentUser.role === 'admin' && (
          <AdminDashboard
            students={students}
            materials={materials}
            chatMessages={chatMessages}
            purchaseLogs={purchaseLogs}
            addStudent={addStudent}
            toggleBlockStudent={toggleBlockStudent}
            deleteStudent={deleteStudent}
            awardPointsAndCoins={awardPointsAndCoins}
            sendChatMessage={sendChatMessage}
            payoutMonthlyRewards={payoutMonthlyRewards}
          />
        )}

        {currentUser.role === 'teacher' && (
          <TeacherDashboard
            students={students}
            materials={materials}
            chatMessages={chatMessages}
            addMaterial={addMaterial}
            deleteMaterial={deleteMaterial}
            sendChatMessage={sendChatMessage}
          />
        )}

        {currentUser.role === 'student' && (
          <StudentDashboard
            currentUser={currentUser}
            students={students}
            materials={materials}
            chatMessages={chatMessages}
            purchaseShopItem={purchaseShopItem}
            updateProfileImage={updateProfileImage}
            updateProfileInfo={updateProfileInfo}
            sendChatMessage={sendChatMessage}
            coinTransactions={coinTransactions}
          />
        )}
      </main>

      {/* Humble Footer */}
      <footer className="bg-white border-t border-slate-200 py-4 text-center shrink-0">
        <p className="text-xs text-slate-400">
          Smart High School © 2026 • Barqaror va mustaqil ta'lim boshqaruvi • Tizim barqaror ishlamoqda
        </p>
      </footer>
    </div>
  );
}

