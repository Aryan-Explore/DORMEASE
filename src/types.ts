/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type UserRole = 'student' | 'warden' | 'admin';

export interface User {
  id: string;
  email: string;
  password?: string; // Stored as plain text for simplicity in MVP, or hashed
  role: UserRole;
  name: string;
  contact: string;
  rollNo?: string; // Students only
  blockId?: string; // Students only
  roomId?: string; // Students only
  avatar?: string;
  createdAt: string;
  updatedAt: string;
}

export interface HostelBlock {
  id: string;
  name: string;
  wardenId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Room {
  id: string;
  number: string;
  blockId: string;
  capacity: number;
  occupiedCount: number;
  createdAt: string;
  updatedAt: string;
}

export type MealType = 'breakfast' | 'lunch' | 'dinner';

export interface MealSchedule {
  id: string;
  dayOfWeek: string; // "Monday", "Tuesday", etc.
  mealType: MealType;
  menu: string;
  timings: string;
  createdAt: string;
  updatedAt: string;
}

export interface MealFeedback {
  id: string;
  studentId: string;
  studentName: string;
  mealScheduleId: string;
  mealType: MealType;
  rating: number; // 1 to 5
  comments: string;
  date: string; // YYYY-MM-DD
  createdAt: string;
  updatedAt: string;
}

export type MaintenanceCategory = 'plumbing' | 'electrical' | 'carpentry' | 'masonry' | 'others';
export type MaintenanceStatus = 'submitted' | 'in_progress' | 'resolved';

export interface MaintenanceRequest {
  id: string;
  studentId: string;
  studentName: string;
  title: string;
  category: MaintenanceCategory;
  description: string;
  photoUrl?: string;
  status: MaintenanceStatus;
  roomId: string;
  roomNumber: string;
  blockName: string;
  createdAt: string;
  updatedAt: string;
}

export type LaundryStatus = 'pending_pickup' | 'washing' | 'ready_for_pickup' | 'delivered';

export interface LaundryRecord {
  id: string;
  studentId: string;
  studentName: string;
  pickupDate: string; // YYYY-MM-DD
  deliveryDate: string; // YYYY-MM-DD
  status: LaundryStatus;
  floor?: string;
  machine?: string;
  itemsCount: number;
  roomNumber: string;
  createdAt: string;
  updatedAt: string;
}

export type AnnouncementPriority = 'normal' | 'important' | 'emergency';

export interface Announcement {
  id: string;
  authorId: string;
  authorName: string;
  title: string;
  content: string;
  priority: AnnouncementPriority;
  date: string; // YYYY-MM-DD
  createdAt: string;
  updatedAt: string;
}

export type LeaveStatus = 'pending' | 'approved' | 'rejected';

export interface LeaveRequest {
  id: string;
  studentId: string;
  studentName: string;
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  reason: string;
  status: LeaveStatus;
  approvedBy?: string; // Warden ID
  createdAt: string;
  updatedAt: string;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  studentName: string;
  date: string; // YYYY-MM-DD
  status: 'present' | 'absent';
  verifiedBy?: string; // Warden ID or Auto
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalStudents: number;
  activeComplaints: number;
  avgFoodRating: number;
  pendingLaundry: number;
  occupiedRoomsPercentage: number;
  totalRooms: number;
  occupiedRooms: number;
}
