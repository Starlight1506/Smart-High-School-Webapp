/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { 
  BookOpen, Video, FileText, Link2, Plus, Trash2, Send, MessageSquare, 
  Users, CheckCircle, AlertCircle, Sparkles, UploadCloud 
} from 'lucide-react';
import { User, Material, ChatMessage } from '../types';

interface TeacherDashboardProps {
  students: User[];
  materials: Material[];
  chatMessages: ChatMessage[];
  addMaterial: (title: string, description: string, type: 'url' | 'video_image' | 'document', content: string, fileName?: string, fileSize?: string) => void;
  deleteMaterial: (materialId: string) => void;
  sendChatMessage: (text: string, receiverId?: string) => void;
}

export function TeacherDashboard({
  students,
  materials,
  chatMessages,
  addMaterial,
  deleteMaterial,
  sendChatMessage,
}: TeacherDashboardProps) {
  // Tabs
  const [activeTab, setActiveTab] = useState<'materials' | 'chat'>('materials');
  const [chatType, setChatType] = useState<'group' | 'direct'>('group');
  const [selectedDirectUserId, setSelectedDirectUserId] = useState<string>('');

  // Form states
  const [showAddForm, setShowAddForm] = useState(false);
  const [mTitle, setMTitle] = useState('');
  const [mDescription, setMDescription] = useState('');
  const [mType, setMType] = useState<'url' | 'video_image' | 'document'>('url');
  
  // Dynamic fields
  const [mUrl, setMUrl] = useState('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [formSuccess, setFormSuccess] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // References
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Chat message input
  const [chatMsgInput, setChatMsgInput] = useState('');

  const formatBytes = (bytes: number, decimals = 2) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
    }
  };

  const handleCreateMaterial = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    if (!mTitle.trim() || !mDescription.trim()) {
      setFormError('Sarlavha va dars tavsifini har doim kiritish lozim!');
      return;
    }

    let finalContent = '';
    let fileName = '';
    let fileSize = '';

    if (mType === 'url') {
      if (!mUrl.trim()) {
        setFormError('Iltimos, darsning internet havolasini (URL) kiriting!');
        return;
      }
      finalContent = mUrl.trim();
    } else {
      if (!selectedFile) {
        setFormError('Qurilmangizdan dars faylini yuklang!');
        return;
      }
      // Create Object URL so we can play/view it live within this browser tab
      finalContent = URL.createObjectURL(selectedFile);
      fileName = selectedFile.name;
      fileSize = formatBytes(selectedFile.size);
    }

    addMaterial(mTitle, mDescription, mType, finalContent, fileName, fileSize);
    
    setFormSuccess('Yangi dars mavzusi va o\'quv manbasi muvaffaqiyatli yuklandi!');
    setTimeout(() => {
      // Clear values
      setMTitle('');
      setMDescription('');
      setMUrl('');
      setSelectedFile(null);
      if (fileInputRef.current) fileInputRef.current.value = '';
      setShowAddForm(false);
      setFormSuccess(null);
    }, 1500);
  };

  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatMsgInput.trim()) return;

    if (chatType === 'group') {
      sendChatMessage(chatMsgInput);
    } else {
      if (!selectedDirectUserId) return;
      sendChatMessage(chatMsgInput, selectedDirectUserId);
    }
    setChatMsgInput('');
  };

  // Chat message filters
  const filteredMessages = chatMessages.filter(msg => {
    if (chatType === 'group') {
      return msg.isGroup;
    } else {
      if (!selectedDirectUserId) return false;
      return (
        !msg.isGroup &&
        ((msg.senderId === 'teacher-asadxoja' && msg.receiverId === selectedDirectUserId) ||
          (msg.senderId === selectedDirectUserId && msg.receiverId === 'teacher-asadxoja'))
      );
    }
  });

  const chatUsers = [
    { id: 'admin-main', fullName: 'Bosh Administrator', role: 'admin' },
    ...students.map(st => ({ id: st.id, fullName: `${st.fullName} (${st.group})`, role: 'student' }))
  ];

  return (
    <div className="w-full">
      {/* Teacher Profile Card styled after the Vibrant Palette look */}
      <div className="bg-white border border-slate-200 shadow-xs rounded-3xl p-6 mb-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mt-2">
        <div className="space-y-1.5">
          <span className="bg-indigo-50 border border-indigo-100 text-indigo-700 text-[10px] px-2.5 py-1 rounded-full font-black uppercase tracking-wider">
            Kasbiy O'qituvchi Professor
          </span>
          <h2 className="text-xl font-black text-indigo-900 tracking-tight">Xush Kelibsiz, Ustoz! 🏛️</h2>
          <p className="text-slate-500 text-xs font-normal">Bu yerda o'quvchilarga 3 xil usulda dars joylashtirishingiz va ular bilan muloqot qilishingiz mumkin.</p>
        </div>
        <div className="flex p-1 bg-slate-100 rounded-xl gap-1 shrink-0">
          <button 
            onClick={() => setActiveTab('materials')}
            className={`px-4 py-2.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              activeTab === 'materials' 
                ? 'bg-indigo-600 text-white shadow-md' 
                : 'text-slate-655 hover:text-slate-900'
            }`}
          >
            📚 Dars Joylash
          </button>
          <button 
            onClick={() => setActiveTab('chat')}
            className={`px-4 py-2.5 rounded-lg text-xs font-bold transition cursor-pointer ${
              activeTab === 'chat' 
                ? 'bg-indigo-600 text-white shadow-md' 
                : 'text-slate-655 hover:text-slate-900'
            }`}
          >
            💬 Guruh Chati
          </button>
        </div>
      </div>

      {/* MATERIALS ACTIONS TAB */}
      {activeTab === 'materials' && (
        <div className="space-y-6">
          <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-slate-100 shadow-sm flex-wrap gap-4">
            <div>
              <h2 className="text-lg font-bold text-slate-800">Siz Tomoningizdan Biriktirilgan O'quv Darslari</h2>
              <p className="text-xs text-slate-500 mt-0.5">3 xil formatda: URL link, Video/Rasm yoki Elektron kitob va qo'llanmalar ko'rinishida.</p>
            </div>
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition duration-150 flex items-center gap-1.5 shadow-sm shadow-indigo-150"
            >
              <Plus className="w-4 h-4" />
              Yangi Dars Qo'shish
            </button>
          </div>

          {/* Add Material Card */}
          {showAddForm && (
            <form onSubmit={handleCreateMaterial} className="bg-white p-6 rounded-2xl border border-indigo-100 shadow-lg space-y-4 animate-fadeIn">
              <h3 className="font-bold text-slate-800 flex items-center gap-2 text-sm text-indigo-700">
                <Sparkles className="w-5 h-5 text-indigo-600" /> Yangi dars materialini tayyorlash va kiritish
              </h3>

              {formSuccess && (
                <div className="p-3 bg-green-50 text-green-700 rounded-xl text-xs flex items-center gap-1.5 font-bold">
                  <CheckCircle className="w-4 h-4" /> {formSuccess}
                </div>
              )}

              {formError && (
                <div className="p-3 bg-red-50 text-red-700 rounded-xl text-xs flex items-center gap-1.5 font-bold">
                  <AlertCircle className="w-4 h-4" /> {formError}
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Mavzu Sarlavhasi (Mavzu nomi)</label>
                    <input
                      type="text"
                      required
                      placeholder="Masalan: Keltirish formulalari va ularning yechimlari"
                      value={mTitle}
                      onChange={(e) => setMTitle(e.target.value)}
                      className="w-full text-slate-800 text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50/50 focus:outline-none focus:border-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1">Tavsif (Vazifa va yo'riqnoma)</label>
                    <textarea
                      required
                      rows={3}
                      placeholder="Mavzu haqida o'quvchilarga qisqacha ma'lumot va mustaqil yechish uchun topshiriqlar kiriting..."
                      value={mDescription}
                      onChange={(e) => setMDescription(e.target.value)}
                      className="w-full text-slate-800 text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50/50 focus:outline-none focus:border-indigo-500 resize-none"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-600 mb-1.5">Materialni Joylash Usuli (3 xil usul)</label>
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => { setMType('url'); setSelectedFile(null); }}
                        className={`p-2.5 rounded-xl border text-xs font-semibold flex flex-col items-center justify-center gap-1.5 transition ${
                          mType === 'url' 
                            ? 'bg-blue-50 border-blue-500 text-blue-700' 
                            : 'border-slate-200 text-slate-500 hover:bg-slate-50/60'
                        }`}
                      >
                        <Link2 className="w-4 h-4" />
                        URL Link
                      </button>

                      <button
                        type="button"
                        onClick={() => { setMType('video_image'); setMUrl(''); }}
                        className={`p-2.5 rounded-xl border text-xs font-semibold flex flex-col items-center justify-center gap-1.5 transition ${
                          mType === 'video_image' 
                            ? 'bg-indigo-50 border-indigo-500 text-indigo-700' 
                            : 'border-slate-200 text-slate-500 hover:bg-slate-50/60'
                        }`}
                      >
                        <Video className="w-4 h-4" />
                        Video / Rasm
                      </button>

                      <button
                        type="button"
                        onClick={() => { setMType('document'); setMUrl(''); }}
                        className={`p-2.5 rounded-xl border text-xs font-semibold flex flex-col items-center justify-center gap-1.5 transition ${
                          mType === 'document' 
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-700' 
                            : 'border-slate-200 text-slate-500 hover:bg-slate-50/60'
                        }`}
                      >
                        <FileText className="w-4 h-4" />
                        Kitob / PDF / Doc
                      </button>
                    </div>
                  </div>

                  {mType === 'url' ? (
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">Mavzu bo'yicha internet havolasi (URL link)</label>
                      <input
                        type="url"
                        placeholder="https://example.com/darslik-havola"
                        value={mUrl}
                        onChange={(e) => setMUrl(e.target.value)}
                        className="w-full text-slate-800 text-xs p-2.5 rounded-lg border border-slate-200 bg-slate-50/50 focus:outline-none focus:border-indigo-500"
                      />
                    </div>
                  ) : (
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-2">Qurilmangizdan biron dars {mType === 'video_image' ? 'video yoki rasm' : 'PDF/Word/PowerPoint/Excel'} fayl tanlang</label>
                      <div 
                        onClick={() => fileInputRef.current?.click()}
                        className="border-2 border-dashed border-slate-200 rounded-xl p-4 text-center cursor-pointer hover:bg-slate-50/50 transition duration-150-out"
                      >
                        <UploadCloud className="w-8 h-8 text-slate-400 mx-auto mb-1.5" />
                        <span className="text-xs font-bold text-indigo-600 block mb-0.5">Faylni tanlash uchun bosing</span>
                        <span className="text-[10px] text-slate-400">
                          {mType === 'video_image' ? 'Qurilmadagi Video va Rasmlar (MP4, PNG, JPG)' : 'PDF, Word, Excel, PPT'}
                        </span>
                        
                        <input
                          type="file"
                          ref={fileInputRef}
                          onChange={handleFileChange}
                          accept={mType === 'video_image' ? 'video/*,image/*' : '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx'}
                          className="hidden"
                        />
                      </div>

                      {selectedFile && (
                        <div className="mt-3 p-2 bg-slate-50 rounded-lg border border-slate-200 flex justify-between items-center text-xs">
                          <span className="font-medium text-slate-700 truncate max-w-[200px]">{selectedFile.name}</span>
                          <span className="bg-slate-200 px-2 py-0.5 rounded text-[10px] text-slate-600 font-bold">{formatBytes(selectedFile.size)}</span>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-lg text-xs"
                >
                  Bekor qilish
                </button>
                <button
                  type="submit"
                  className="bg-indigo-600 hover:bg-indigo-700 text-white font-bold px-5 py-2 rounded-lg text-xs shadow-md"
                >
                  Tasdiqlash va Yuklash
                </button>
              </div>
            </form>
          )}

          {/* List display */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {materials.length === 0 ? (
              <div className="p-8 text-center text-slate-400 text-sm bg-white rounded-2xl border col-span-3">
                Siz tomondan hozircha dars biriktirilmagan.
              </div>
            ) : (
              materials.map((mat) => (
                <div key={mat.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm p-5 hover:shadow-md transition duration-150-out relative overflow-hidden flex flex-col justify-between">
                  <div>
                    {/* Header badge */}
                    <div className="flex justify-between items-start mb-3">
                      <span className={`px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 uppercase tracking-wider ${
                        mat.type === 'url' 
                          ? 'bg-blue-50 text-blue-700 border border-blue-150' 
                          : mat.type === 'video_image' 
                            ? 'bg-indigo-50 text-indigo-700 border border-indigo-150' 
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-150'
                      }`}>
                        {mat.type === 'url' ? <Link2 className="w-3 h-3" /> : mat.type === 'video_image' ? <Video className="w-3 h-3" /> : <FileText className="w-3 h-3" />}
                        {mat.type === 'url' ? 'Internet Havolasi' : mat.type === 'video_image' ? 'Video darslik' : 'Dokument darslik'}
                      </span>

                      <button
                        onClick={() => {
                          if (confirm(`"${mat.title}" ushbu darsni rostdan o'chirasizmi?`)) {
                            deleteMaterial(mat.id);
                          }
                        }}
                        className="p-1.5 bg-slate-50 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition"
                        title="Darsni o'chirish"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <h3 className="font-bold text-slate-800 text-xs md:text-sm line-clamp-2 leading-snug">{mat.title}</h3>
                    <p className="text-slate-500 text-xs mt-2 line-clamp-3 leading-relaxed">{mat.description}</p>
                    
                    {mat.fileName && (
                      <div className="mt-4 p-2 bg-slate-50/50 rounded-lg border border-slate-100 flex items-center justify-between text-[11px] text-slate-600">
                        <span className="font-mono truncate max-w-[160px]">{mat.fileName}</span>
                        <span className="font-bold bg-slate-100 px-1.5 py-0.5 rounded text-[10px] text-slate-500">{mat.fileSize}</span>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 pt-4 border-t border-slate-100 flex items-center justify-between">
                    <span className="text-[10px] text-slate-400 font-bold">Kuni: {mat.date}</span>
                    {mat.type === 'url' ? (
                      <a 
                        href={mat.content} 
                        target="_blank" 
                        rel="noreferrer"
                        className="text-xs text-blue-600 font-bold hover:underline"
                      >
                        Havolaga kirish →
                      </a>
                    ) : (
                      <button 
                        onClick={() => alert(`Fayl qurilma xotirasidan o'qildi: ${mat.fileName || 'Material content'}`)}
                        className="text-xs text-indigo-600 font-bold hover:underline"
                      >
                        Yuklab olish/Baxra olish →
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* TEACHER CHAT TAB */}
      {activeTab === 'chat' && (
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[500px]">
          {/* Left users panel */}
          <div className="md:col-span-4 border-r border-slate-100 p-4 space-y-4">
            <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider mb-2">Suhbatlarni tanlang</h3>
            
            <div className="space-y-1">
              <button
                onClick={() => setChatType('group')}
                className={`w-full text-left p-3 rounded-xl text-xs font-bold transition flex items-center gap-2.5 ${
                  chatType === 'group' 
                    ? 'bg-indigo-50 text-indigo-700' 
                    : 'hover:bg-slate-50/70 text-slate-600'
                }`}
              >
                <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">G</div>
                <div>
                  <p className="font-bold">Sinergiya (Umumiy Guruh)</p>
                  <p className="text-[10px] text-slate-400 font-normal">Barcha ustoz va talabalar</p>
                </div>
              </button>

              <div className="pt-4 border-t border-slate-100 mt-4">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-2">Foydalanuvchilar bilan shaxsiy chat</span>
                <div className="max-h-[300px] overflow-y-auto space-y-1">
                  {chatUsers.map((user) => (
                    <button
                      key={user.id}
                      onClick={() => {
                        setChatType('direct');
                        setSelectedDirectUserId(user.id);
                      }}
                      className={`w-full text-left p-2.5 rounded-lg text-xs transition flex items-center gap-2 ${
                        chatType === 'direct' && selectedDirectUserId === user.id
                          ? 'bg-indigo-50 text-indigo-700 shadow-sm'
                          : 'hover:bg-slate-50 text-slate-600'
                      }`}
                    >
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                        user.role === 'admin' ? 'bg-amber-100 text-amber-700' : 'bg-blue-50 text-blue-700'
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
                  {chatType === 'group' ? 'Umumiy Maktab Guruhi' : 'Shaxsiy Muloqot'}
                </h4>
                <p className="text-[10px] text-slate-400">
                  {chatType === 'group' 
                    ? "Barcha o'qituvchi, o'quvchi va ma'murlar ishtirokidagi sinf xonasi" 
                    : `Siz <=> ${chatUsers.find(u => u.id === selectedDirectUserId)?.fullName || 'Foydalanuvchi'} shaxsiy suhbati`}
                </p>
              </div>
            </div>

            {/* Message Flow */}
            <div className="flex-1 p-4 overflow-y-auto bg-slate-50/30 space-y-3 max-h-[360px]">
              {filteredMessages.length === 0 ? (
                <div className="h-full flex items-center justify-center text-slate-400 text-xs">
                  Xabarlar mavjud emas. Birinchi bo'lib yozing!
                </div>
              ) : (
                filteredMessages.map((msg) => {
                  const isTeacherSelf = msg.senderId === 'teacher-asadxoja';
                  return (
                    <div
                      key={msg.id}
                      className={`flex gap-2.5 max-w-[85%] ${
                        isTeacherSelf ? 'ml-auto flex-row-reverse' : 'mr-auto'
                      }`}
                    >
                      {/* Avatar */}
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold select-none shrink-0 border ${
                        isTeacherSelf 
                          ? 'bg-indigo-600 text-white border-indigo-700' 
                          : msg.senderRole === 'admin'
                            ? 'bg-amber-100 text-amber-700 border-amber-200'
                            : 'bg-blue-150 bg-blue-50 text-blue-700 border-blue-200'
                      }`}>
                        {msg.senderName.charAt(0)}
                      </div>

                      {/* Msg text wrapper */}
                      <div className="space-y-1">
                        <div className={`text-[10px] text-slate-400 ${isTeacherSelf ? 'text-right' : ''}`}>
                          {msg.senderName} <span className="font-semibold text-slate-400/85">({msg.senderRole})</span>
                        </div>
                        <div className={`p-3 rounded-2xl text-xs whitespace-pre-wrap ${
                          isTeacherSelf 
                            ? 'bg-indigo-600 text-white rounded-tr-none shadow-sm' 
                            : 'bg-white text-slate-800 border border-slate-250 rounded-tl-none shadow-sm'
                        }`}>
                          {msg.text}
                        </div>
                        <div className={`text-[9px] text-slate-350 ${isTeacherSelf ? 'text-right' : ''}`}>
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
                placeholder={chatType === 'group' ? "Sinf uchun xabar yozing..." : "Shaxsiy xabar yuborish..."}
                value={chatMsgInput}
                onChange={(e) => setChatMsgInput(e.target.value)}
                className="flex-1 px-4 py-2.5 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-indigo-500 text-slate-800"
              />
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-700 text-white p-2.5 rounded-xl transition shadow-inner shrink-0"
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
