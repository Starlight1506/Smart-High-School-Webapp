/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { User, Material, ChatMessage, PurchaseLog, CoinTransaction } from './types';
import { INITIAL_STUDENTS, INITIAL_MATERIALS, INITIAL_CHAT_MESSAGES } from './initialData';

export function useAppState() {
  // Current logged in user
  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const saved = localStorage.getItem('shs_current_user');
    return saved ? JSON.parse(saved) : null;
  });

  // Student accounts
  const [students, setStudents] = useState<User[]>(() => {
    const saved = localStorage.getItem('shs_students');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // Fallback
      }
    }
    // Pre-populate with starter students (setting a default login password "student123" for testing)
    const initial = INITIAL_STUDENTS.map(st => ({
      ...st,
      password: 'student123', // Standard testing password
    }));
    localStorage.setItem('shs_students', JSON.stringify(initial));
    return initial;
  });

  // Materials
  const [materials, setMaterials] = useState<Material[]>(() => {
    const saved = localStorage.getItem('shs_materials');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    localStorage.setItem('shs_materials', JSON.stringify(INITIAL_MATERIALS));
    return INITIAL_MATERIALS;
  });

  // Chats
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(() => {
    const saved = localStorage.getItem('shs_chat_messages');
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    localStorage.setItem('shs_chat_messages', JSON.stringify(INITIAL_CHAT_MESSAGES));
    return INITIAL_CHAT_MESSAGES;
  });

  // Purchase logs
  const [purchaseLogs, setPurchaseLogs] = useState<PurchaseLog[]>(() => {
    const saved = localStorage.getItem('shs_purchase_logs');
    return saved ? JSON.parse(saved) : [];
  });

  // Coin Transaction logs
  const [coinTransactions, setCoinTransactions] = useState<CoinTransaction[]>(() => {
    const saved = localStorage.getItem('shs_coin_transactions');
    return saved ? JSON.parse(saved) : [];
  });

  // Sync state with localStorage
  useEffect(() => {
    localStorage.setItem('shs_students', JSON.stringify(students));
  }, [students]);

  useEffect(() => {
    localStorage.setItem('shs_materials', JSON.stringify(materials));
  }, [materials]);

  useEffect(() => {
    localStorage.setItem('shs_chat_messages', JSON.stringify(chatMessages));
  }, [chatMessages]);

  useEffect(() => {
    if (currentUser) {
      localStorage.setItem('shs_current_user', JSON.stringify(currentUser));
    } else {
      localStorage.removeItem('shs_current_user');
    }
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('shs_purchase_logs', JSON.stringify(purchaseLogs));
  }, [purchaseLogs]);

  useEffect(() => {
    localStorage.setItem('shs_coin_transactions', JSON.stringify(coinTransactions));
  }, [coinTransactions]);

  // LOGIN FUNCTION FLOW
  const login = (username: string, envPasswordStr: string): { success: boolean; error?: string } => {
    const uName = username.trim();
    const password = envPasswordStr.trim();

    if (!uName || !password) {
      return { success: false, error: 'Login va parolni to\'liq kiriting!' };
    }

    // 1. Check Admin Account
    if (uName.toLowerCase() === 'admin' && password === 'admin123') {
      const adminUser: User = {
        id: 'admin-main',
        username: 'Admin',
        fullName: 'Bosh Administrator',
        role: 'admin',
        points: 0,
        smartCoins: 9999,
        isBlocked: false,
        createdAt: new Date().toISOString(),
      };
      setCurrentUser(adminUser);
      return { success: true };
    }

    // 2. Check Teacher Account
    if (uName.toLowerCase() === 'asadxoja' && password === 'xoja2007') {
      const teacherUser: User = {
        id: 'teacher-asadxoja',
        username: 'Asadxoja',
        fullName: 'Asadxoja (O\'qituvchi)',
        role: 'teacher',
        points: 0,
        smartCoins: 999,
        isBlocked: false,
        createdAt: new Date().toISOString(),
      };
      setCurrentUser(teacherUser);
      return { success: true };
    }

    // 3. Check Student Accounts
    const foundStudent = students.find(
      st => st.username.toLowerCase() === uName.toLowerCase()
    );

    if (foundStudent) {
      if (foundStudent.password === password) {
        setCurrentUser(foundStudent);
        return { success: true };
      } else {
        return { success: false, error: 'Parol noto\'g\'ri!' };
      }
    }

    return { success: false, error: 'Bunday foydalanuvchi topilmadi!' };
  };

  // LOGOUT
  const logout = () => {
    setCurrentUser(null);
  };

  // REFRESH CURRENT USER STATE (To support dynamic updates for current user e.g. coins, picture change)
  const refreshCurrentUserState = (updatedUser: User) => {
    setCurrentUser(updatedUser);
    if (updatedUser.role === 'student') {
      setStudents(prev => prev.map(s => s.id === updatedUser.id ? updatedUser : s));
    }
  };

  // ADMIN ACTION: Create new Student (0 Smart Coins)
  const addStudent = (fullName: string, uName: string, passwordStr: string, groupName: string) => {
    const trimmedUname = uName.trim().toLowerCase();
    
    // Check duplication
    if (
      trimmedUname === 'admin' || 
      trimmedUname === 'asadxoja' || 
      students.some(st => st.username.toLowerCase() === trimmedUname)
    ) {
      return { success: false, error: 'Ushbu login band yoki undan foydalanish mumkin emas!' };
    }

    const newStudent: User = {
      id: `student-${Date.now()}`,
      username: uName.trim(),
      fullName: fullName.trim(),
      role: 'student',
      password: passwordStr.trim(),
      group: groupName.trim() || '10-A',
      points: 0, // Starts at 0 points
      smartCoins: 0, // Starts at 0 Smart Coins (Fixed: bug made it start at 100 before)
      isBlocked: false,
      createdAt: new Date().toISOString(),
    };

    setStudents(prev => [...prev, newStudent]);
    return { success: true };
  };

  // ADMIN ACTION: Block/Unblock Student
  const toggleBlockStudent = (studentId: string) => {
    setStudents(prev =>
      prev.map(st => {
        if (st.id === studentId) {
          const updated = { ...st, isBlocked: !st.isBlocked };
          // If the blocked student is currently logged in, update their active user session
          if (currentUser?.id === studentId) {
            setCurrentUser(updated);
          }
          return updated;
        }
        return st;
      })
    );
  };

  // ADMIN ACTION: Delete Student
  const deleteStudent = (studentId: string) => {
    setStudents(prev => prev.filter(st => st.id !== studentId));
    // If the active user is deleted, force logout
    if (currentUser?.id === studentId) {
      setCurrentUser(null);
    }
  };

  // ADMIN/TEACHER ACTION: Reward Points & Coins to Student (Interactive)
  const awardPointsAndCoins = (studentId: string, pointsAmount: number, coinsAmount: number) => {
    setStudents(prev =>
      prev.map(st => {
        if (st.id === studentId) {
          const updated = {
            ...st,
            points: Math.max(0, st.points + pointsAmount),
            smartCoins: Math.max(0, st.smartCoins + coinsAmount),
          };
          if (currentUser?.id === studentId) {
            setCurrentUser(updated);
          }
          return updated;
        }
        return st;
      })
    );

    if (coinsAmount !== 0) {
      const newTx: CoinTransaction = {
        id: `tx-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
        studentId,
        amount: coinsAmount,
        description: coinsAmount > 0 
          ? `Ma'muriyat tomonidan rag'batlantirish mukofoti`
          : `Ma'muriyat tomonidan hisobdan chegirildi`,
        date: new Date().toLocaleString('uz-UZ'),
      };
      setCoinTransactions(prev => [newTx, ...prev]);
    }
  };

  // STUDENT ACTION: Upload Profile Image (Base64)
  const updateProfileImage = (studentId: string, base64Data: string) => {
    setStudents(prev =>
      prev.map(st => {
        if (st.id === studentId) {
          const updated = { ...st, profileImage: base64Data };
          if (currentUser?.id === studentId) {
            setCurrentUser(updated);
          }
          return updated;
        }
        return st;
      })
    );
  };

  // STUDENT ACTION: Update profile names / passwords
  const updateProfileInfo = (studentId: string, newFullName: string, newPassword?: string) => {
    setStudents(prev =>
      prev.map(st => {
        if (st.id === studentId) {
          const updated = {
            ...st,
            fullName: newFullName.trim() || st.fullName,
            password: newPassword ? newPassword.trim() : st.password,
          };
          if (currentUser?.id === studentId) {
            setCurrentUser(updated);
          }
          return updated;
        }
        return st;
      })
    );
  };

  // TEACHER ACTION: Upload/Add Material
  const addMaterial = (title: string, description: string, type: 'url' | 'video_image' | 'document', content: string, fileName?: string, fileSize?: string) => {
    const newMaterial: Material = {
      id: `mat-${Date.now()}`,
      title: title.trim(),
      description: description.trim(),
      type,
      content,
      fileName,
      fileSize,
      addedBy: currentUser?.fullName || 'O\'qituvchi',
      date: new Date().toLocaleDateString('en-CA'), // YYYY-MM-DD
    };

    setMaterials(prev => [newMaterial, ...prev]);
  };

  // TEACHER ACTION: Delete Material
  const deleteMaterial = (materialId: string) => {
    setMaterials(prev => prev.filter(m => m.id !== materialId));
  };

  // CHAT FUNCTION: Send Message
  const sendChatMessage = (text: string, receiverId?: string) => {
    if (!currentUser || !text.trim()) return;

    const newMessage: ChatMessage = {
      id: `msg-${Date.now()}`,
      senderId: currentUser.id,
      senderName: currentUser.fullName,
      senderRole: currentUser.role,
      receiverId: receiverId,
      text: text.trim(),
      timestamp: Date.now(),
      isGroup: !receiverId,
    };

    setChatMessages(prev => [...prev, newMessage]);
  };

  // CHAT FUNCTION: Clear conversation with specific user
  const clearPrivateChat = (otherUserId: string) => {
    if (!currentUser) return;
    setChatMessages(prev =>
      prev.filter(msg => {
        const isThisPrivateChat =
          (!msg.isGroup) && 
          ((msg.senderId === currentUser.id && msg.receiverId === otherUserId) || 
           (msg.senderId === otherUserId && msg.receiverId === currentUser.id));
        return !isThisPrivateChat;
      })
    );
  };

  // SMART SHOP: Purchase Item
  const purchaseShopItem = (studentId: string, itemId: string, itemName: string, price: number) => {
    const student = students.find(s => s.id === studentId);
    if (!student) return { success: false, error: 'O\'quvchi topilmadi!' };
    if (student.smartCoins < price) {
      return { success: false, error: 'Mablag\' yetarli emas! Sizda ' + student.smartCoins + ' Smart Coin bo\'lsa ham, kiyim yoki imtiyoz narxi ' + price + ' Smart Coindir.' };
    }

    // Deduct coins
    setStudents(prev =>
      prev.map(s => {
        if (s.id === studentId) {
          const updated = { ...s, smartCoins: s.smartCoins - price };
          if (currentUser?.id === studentId) {
            setCurrentUser(updated);
          }
          return updated;
        }
        return s;
      })
    );

    // Add log
    const newLog: PurchaseLog = {
      id: `log-${Date.now()}`,
      studentId: student.id,
      studentName: student.fullName,
      itemId,
      itemName,
      price,
      date: new Date().toLocaleString('uz-UZ'),
    };

    setPurchaseLogs(prev => [newLog, ...prev]);

    const newTx: CoinTransaction = {
      id: `tx-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      studentId: student.id,
      amount: -price,
      description: `Do'kondan xarid checki: "${itemName}"`,
      date: new Date().toLocaleString('uz-UZ'),
    };
    setCoinTransactions(prev => [newTx, ...prev]);

    return { success: true };
  };

  // END OF MONTH REWARDS PAYOUT SYSTEM
  // Awards Smart Coins automatically to the top 3 OVERALL students
  // 1st Place = 50 Coins, 2nd Place = 25 Coins, 3rd Place = 13 Coins
  const payoutMonthlyRewards = () => {
    // Sort students by overall points descending
    const sorted = [...students].sort((a, b) => b.points - a.points);
    if (sorted.length === 0) return { success: false, error: 'O\'quvchilar ro\'yxati bo\'sh!' };

    const first = sorted[0];
    const second = sorted.length > 1 ? sorted[1] : null;
    const third = sorted.length > 2 ? sorted[2] : null;

    let announceText = "🏆 Oylik reyting yakunlandi va Smart Coin sovrindorlari aniqlandi! \n\n";

    const txsList: CoinTransaction[] = [];
    setStudents(prev =>
      prev.map(st => {
        let coinBonus = 0;
        let rankText = "";
        
        if (st.id === first.id) {
          coinBonus = 50;
          rankText = "🥇 1-o'rin sohibi (Oylik reyting)";
        } else if (second && st.id === second.id) {
          coinBonus = 25;
          rankText = "🥈 2-o'rin sohibi (Oylik reyting)";
        } else if (third && st.id === third.id) {
          coinBonus = 13;
          rankText = "🥉 3-o'rin sohibi (Oylik reyting)";
        }

        if (coinBonus > 0) {
          const updated = { ...st, smartCoins: st.smartCoins + coinBonus };
          if (currentUser?.id === st.id) {
            setCurrentUser(updated);
          }
          txsList.push({
            id: `tx-${Date.now()}-${st.id}-${Math.random().toString(36).substring(2, 6)}`,
            studentId: st.id,
            amount: coinBonus,
            description: `Oylik reyting mukofoti: ${rankText}`,
            date: new Date().toLocaleString('uz-UZ'),
          });
          return updated;
        }
        return st;
      })
    );
    if (txsList.length > 0) {
      setCoinTransactions(prev => [...txsList, ...prev]);
    }

    announceText += `1-o'rin: ${first.fullName} (+50 Smart Coin)\n`;
    if (second) announceText += `2-o'rin: ${second.fullName} (+25 Smart Coin)\n`;
    if (third) announceText += `3-o'rin: ${third.fullName} (+13 Smart Coin)\n`;
    announceText += `\nSmart Coinlar avtomatik g'oliblar balansiga tushdi! Keyingi oy uchun kurashni boshlang! 🚀`;

    // Send a system message in General Chat announcing this
    const systemMessage: ChatMessage = {
      id: `system-msg-${Date.now()}`,
      senderId: 'admin-main',
      senderName: 'Smart Komissiya',
      senderRole: 'admin',
      text: announceText,
      timestamp: Date.now(),
      isGroup: true,
    };

    setChatMessages(prev => [...prev, systemMessage]);

    return {
      success: true,
      winners: {
        first: { name: first.fullName, coins: 50 },
        second: second ? { name: second.fullName, coins: 25 } : null,
        third: third ? { name: third.fullName, coins: 13 } : null,
      }
    };
  };

  return {
    currentUser,
    students,
    materials,
    chatMessages,
    purchaseLogs,
    coinTransactions,
    login,
    logout,
    refreshCurrentUserState,
    addStudent,
    toggleBlockStudent,
    deleteStudent,
    awardPointsAndCoins,
    updateProfileImage,
    updateProfileInfo,
    addMaterial,
    deleteMaterial,
    sendChatMessage,
    clearPrivateChat,
    purchaseShopItem,
    payoutMonthlyRewards,
  };
}
