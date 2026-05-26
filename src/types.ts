/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'admin' | 'teacher' | 'student';

export interface User {
  id: string;
  username: string;
  fullName: string;
  role: UserRole;
  password?: string; // used for student logins
  group?: string; // e.g. "9-A", "10-B"
  points: number; // accumulated score for ratings
  smartCoins: number; // spendable currency
  isBlocked: boolean; // if true, student can't access video darslar & smart magazin
  profileImage?: string; // base64 compressed string
  createdAt: string;
}

export type MaterialType = 'url' | 'video_image' | 'document';

export interface Material {
  id: string;
  title: string;
  description: string;
  type: MaterialType;
  content: string; // URL, object URL or Base64/Description
  fileName?: string;
  fileSize?: string;
  addedBy: string; // Teacher full name or username
  date: string;
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: UserRole;
  receiverId?: string; // empty if it is a group chat message
  text: string;
  timestamp: number;
  isGroup: boolean;
}

export interface ShopItem {
  id: string;
  name: string;
  price: number;
  description: string;
  category: string;
  iconName: string; // lucide icon identifier
}

export interface PurchaseLog {
  id: string;
  studentId: string;
  studentName: string;
  itemId: string;
  itemName: string;
  price: number;
  date: string;
}

export interface CoinTransaction {
  id: string;
  studentId: string;
  amount: number; // positive for earn, negative for spent
  description: string;
  date: string;
}
