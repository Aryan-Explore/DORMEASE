/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { 
  Utensils, 
  Wrench, 
  Shirt, 
  Megaphone, 
  Calendar, 
  UserCircle 
} from 'lucide-react';

interface LandingPageProps {
  onGetStarted: () => void;
  onLoginAsWarden: () => void;
}

export default function LandingPage({ onGetStarted, onLoginAsWarden }: LandingPageProps) {
  return (
    <div className="min-h-screen bg-[#fef9ef] text-[#1d1c16] font-sans flex flex-col justify-between">
      {/* Navigation */}
      <header className="px-6 md:px-12 py-5 flex items-center justify-between border-b border-[#dbc1b6] relative">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded bg-[#944518] flex items-center justify-center text-white font-bold text-lg">D</div>
          <span className="text-xl font-bold text-[#1d1c16] tracking-tight">DormEase</span>
        </div>
        
        <nav className="hidden md:flex absolute left-1/2 -translate-x-1/2 items-center gap-8 text-sm font-medium text-[#55433b]">
          <a href="#home" className="text-[#944518] underline underline-offset-4">Home</a>
          <a href="#features" className="hover:text-[#944518] transition-colors">Features</a>
        </nav>

        <div className="flex items-center gap-3">
          <button 
            onClick={onLoginAsWarden}
            className="px-4 py-2 border border-[#dbc1b6] text-sm font-medium rounded text-[#55433b] hover:bg-[#ede8de] hover:text-[#1d1c16] transition-all cursor-pointer"
          >
            Warden Login
          </button>
          <button 
            onClick={onGetStarted}
            className="px-4 py-2 bg-[#944518] hover:bg-[#b35d2e] text-white text-sm font-medium rounded shadow-sm transition-all cursor-pointer"
          >
            Student Login
          </button>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex-grow">
        <section id="home" className="max-w-6xl mx-auto px-6 md:px-12 py-16 md:py-24 grid md:grid-cols-12 gap-12 items-center">
          <div className="md:col-span-7 space-y-6">
            <h1 className="text-4xl md:text-5xl font-semibold text-[#1d1c16] leading-tight tracking-tight font-sans">
              Manage Hostel Life <br/>Without The Chaos
            </h1>
            <p className="text-lg text-[#55433b] leading-relaxed max-w-lg">
              DormEase helps students manage food, laundry, complaints, attendance, and announcements from one simple platform.
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button 
                onClick={onGetStarted}
                className="px-6 py-3 bg-[#944518] hover:bg-[#b35d2e] text-[#ffffff] font-medium rounded shadow-sm transition-all text-sm cursor-pointer"
              >
                Get Started
              </button>
            </div>
          </div>

          {/* Minimalist Drawing Representation */}
          <div className="md:col-span-5 flex justify-center">
            <div className="w-full max-w-sm border-2 border-[#dbc1b6] rounded-lg p-6 bg-[#FAF7F1] relative overflow-hidden shadow-sm">
              <div className="h-4 bg-[#ede8de] rounded w-1/3 mb-4"></div>
              <div className="space-y-2 mb-6">
                <div className="h-2 bg-[#dbc1b6] rounded w-full"></div>
                <div className="h-2 bg-[#dbc1b6] rounded w-5/6"></div>
                <div className="h-2 bg-[#dbc1b6] rounded w-2/3"></div>
              </div>
              <div className="border border-dashed border-[#dbc1b6] rounded-md p-6 flex flex-col items-center justify-center bg-[#fef9ef]">
                {/* Visual sketch simulation */}
                <div className="w-12 h-12 rounded-full border-2 border-[#944518] flex items-center justify-center text-[#944518] mb-2 font-mono text-xl font-bold animate-pulse">
                  ✓
                </div>
                <span className="text-xs font-mono text-[#887369]">DormEase Workspace</span>
              </div>
              <div className="absolute -bottom-6 -right-6 w-24 h-24 rounded-full bg-[#ffdbcb] opacity-40"></div>
            </div>
          </div>
        </section>

        {/* Features Section */}
        <section id="features" className="bg-[#FAF7F1] border-t border-b border-[#dbc1b6] py-20">
          <div className="max-w-6xl mx-auto px-6 md:px-12 text-center">
            <h2 className="text-3xl font-semibold text-[#1d1c16] tracking-tight">Everything in its place</h2>
            <p className="text-sm text-[#55433b] mt-2 mb-12">Simple tools for everyday campus living.</p>

            <div className="grid md:grid-cols-3 gap-8">
              {/* Feature 1 */}
              <div className="bg-[#fef9ef] border border-[#dbc1b6] rounded-md p-6 text-left hover:-translate-y-1 hover:shadow-md transition-all">
                <div className="w-10 h-10 border border-[#dbc1b6] rounded bg-[#ffffff] flex items-center justify-center text-[#944518] mb-4">
                  <Utensils size={20} />
                </div>
                <h3 className="text-lg font-semibold text-[#1d1c16] mb-2">Food Feedback</h3>
                <p className="text-sm text-[#55433b]">Rate meals and provide feedback to improve hostel dining.</p>
              </div>

              {/* Feature 2 */}
              <div className="bg-[#fef9ef] border border-[#dbc1b6] rounded-md p-6 text-left hover:-translate-y-1 hover:shadow-md transition-all">
                <div className="w-10 h-10 border border-[#dbc1b6] rounded bg-[#ffffff] flex items-center justify-center text-[#944518] mb-4">
                  <Wrench size={20} />
                </div>
                <h3 className="text-lg font-semibold text-[#1d1c16] mb-2">Maintenance</h3>
                <p className="text-sm text-[#55433b]">Report hostel issues and track their status.</p>
              </div>

              {/* Feature 3 */}
              <div className="bg-[#fef9ef] border border-[#dbc1b6] rounded-md p-6 text-left hover:-translate-y-1 hover:shadow-md transition-all">
                <div className="w-10 h-10 border border-[#dbc1b6] rounded bg-[#ffffff] flex items-center justify-center text-[#944518] mb-4">
                  <Shirt size={20} />
                </div>
                <h3 className="text-lg font-semibold text-[#1d1c16] mb-2">Laundry</h3>
                <p className="text-sm text-[#55433b]">Track pickup and delivery schedules.</p>
              </div>

              {/* Feature 4 */}
              <div className="bg-[#fef9ef] border border-[#dbc1b6] rounded-md p-6 text-left hover:-translate-y-1 hover:shadow-md transition-all">
                <div className="w-10 h-10 border border-[#dbc1b6] rounded bg-[#ffffff] flex items-center justify-center text-[#944518] mb-4">
                  <Megaphone size={20} />
                </div>
                <h3 className="text-lg font-semibold text-[#1d1c16] mb-2">Announcements</h3>
                <p className="text-sm text-[#55433b]">Stay updated with hostel notices and events.</p>
              </div>

              {/* Feature 5 */}
              <div className="bg-[#fef9ef] border border-[#dbc1b6] rounded-md p-6 text-left hover:-translate-y-1 hover:shadow-md transition-all">
                <div className="w-10 h-10 border border-[#dbc1b6] rounded bg-[#ffffff] flex items-center justify-center text-[#944518] mb-4">
                  <Calendar size={20} />
                </div>
                <h3 className="text-lg font-semibold text-[#1d1c16] mb-2">Attendance</h3>
                <p className="text-sm text-[#55433b]">Monitor attendance records and leave requests.</p>
              </div>

              {/* Feature 6 */}
              <div className="bg-[#fef9ef] border border-[#dbc1b6] rounded-md p-6 text-left hover:-translate-y-1 hover:shadow-md transition-all">
                <div className="w-10 h-10 border border-[#dbc1b6] rounded bg-[#ffffff] flex items-center justify-center text-[#944518] mb-4">
                  <UserCircle size={20} />
                </div>
                <h3 className="text-lg font-semibold text-[#1d1c16] mb-2">Student Profile</h3>
                <p className="text-sm text-[#55433b]">Manage personal and hostel information.</p>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-[#FAF7F1] border-t border-[#dbc1b6] py-10 text-center font-sans">
        <div className="max-w-6xl mx-auto px-6 space-y-4">
          <p className="font-bold text-sm text-[#1d1c16]">DormEase</p>
          <div className="flex justify-center gap-6 text-xs text-[#55433b]">
            <a href="#privacy" className="hover:underline">Privacy Policy</a>
            <a href="#terms" className="hover:underline">Terms of Service</a>
            <a href="#contact" className="hover:underline">Contact Us</a>
          </div>
          <p className="text-xs text-gray-400 mt-4">
            © 2026 DormEase. Built for collegiate comfort.
          </p>
        </div>
      </footer>
    </div>
  );
}
