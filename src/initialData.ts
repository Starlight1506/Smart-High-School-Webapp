/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { User, Material, ChatMessage, ShopItem } from './types';

export const INITIAL_SHOP_ITEMS: ShopItem[] = [
  {
    id: 'shop-1',
    name: 'Smart High School Hoodie',
    price: 80,
    description: 'Bizning maktab logotipi tushirilgan, yuqori sifatli va qulay brendli kiyim.',
    category: 'Kiyimlar',
    iconName: 'Shirt',
  },
  {
    id: 'shop-2',
    name: 'Breandli Termos va Idish',
    price: 45,
    description: 'Issiq va sovuq ichimliklarni uzoq vaqt ushlab turuvchi Smart High School termosi.',
    category: 'Aksessuarlar',
    iconName: 'CupSoda',
  },
  {
    id: 'shop-3',
    name: 'Vazifadan Ozod Bo\'lish Voucheri',
    price: 120,
    description: 'Bitta uy vazifasidan rasman ozod bo\'lish va 5 ball (maksimal ball) olish imkoniyati.',
    category: 'Imtiyozlar',
    iconName: 'FileCheck',
  },
  {
    id: 'shop-4',
    name: 'VIP Kutubxona Ruxsatnomasi',
    price: 30,
    description: '1 oy davomida barcha elektron kutubxona resurslaridan cheksiz va birinchi navbatda foydalanish.',
    category: 'Imtiyozlar',
    iconName: 'BookOpen',
  },
  {
    id: 'shop-5',
    name: 'Smart Ruchka va Bloknot',
    price: 20,
    description: 'Zarhal harflar yozilgan brendli qora ruchka va charm qoplama daftar.',
    category: 'O\'quv qurollari',
    iconName: 'PenTool',
  },
  {
    id: 'shop-6',
    name: 'VR Sayohat Chiptasi',
    price: 60,
    description: 'Maktabimizning VR xonasida dunyo bo\'ylab 1 soatlik interaktiv virtual sayohat.',
    category: 'Sayohatlar',
    iconName: 'Compass',
  },
];

export const INITIAL_STUDENTS: User[] = [
  {
    id: 'student-1',
    username: 'dilshod',
    fullName: 'Dilshod Solihov',
    role: 'student',
    group: '10-A',
    points: 240,
    smartCoins: 0, // Starts at 0
    isBlocked: false,
    createdAt: new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString(),
  },
  {
    id: 'student-2',
    username: 'sevara',
    fullName: 'Sevara Aliyeva',
    role: 'student',
    group: '10-A',
    points: 295,
    smartCoins: 0, // Starts at 0
    isBlocked: false,
    createdAt: new Date(Date.now() - 25 * 24 * 3600 * 1000).toISOString(),
  },
  {
    id: 'student-3',
    username: 'jasur',
    fullName: 'Jasur Bekmurodov',
    role: 'student',
    group: '11-B',
    points: 180,
    smartCoins: 0, // Starts at 0
    isBlocked: false,
    createdAt: new Date(Date.now() - 28 * 24 * 3600 * 1000).toISOString(),
  },
  {
    id: 'student-4',
    username: 'madina',
    fullName: 'Madina Rustamova',
    role: 'student',
    group: '11-B',
    points: 310,
    smartCoins: 0, // Starts at 0
    isBlocked: false,
    createdAt: new Date(Date.now() - 20 * 24 * 3600 * 1000).toISOString(),
  },
  {
    id: 'student-5',
    username: 'bekzod',
    fullName: 'Bekzod Karimov',
    role: 'student',
    group: '9-A',
    points: 155,
    smartCoins: 0, // Starts at 0
    isBlocked: false,
    createdAt: new Date(Date.now() - 15 * 24 * 3600 * 1000).toISOString(),
  },
];

export const INITIAL_MATERIALS: Material[] = [
  {
    id: 'mat-1',
    title: 'Algebra: Kvadrat tenglamalar va diskriminant musbiy bo\'lganda ildizlar',
    description: 'Ushbu darsda siz kvadrat tenglamalarni yechish bosqichlari bilan tanishasiz.',
    type: 'url',
    content: 'https://uz.wikipedia.org/wiki/Kvadrat_tenglama',
    addedBy: 'Asadxoja',
    date: '2026-05-20',
  },
  {
    id: 'mat-2',
    title: 'Kimyo: Kimyoviy elementlar davriy jadvali nazariyasi (PDF)',
    description: 'Darslikning 4-bobi bo\'yicha konspekt va savollar to\'plami.',
    type: 'document',
    content: 'Kimyoviy_Elementlar_Davriy_Jadvali.pdf',
    fileName: 'Kimyoviy_Elementlar_Davriy_Jadvali.pdf',
    fileSize: '2.4 MB',
    addedBy: 'Asadxoja',
    date: '2026-05-22',
  },
  {
    id: 'mat-3',
    title: 'Tarix: Amir Temur davlati va imperiyasi tarixi tahlili',
    description: '14-asrda Movarounnahr va uning atrofidagi harbiy va madaniy taraqqiyot haqida video dars.',
    type: 'video_image',
    content: 'Amir_Temur_imperiyasi_Dars.mp4',
    fileName: 'Amir_Temur_imperiyasi_Dars.mp4',
    fileSize: '45.1 MB',
    addedBy: 'Asadxoja',
    date: '2026-05-25',
  },
];

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  {
    id: 'msg-1',
    senderId: 'teacher-asadxoja',
    senderName: 'Asadxoja',
    senderRole: 'teacher',
    text: 'Assalomu alaykum o\'quvchilar! Smart High School masofaviy ta\'lim va reyting platformasiga xush kelibsiz!',
    timestamp: Date.now() - 5 * 3600 * 1000,
    isGroup: true,
  },
  {
    id: 'msg-2',
    senderId: 'admin-main',
    senderName: 'Admin',
    senderRole: 'admin',
    text: 'Barcha talabalar o\'z o\'quv ballarini to\'plab borishlari va Smart Coinlar yutib olishlari uchun barcha qulayliklar yaratildi. Oylik reyting yakunida mukofotlar avtomatik balansga tushadi!',
    timestamp: Date.now() - 4 * 3600 * 1000,
    isGroup: true,
  },
];
