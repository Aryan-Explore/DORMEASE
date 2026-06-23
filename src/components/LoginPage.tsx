/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { LogIn, Key, UserCheck, Shield, HelpCircle } from 'lucide-react';

interface LoginPageProps {
  onLoginSuccess: (token: string, user: any) => void;
}

export default function LoginPage({ onLoginSuccess }: LoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please fill in all fields.');
      return;
    }

    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Invalid credentials');
      }

      onLoginSuccess(data.token, data.user);
    } catch (err: any) {
      setError(err.message || 'Server connection error');
    } finally {
      setLoading(false);
    }
  };

  // Instant demo credential autofill & login
  const handleQuickLogin = async (demoEmail: string) => {
    setEmail(demoEmail);
    setPassword('password123');
    setError('');
    setLoading(true);

    try {
      const response = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: demoEmail, password: 'password123' })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to login');
      }

      onLoginSuccess(data.token, data.user);
    } catch (err: any) {
      setError(err.message || 'Demo login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fef9ef] text-[#1d1c16] font-sans flex flex-col justify-center items-center px-4 py-12">
      <div className="w-full max-w-md bg-[#FAF7F1] border border-[#dbc1b6] rounded-md p-8 shadow-sm">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded bg-[#944518] text-white font-bold text-2xl flex items-center justify-center mx-auto mb-3 shadow-inner">
            D
          </div>
          <h2 className="text-2xl font-semibold text-[#1d1c16] tracking-tight">Sign in to DormEase</h2>
          <p className="text-sm text-[#55433b] mt-1">Manage your collegiate hostel experience</p>
        </div>

        {error && (
          <div className="bg-red-50 border-l-4 border-[#ba1a1a] p-3 text-xs text-[#ba1a1a] rounded mb-6">
            <span className="font-semibold">Error:</span> {error}
          </div>
        )}

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label className="block text-xs font-semibold text-[#55433b] uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              placeholder="e.g. student@college.edu"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full text-sm border border-[#dbc1b6] bg-white rounded-md px-3 py-2.5 text-[#1d1c16] focus:outline-none focus:border-[#944518] transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#55433b] uppercase tracking-wider mb-1.5">
              Password
            </label>
            <input
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full text-sm border border-[#dbc1b6] bg-white rounded-md px-3 py-2.5 text-[#1d1c16] focus:outline-none focus:border-[#944518] transition-all"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 bg-[#944518] hover:bg-[#b35d2e] disabled:bg-gray-400 text-white font-medium rounded transition-all text-sm flex items-center justify-center gap-2 shadow-sm cursor-pointer mt-2"
          >
            <LogIn size={16} />
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        {/* Quick Demo Login section */}
        <div className="mt-8 pt-6 border-t border-[#dbc1b6] space-y-4">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-[#55433b] uppercase tracking-wider">
            <UserCheck size={14} className="text-[#944518]" />
            <span>Quick Pilot Sign-In (Demo Accounts)</span>
          </div>
          
          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => handleQuickLogin('student.boy1@college.edu')}
              className="px-2 py-2.5 border border-[#dbc1b6] bg-white text-[11px] font-semibold text-[#55433b] rounded hover:bg-[#ede8de] hover:text-[#1d1c16] transition-all flex flex-col items-center justify-center gap-1 text-center cursor-pointer"
            >
              <Key size={14} className="text-[#944518]" />
              <span>Student (Boy)</span>
              <span className="text-[9px] text-gray-400 font-normal">Aarav S.</span>
            </button>
            <button
              onClick={() => handleQuickLogin('student.girl1@college.edu')}
              className="px-2 py-2.5 border border-[#dbc1b6] bg-white text-[11px] font-semibold text-[#55433b] rounded hover:bg-[#ede8de] hover:text-[#1d1c16] transition-all flex flex-col items-center justify-center gap-1 text-center cursor-pointer"
            >
              <Key size={14} className="text-[#944518]" />
              <span>Student (Girl)</span>
              <span className="text-[9px] text-gray-400 font-normal">Anya S.</span>
            </button>
            <button
              onClick={() => handleQuickLogin('warden1@college.edu')}
              className="px-2 py-2.5 border border-[#dbc1b6] bg-white text-[11px] font-semibold text-[#55433b] rounded hover:bg-[#ede8de] hover:text-[#1d1c16] transition-all flex flex-col items-center justify-center gap-1 text-center cursor-pointer"
            >
              <Shield size={14} className="text-[#944518]" />
              <span>Hostel Warden</span>
              <span className="text-[9px] text-gray-400 font-normal">Prof. Iyer</span>
            </button>
          </div>
          <p className="text-[10px] text-center text-gray-400 flex items-center justify-center gap-1">
            <HelpCircle size={10} />
            Default password for all demo accounts: <strong className="font-semibold">password123</strong>
          </p>
        </div>
      </div>
    </div>
  );
}
