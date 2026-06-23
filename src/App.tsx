/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar.tsx';
import LandingPage from './components/LandingPage.tsx';
import LoginPage from './components/LoginPage.tsx';
import StudentDashboard from './components/StudentDashboard.tsx';
import FoodFeedbackPage from './components/FoodFeedbackPage.tsx';
import MaintenancePage from './components/MaintenancePage.tsx';
import LaundryPage from './components/LaundryPage.tsx';
import AttendancePage from './components/AttendancePage.tsx';
import AnnouncementsPage from './components/AnnouncementsPage.tsx';
import ProfilePage from './components/ProfilePage.tsx';
import WardenDashboard from './components/WardenDashboard.tsx';
import { User } from './types.ts';
import { LogOut, Home } from 'lucide-react';

export default function App() {
  const [token, setToken] = useState<string | null>(localStorage.getItem('dormease_token'));
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [loading, setLoading] = useState(true);
  
  // A numeric trigger to force sub-components to reload their data when state changes globally
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  const triggerRefresh = () => {
    setRefreshTrigger(prev => prev + 1);
  };

  // Re-hydrate session on mount
  useEffect(() => {
    const checkSession = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await fetch('/api/auth/me', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        if (response.ok) {
          setUser(data);
          setIsLoggingIn(false);
        } else {
          // Token expired or invalid
          localStorage.removeItem('dormease_token');
          setToken(null);
        }
      } catch (err) {
        console.error('Session validation failed', err);
      } finally {
        setLoading(false);
      }
    };

    checkSession();
  }, [token, refreshTrigger]);

  const handleLoginSuccess = (userToken: string, loggedInUser: User) => {
    localStorage.setItem('dormease_token', userToken);
    setToken(userToken);
    setUser(loggedInUser);
    setIsLoggingIn(false);
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('dormease_token');
    setToken(null);
    setUser(null);
    setIsLoggingIn(false);
    setActiveTab('dashboard');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#fef9ef] flex flex-col justify-center items-center font-sans">
        <div className="animate-spin rounded-full h-10 w-10 border-t-2 border-b-2 border-[#944518]"></div>
        <p className="mt-4 text-sm font-semibold text-[#55433b]">Waking up DormEase...</p>
      </div>
    );
  }

  // --- UNAUTHENTICATED SCREENS ---
  if (!user) {
    if (isLoggingIn) {
      return (
        <div className="relative min-h-screen bg-[#fef9ef]">
          {/* Back button to return to marketing lander */}
          <button
            onClick={() => setIsLoggingIn(false)}
            className="absolute top-6 left-6 flex items-center gap-1.5 px-3 py-2 border border-[#dbc1b6] rounded text-xs font-semibold text-[#55433b] hover:bg-[#ede8de] hover:text-[#1d1c16] transition-all cursor-pointer bg-[#FAF7F1]"
          >
            <Home size={14} />
            <span>Back to Portal Home</span>
          </button>
          
          <LoginPage onLoginSuccess={handleLoginSuccess} />
        </div>
      );
    }

    return (
      <LandingPage 
        onGetStarted={() => setIsLoggingIn(true)} 
        onLoginAsWarden={() => setIsLoggingIn(true)} 
      />
    );
  }

  // --- AUTHENTICATED PORTALS (STUDENT & WARDEN) ---
  const isStudent = user.role === 'student';

  return (
    <div className="min-h-screen bg-[#fef9ef] text-[#1d1c16] flex font-sans">
      {/* Sidebar Navigation */}
      <Sidebar 
        role={user.role} 
        userName={user.name} 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        onLogout={handleLogout} 
      />

      {/* Main Panel Content */}
      <main className="flex-grow p-8 max-w-7xl mx-auto overflow-y-auto h-screen">
        {isStudent ? (
          // Student Dashboard screens
          <>
            {activeTab === 'dashboard' && (
              <StudentDashboard 
                token={token!} 
                setActiveTab={setActiveTab} 
                onRefreshTrigger={refreshTrigger}
                triggerRefresh={triggerRefresh}
              />
            )}
            {activeTab === 'food' && (
              <FoodFeedbackPage 
                token={token!} 
                onRefreshTrigger={refreshTrigger}
                triggerRefresh={triggerRefresh}
              />
            )}
            {activeTab === 'maintenance' && (
              <MaintenancePage 
                token={token!} 
                onRefreshTrigger={refreshTrigger}
                triggerRefresh={triggerRefresh}
              />
            )}
            {activeTab === 'laundry' && (
              <LaundryPage 
                token={token!} 
                onRefreshTrigger={refreshTrigger}
                triggerRefresh={triggerRefresh}
              />
            )}
            {activeTab === 'attendance' && (
              <AttendancePage 
                token={token!} 
                onRefreshTrigger={refreshTrigger}
                triggerRefresh={triggerRefresh}
              />
            )}
            {activeTab === 'announcements' && (
              <AnnouncementsPage 
                token={token!} 
                role={user.role}
                onRefreshTrigger={refreshTrigger}
                triggerRefresh={triggerRefresh}
              />
            )}
            {activeTab === 'profile' && (
              <ProfilePage 
                token={token!} 
                onRefreshTrigger={refreshTrigger}
                triggerRefresh={triggerRefresh}
              />
            )}
          </>
        ) : (
          // Warden Administration screens
          <>
            {/* Warden Overview, Complaints, Food, and Attendance are routed into the WardenDashboard orchestrator */}
            {activeTab === 'dashboard' && (
              <WardenDashboard 
                token={token!} 
                activeTab="dashboard" 
                setActiveTab={setActiveTab}
                onRefreshTrigger={refreshTrigger}
                triggerRefresh={triggerRefresh}
              />
            )}
            {activeTab === 'maintenance' && (
              <WardenDashboard 
                token={token!} 
                activeTab="maintenance" 
                setActiveTab={setActiveTab}
                onRefreshTrigger={refreshTrigger}
                triggerRefresh={triggerRefresh}
              />
            )}
            {activeTab === 'food' && (
              <WardenDashboard 
                token={token!} 
                activeTab="food" 
                setActiveTab={setActiveTab}
                onRefreshTrigger={refreshTrigger}
                triggerRefresh={triggerRefresh}
              />
            )}
            {activeTab === 'attendance' && (
              <WardenDashboard 
                token={token!} 
                activeTab="attendance" 
                setActiveTab={setActiveTab}
                onRefreshTrigger={refreshTrigger}
                triggerRefresh={triggerRefresh}
              />
            )}
            
            {/* Announcements is identical to students' notice board, but dynamically unlocks creation & deletion controls since role is Warden */}
            {activeTab === 'announcements' && (
              <AnnouncementsPage 
                token={token!} 
                role={user.role} 
                onRefreshTrigger={refreshTrigger}
                triggerRefresh={triggerRefresh}
              />
            )}
          </>
        )}
      </main>
    </div>
  );
}
