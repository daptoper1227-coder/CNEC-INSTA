/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface User {
  id: string;
  email: string;
  name: string;
  role: 'student' | 'teacher';
  class: string; // e.g., "5A" or "Staff"
  studentId: string; // School registration/staff ID
  avatar: string;
  bio: string;
  interests: string[];
  password?: string; // exclusive custom safety password
  language?: 'zh' | 'en'; // System Language Setting
  darkMode?: boolean; // Theme setting
  locationEnabled?: boolean; // Location service preference
}

export interface Comment {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  text: string;
  createdAt: string;
}

export interface Post {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  userClass: string;
  imageUrl: string;
  content: string;
  likes: string[]; // User IDs who liked the post
  comments: Comment[];
  createdAt: string;
  // Video fields for reels support
  isVideo?: boolean;
  videoFilter?: string; // vintage, normal, cyber, monochrome, warm
  videoTextOverlay?: string; 
  videoTextPosition?: 'top' | 'center' | 'bottom';
  videoTrimStart?: number;
  videoTrimEnd?: number;
}

export interface Story {
  id: string;
  userId: string;
  userName: string;
  userAvatar: string;
  imageUrl: string;
  content?: string;
  createdAt: string;
  expiresAt: string;
  likes?: string[]; // User IDs who liked the story
  reactions?: { [userId: string]: string }; // E.g., { "user_alex": "🔥" }
  replies?: Comment[]; // Comment style replies sent in DM
}

export interface Email {
  id: string;
  fromEmail: string;
  fromName: string;
  toEmail: string;
  subject: string;
  body: string;
  createdAt: string;
  isRead: boolean;
}

export interface Homework {
  id: string;
  title: string;
  subject: string;
  description: string;
  deadline: string;
  teacherId: string;
  teacherName: string;
  googleDocTemplateUrl?: string; // Optional Google Docs/Slides template URL
  googleDocTemplateName?: string; // e.g., "安柱英文作文模板大綱"
}

export interface Submission {
  id: string;
  homeworkId: string;
  studentId: string;
  studentName: string;
  studentClass: string;
  fileName: string;
  fileSize: string;
  submittedAt: string;
  grade?: string;
  feedback?: string;
  cloudDocUrl?: string; // Link to student's Google Drive / Cloud submission
  cloudDocName?: string; // e.g., "黃卓軒_STEM劇本大綱"
}

export interface ChatMessage {
  id: string;
  senderId: string;
  senderName: string;
  recipientId: string; // or 'all_group'
  text: string;
  imageUrl?: string;
  createdAt: string;
  // Enhanced Multi-type Files
  fileUrl?: string;
  fileName?: string;
  fileType?: "image" | "video" | "document" | "text";
  fileSize?: string;
}

export interface AnonymousMessage {
  id: string;
  text: string;
  createdAt: string;
  aiStatus: 'pending' | 'approved' | 'rejected';
  aiFeedback?: string;
  privacy: 'teachers' | 'students' | 'public'; // 'teachers' | 'students' | 'public'
  likes?: string[]; // User IDs who liked the comment
  reposts?: string[]; // User IDs who reposted the comment
  comments?: Comment[]; // Nested replies array checked by AI
}

export interface Booking {
  id: string;
  applicantName: string;
  applicantClass: string;
  applicantStudentId: string;
  venue: string;
  roomNumber?: string;
  customVenueText?: string;
  date: string;
  startTime: string;
  endTime: string;
  status: 'pending' | 'approved' | 'rejected';
  teacherId?: string;
  teacherName?: string;
  teacherRemarks?: string;
  createdAt: string;
}

