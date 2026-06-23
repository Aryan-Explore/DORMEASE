/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  CalendarCheck2, 
  PlusCircle, 
  History, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  FileText,
  Percent,
  TrendingUp
} from 'lucide-react';
import { LeaveRequest } from '../types.ts';

interface AttendancePageProps {
  token: string;
  triggerRefresh: () => void;
  onRefreshTrigger: number;
}

export default function AttendancePage({ token, triggerRefresh, onRefreshTrigger }: AttendancePageProps) {
  const [stats, setStats] = useState<any>(null);
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Leave Form
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [reason, setReason] = useState('');
  
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // 1. Fetch attendance summary stats
        const attRes = await fetch('/api/attendance/summary', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const attData = await attRes.json();

        // 2. Fetch leave requests
        const leaveRes = await fetch('/api/leaves', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const leaveData = await leaveRes.json();

        if (attRes.ok) setStats(attData);
        if (leaveRes.ok) setLeaves(leaveData);
      } catch (err) {
        console.error('Failed to load attendance page data', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token, onRefreshTrigger]);

  const handleSubmitLeave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDate || !endDate || !reason) {
      setErrorMsg('All fields are required.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const response = await fetch('/api/leaves', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ startDate, endDate, reason })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit leave request');
      }

      setSuccessMsg('Out-Station Leave Request submitted successfully! A warden will review it.');
      setStartDate('');
      setEndDate('');
      setReason('');
      triggerRefresh();
    } catch (err: any) {
      setErrorMsg(err.message || 'Server error');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending':
        return (
          <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-yellow-50 text-yellow-800 border border-yellow-200 uppercase">
            <Clock size={11} />
            <span>Pending</span>
          </span>
        );
      case 'approved':
        return (
          <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-green-50 text-green-800 border border-green-200 uppercase">
            <CheckCircle2 size={11} />
            <span>Approved</span>
          </span>
        );
      case 'rejected':
        return (
          <span className="flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded bg-red-50 text-red-800 border border-red-200 uppercase">
            <XCircle size={11} />
            <span>Rejected</span>
          </span>
        );
      default:
        return null;
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#944518]"></div>
        <span className="ml-3 text-sm text-[#55433b] font-medium">Loading attendance logs...</span>
      </div>
    );
  }

  return (
    <div className="space-y-8 font-sans">
      {/* Page Title */}
      <div>
        <h2 className="text-2xl font-semibold text-[#1d1c16] tracking-tight">Attendance & Leave Requests</h2>
        <p className="text-sm text-[#55433b] mt-1">Monitor biometric attendance logs or apply for official hostel leaves.</p>
      </div>

      {/* Attendance Stats Header */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-[#FAF7F1] border border-[#dbc1b6] rounded-md p-5 flex items-center gap-4 shadow-2xs">
            <div className="w-10 h-10 rounded bg-[#944518]/10 text-[#944518] border border-[#944518]/20 flex items-center justify-center">
              <Percent size={18} />
            </div>
            <div>
              <p className="text-xs text-gray-400 font-medium">Monthly Attendance</p>
              <h3 className="text-xl font-bold text-[#1d1c16] mt-0.5">{stats.percentage}%</h3>
            </div>
          </div>

          <div className="bg-[#FAF7F1] border border-[#dbc1b6] rounded-md p-5 flex items-center gap-4 shadow-2xs">
            <div className="w-10 h-10 rounded bg-[#944518]/10 text-[#944518] border border-[#944518]/20 flex items-center justify-center">
              <CalendarCheck2 size={18} />
            </div>
            <div>
              <p className="text-xs text-gray-400 font-medium">Classes Present</p>
              <h3 className="text-xl font-bold text-green-700 mt-0.5">{stats.presentClasses} / {stats.totalClasses}</h3>
            </div>
          </div>

          <div className="bg-[#FAF7F1] border border-[#dbc1b6] rounded-md p-5 flex items-center gap-4 shadow-2xs">
            <div className="w-10 h-10 rounded bg-[#944518]/10 text-[#944518] border border-[#944518]/20 flex items-center justify-center">
              <TrendingUp size={18} />
            </div>
            <div>
              <p className="text-xs text-gray-400 font-medium">Warden Validation</p>
              <h3 className="text-xl font-bold text-[#1d1c16] mt-0.5">Biometric Verified</h3>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Form Column (5 cols) */}
        <div className="lg:col-span-5 bg-[#FAF7F1] border border-[#dbc1b6] rounded-md p-6 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#944518] uppercase tracking-wide mb-6">
            <PlusCircle size={16} />
            <span>Apply for Out-Station Pass</span>
          </div>

          {successMsg && (
            <div className="bg-green-50 border-l-4 border-green-600 p-3.5 text-xs text-green-700 rounded mb-6 flex items-center gap-2">
              <CheckCircle2 size={16} className="text-green-600 flex-shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          {errorMsg && (
            <div className="bg-red-50 border-l-4 border-[#ba1a1a] p-3 text-xs text-[#ba1a1a] rounded mb-6">
              <strong>Error:</strong> {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmitLeave} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-[#55433b] uppercase tracking-wider mb-1.5">
                  Start Date
                </label>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="w-full text-sm border border-[#dbc1b6] bg-white rounded-md px-3 py-2.5 text-[#1d1c16] focus:outline-none focus:border-[#944518] transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#55433b] uppercase tracking-wider mb-1.5">
                  End Date
                </label>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="w-full text-sm border border-[#dbc1b6] bg-white rounded-md px-3 py-2.5 text-[#1d1c16] focus:outline-none focus:border-[#944518] transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#55433b] uppercase tracking-wider mb-1.5 flex items-center gap-1">
                <FileText size={13} />
                <span>Reason for Leave</span>
              </label>
              <textarea
                rows={4}
                placeholder="Describe your destination, emergency details, or official reason (e.g. sister wedding or medical issue)..."
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full text-sm border border-[#dbc1b6] bg-white rounded-md px-3 py-2.5 text-[#1d1c16] focus:outline-none focus:border-[#944518] transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-[#944518] hover:bg-[#b35d2e] disabled:bg-gray-400 text-white font-medium rounded shadow-sm text-sm transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <CalendarCheck2 size={16} />
              {submitting ? 'Submitting Application...' : 'Apply for Leave'}
            </button>
          </form>
        </div>

        {/* History Column (7 cols) */}
        <div className="lg:col-span-7 bg-[#FAF7F1] border border-[#dbc1b6] rounded-md p-6 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#944518] uppercase tracking-wide mb-6">
            <History size={16} />
            <span>Leave Pass Records ({leaves.length})</span>
          </div>

          {leaves.length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-16">No leave requests applied yet.</p>
          ) : (
            <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 scrollbar-thin">
              {leaves.map((lv) => (
                <div key={lv.id} className="bg-white border border-[#ede8de] rounded p-4 space-y-2.5 hover:border-[#dbc1b6] transition-all">
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <span className="text-[10px] font-bold text-gray-400 uppercase font-mono">
                        Pass #{lv.id.slice(-6).toUpperCase()}
                      </span>
                      <h4 className="text-xs font-bold text-[#1d1c16] mt-1">
                        {lv.startDate} to {lv.endDate}
                      </h4>
                    </div>
                    {getStatusBadge(lv.status)}
                  </div>

                  <p className="text-xs text-[#55433b] italic bg-[#FAF7F1] p-2.5 rounded border border-dashed border-[#ede8de]">
                    "{lv.reason}"
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
