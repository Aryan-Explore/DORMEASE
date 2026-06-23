/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  LayoutDashboard, 
  UtensilsCrossed, 
  Wrench, 
  Shirt, 
  CalendarCheck2, 
  Megaphone, 
  User, 
  LogOut 
} from 'lucide-react';
import { UserRole } from '../types.ts';

interface SidebarProps {
  role: UserRole;
  userName: string;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
}

export default function Sidebar({ role, userName, activeTab, setActiveTab, onLogout }: SidebarProps) {
  const isStudent = role === 'student';

  const menuItems = isStudent ? [
    { id: 'dashboard', name: 'Dashboard', icon: LayoutDashboard },
    { id: 'food', name: 'Food Feedback', icon: UtensilsCrossed },
    { id: 'maintenance', name: 'Maintenance', icon: Wrench },
    { id: 'laundry', name: 'Laundry', icon: Shirt },
    { id: 'attendance', name: 'Attendance', icon: CalendarCheck2 },
    { id: 'announcements', name: 'Announcements', icon: Megaphone },
  ] : [
    { id: 'dashboard', name: 'Overview', icon: LayoutDashboard },
    { id: 'maintenance', name: 'Complaints', icon: Wrench },
    { id: 'food', name: 'Food Analytics', icon: UtensilsCrossed },
    { id: 'announcements', name: 'Announcements', icon: Megaphone },
    { id: 'attendance', name: 'Attendance', icon: CalendarCheck2 },
  ];

  return (
    <aside className="w-64 bg-[#fef9ef] border-r border-[#dbc1b6] flex flex-col justify-between h-screen sticky top-0 font-sans">
      <div className="p-6">
        <div className="mb-8">
          <h1 className="text-2xl font-semibold text-[#944518] tracking-tight">DormEase {isStudent ? 'Student' : 'Warden'}</h1>
          <p className="text-xs text-[#55433b] font-medium tracking-wide uppercase mt-1">
            {isStudent ? 'Hostel Life Simplified' : 'Management Portal'}
          </p>
        </div>

        <nav className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-md text-sm font-medium transition-all ${
                  isActive 
                    ? 'bg-[#944518] text-[#ffffff] shadow-sm' 
                    : 'text-[#55433b] hover:bg-[#ede8de] hover:text-[#1d1c16]'
                }`}
              >
                <Icon size={18} className={isActive ? 'text-[#ffffff]' : 'text-[#887369]'} />
                <span>{item.name}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="p-6 border-t border-[#dbc1b6]">
        {isStudent && (
          <button
            onClick={() => setActiveTab('profile')}
            className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-md text-sm font-medium mb-3 transition-all ${
              activeTab === 'profile' 
                ? 'bg-[#944518] text-[#ffffff]' 
                : 'text-[#55433b] hover:bg-[#ede8de] hover:text-[#1d1c16]'
            }`}
          >
            <User size={18} className={activeTab === 'profile' ? 'text-[#ffffff]' : 'text-[#887369]'} />
            <span>Profile</span>
          </button>
        )}

        <div className="flex items-center justify-between pt-1">
          <div className="truncate max-w-[140px]">
            <p className="text-xs text-gray-400 font-medium">Logged in as</p>
            <p className="text-sm font-medium text-[#1d1c16] truncate">{userName}</p>
          </div>
          <button 
            onClick={onLogout}
            title="Sign Out"
            className="p-2 text-gray-400 hover:text-[#ba1a1a] hover:bg-red-50 rounded-md transition-all cursor-pointer"
          >
            <LogOut size={18} />
          </button>
        </div>
      </div>
    </aside>
  );
}
