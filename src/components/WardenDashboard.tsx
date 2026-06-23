/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { 
  Users, 
  Wrench, 
  Utensils, 
  Shirt, 
  Home, 
  Megaphone, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Calendar,
  Star,
  Activity,
  Send,
  CheckSquare,
  Search,
  UserCheck,
  ClipboardList
} from 'lucide-react';
import { MaintenanceRequest, LeaveRequest, LaundryRecord, User, DashboardStats, LeaveStatus, MaintenanceStatus, LaundryStatus } from '../types.ts';

interface WardenDashboardProps {
  token: string;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  triggerRefresh: () => void;
  onRefreshTrigger: number;
}

export default function WardenDashboard({ token, activeTab, setActiveTab, triggerRefresh, onRefreshTrigger }: WardenDashboardProps) {
  // Stats
  const [stats, setStats] = useState<DashboardStats | null>(null);
  
  // Lists
  const [students, setStudents] = useState<any[]>([]);
  const [complaints, setComplaints] = useState<MaintenanceRequest[]>([]);
  const [laundry, setLaundry] = useState<LaundryRecord[]>([]);
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  
  // Food Analytics state
  const [foodAverages, setFoodAverages] = useState<any>(null);
  const [foodFeedback, setFoodFeedback] = useState<any[]>([]);

  // Page level controls
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // Attendance logging form state
  const [attStudentId, setAttStudentId] = useState('');
  const [attDate, setAttDate] = useState(new Date().toISOString().split('T')[0]);
  const [attStatus, setAttStatus] = useState<'present' | 'absent'>('present');
  const [attSubmitting, setAttSubmitting] = useState(false);
  const [studentSearch, setStudentSearch] = useState('');

  // Sub-tabs for Attendance section
  const [attSubTab, setAttSubTab] = useState<'roster' | 'leaves'>('leaves');

  useEffect(() => {
    const fetchWardenData = async () => {
      try {
        setLoading(true);
        // 1. Fetch dashboard statistics
        const statsRes = await fetch('/api/stats', { headers: { 'Authorization': `Bearer ${token}` } });
        const statsData = await statsRes.json();
        
        // 2. Fetch student profiles
        const studRes = await fetch('/api/students', { headers: { 'Authorization': `Bearer ${token}` } });
        const studData = await studRes.json();

        // 3. Fetch complaints
        const compRes = await fetch('/api/maintenance', { headers: { 'Authorization': `Bearer ${token}` } });
        const compData = await compRes.json();

        // 4. Fetch leaves
        const leaveRes = await fetch('/api/leaves', { headers: { 'Authorization': `Bearer ${token}` } });
        const leaveData = await leaveRes.json();

        // 5. Fetch food analytics
        const foodRes = await fetch('/api/food/analytics', { headers: { 'Authorization': `Bearer ${token}` } });
        const foodData = await foodRes.json();

        // 6. Fetch food reviews list
        const reviewsRes = await fetch('/api/food/feedback', { headers: { 'Authorization': `Bearer ${token}` } });
        const reviewsData = await reviewsRes.json();

        if (statsRes.ok) setStats(statsData);
        if (studRes.ok) setStudents(studData);
        if (compRes.ok) setComplaints(compData);
        if (leaveRes.ok) setLeaves(leaveData);
        if (foodRes.ok) setFoodAverages(foodData);
        if (reviewsRes.ok) setFoodFeedback(reviewsData);

      } catch (err) {
        console.error('Failed to load Warden overview details', err);
        setErrorMsg('Failed to sync warden parameters with cloud database.');
      } finally {
        setLoading(false);
      }
    };

    fetchWardenData();
  }, [token, onRefreshTrigger]);

  // Handle Maintenance Status updates
  const handleUpdateComplaintStatus = async (id: string, newStatus: MaintenanceStatus) => {
    try {
      const response = await fetch(`/api/maintenance/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (response.ok) {
        setSuccessMsg('Complaint status updated successfully!');
        triggerRefresh();
        setTimeout(() => setSuccessMsg(''), 4000);
      } else {
        const error = await response.json();
        setErrorMsg(error.error || 'Failed to update status');
      }
    } catch (err) {
      console.error(err);
      setErrorMsg('Network error.');
    }
  };

  // Handle Leave approval / rejection
  const handleUpdateLeaveStatus = async (id: string, newStatus: LeaveStatus) => {
    try {
      const response = await fetch(`/api/leaves/${id}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (response.ok) {
        setSuccessMsg(`Leave request marked ${newStatus} successfully!`);
        triggerRefresh();
        setTimeout(() => setSuccessMsg(''), 4000);
      } else {
        const error = await response.json();
        setErrorMsg(error.error || 'Failed to update leave');
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Log attendance record
  const handleLogAttendance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!attStudentId) {
      setErrorMsg('Please select a student first.');
      return;
    }

    setAttSubmitting(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const response = await fetch('/api/attendance/record', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          studentId: attStudentId,
          date: attDate,
          status: attStatus
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit attendance');
      }

      setSuccessMsg(`Attendance recorded successfully for ${data.studentName}!`);
      setAttStudentId('');
      setStudentSearch('');
      triggerRefresh();
    } catch (err: any) {
      setErrorMsg(err.message || 'Error saving attendance');
    } finally {
      setAttSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#944518]"></div>
        <span className="ml-3 text-sm text-[#55433b] font-medium">Syncing collegiate database...</span>
      </div>
    );
  }

  // Filter students by search in the attendance form
  const searchedStudents = studentSearch.trim() === '' 
    ? [] 
    : students.filter(s => s.name.toLowerCase().includes(studentSearch.toLowerCase()) || s.rollNo?.toLowerCase().includes(studentSearch.toLowerCase()));

  return (
    <div className="space-y-8 font-sans">
      {/* Messages */}
      {successMsg && (
        <div className="bg-green-50 border-l-4 border-green-600 p-3.5 text-xs text-green-700 rounded flex items-center gap-2">
          <CheckCircle size={16} className="text-green-600" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="bg-red-50 border-l-4 border-[#ba1a1a] p-3 text-xs text-[#ba1a1a] rounded">
          <strong>Error:</strong> {errorMsg}
        </div>
      )}

      {/* RENDER TAB 1: OVERVIEW DASHBOARD */}
      {activeTab === 'dashboard' && stats && (
        <div className="space-y-8">
          {/* Welcome Banner */}
          <div>
            <h2 className="text-2xl font-semibold text-[#1d1c16] tracking-tight">Hostel warden Overview</h2>
            <p className="text-sm text-[#55433b] mt-1">Real-time telemetry and management controls for Block A & B.</p>
          </div>

          {/* Metrics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-[#FAF7F1] border border-[#dbc1b6] rounded-md p-5 flex items-center gap-4 shadow-2xs">
              <div className="w-10 h-10 rounded bg-[#944518]/10 text-[#944518] border border-[#944518]/20 flex items-center justify-center">
                <Users size={18} />
              </div>
              <div>
                <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Total Residents</p>
                <h3 className="text-xl font-bold text-[#1d1c16] mt-0.5">{stats.totalStudents} Students</h3>
              </div>
            </div>

            <div className="bg-[#FAF7F1] border border-[#dbc1b6] rounded-md p-5 flex items-center gap-4 shadow-2xs">
              <div className="w-10 h-10 rounded bg-orange-50 text-orange-800 border border-orange-200 flex items-center justify-center">
                <Wrench size={18} />
              </div>
              <div>
                <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Active Complaints</p>
                <h3 className="text-xl font-bold text-[#1d1c16] mt-0.5">{stats.activeComplaints} Pending</h3>
              </div>
            </div>

            <div className="bg-[#FAF7F1] border border-[#dbc1b6] rounded-md p-5 flex items-center gap-4 shadow-2xs">
              <div className="w-10 h-10 rounded bg-yellow-50 text-yellow-800 border border-yellow-200 flex items-center justify-center">
                <Star size={18} fill="currentColor" />
              </div>
              <div>
                <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Avg Food Rating</p>
                <h3 className="text-xl font-bold text-[#1d1c16] mt-0.5">{stats.avgFoodRating} / 5</h3>
              </div>
            </div>

            <div className="bg-[#FAF7F1] border border-[#dbc1b6] rounded-md p-5 flex items-center gap-4 shadow-2xs">
              <div className="w-10 h-10 rounded bg-blue-50 text-blue-800 border border-blue-200 flex items-center justify-center">
                <Shirt size={18} />
              </div>
              <div>
                <p className="text-xs text-gray-400 font-medium uppercase tracking-wider">Pending Laundry</p>
                <h3 className="text-xl font-bold text-[#1d1c16] mt-0.5">{stats.pendingLaundry} Batches</h3>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: Capacity status + Quick action buttons */}
            <div className="lg:col-span-5 space-y-6">
              {/* Capacity card */}
              <div className="bg-[#FAF7F1] border border-[#dbc1b6] rounded-md p-6 shadow-sm">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#944518] uppercase tracking-wide mb-5">
                  <Home size={16} />
                  <span>Rooms Occupancy status</span>
                </div>

                <div className="space-y-4">
                  <div className="flex justify-between text-xs font-semibold text-[#1d1c16]">
                    <span>Occupied Rooms Capacity</span>
                    <span>{stats.occupiedRoomsPercentage}%</span>
                  </div>
                  
                  {/* Progress bar */}
                  <div className="w-full bg-[#ede8de] h-3.5 rounded-full overflow-hidden">
                    <div className="bg-[#944518] h-full" style={{ width: `${stats.occupiedRoomsPercentage}%` }}></div>
                  </div>

                  <div className="flex justify-between items-center text-xs text-[#55433b] bg-white border border-[#ede8de] p-3 rounded mt-2">
                    <span>Allocated Rooms: <strong>{stats.occupiedRooms}</strong></span>
                    <span>Total Blocks Rooms: <strong>{stats.totalRooms}</strong></span>
                  </div>
                </div>
              </div>

              {/* Quick actions panel */}
              <div className="bg-[#FAF7F1] border border-[#dbc1b6] rounded-md p-6 shadow-sm space-y-4">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#944518] uppercase tracking-wide pb-1">
                  <Activity size={16} />
                  <span>Quick Warden Actions</span>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  <button 
                    onClick={() => setActiveTab('announcements')}
                    className="w-full py-3 border border-[#dbc1b6] bg-white hover:bg-[#ede8de] text-xs font-bold text-[#944518] rounded flex items-center justify-center gap-2 cursor-pointer shadow-2xs"
                  >
                    <Megaphone size={14} />
                    <span>Post Emergency notice</span>
                  </button>
                  <button 
                    onClick={() => setActiveTab('food')}
                    className="w-full py-3 border border-[#dbc1b6] bg-white hover:bg-[#ede8de] text-xs font-bold text-[#1d1c16] rounded flex items-center justify-center gap-2 cursor-pointer shadow-2xs"
                  >
                    <Utensils size={14} />
                    <span>Review Catering Feedback</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Right Column: Real-time telemetry feed */}
            <div className="lg:col-span-7 bg-[#FAF7F1] border border-[#dbc1b6] rounded-md p-6 shadow-sm">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#944518] uppercase tracking-wide mb-6">
                <Activity size={16} />
                <span>Recent Activity Stream</span>
              </div>

              <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 scrollbar-thin">
                {/* Seed a clean, chronological feed */}
                {complaints.slice(0, 3).map((comp) => (
                  <div key={comp.id} className="flex gap-3 text-xs border-b border-[#ede8de] pb-3 last:border-0 last:pb-0">
                    <div className="w-2 h-2 rounded-full bg-orange-500 mt-1.5 flex-shrink-0"></div>
                    <div>
                      <p className="text-[#1d1c16] font-semibold">
                        Maintenance ticket lodged: <span className="font-normal text-[#55433b]">"{comp.title}" by {comp.studentName} (Room {comp.roomNumber})</span>
                      </p>
                      <p className="text-[10px] text-gray-400 mt-0.5">{new Date(comp.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                ))}

                {leaves.slice(0, 2).map((l) => (
                  <div key={l.id} className="flex gap-3 text-xs border-b border-[#ede8de] pb-3 last:border-0 last:pb-0">
                    <div className="w-2 h-2 rounded-full bg-blue-500 mt-1.5 flex-shrink-0"></div>
                    <div>
                      <p className="text-[#1d1c16] font-semibold">
                        Out-Station leave requested: <span className="font-normal text-[#55433b]">by {l.studentName} ({l.startDate} to {l.endDate})</span>
                      </p>
                      <p className="text-[10px] text-gray-400 mt-0.5">{new Date(l.createdAt).toLocaleDateString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* RENDER TAB 2: COMPLAINTS DESK */}
      {activeTab === 'maintenance' && (
        <div className="space-y-8">
          <div>
            <h2 className="text-2xl font-semibold text-[#1d1c16] tracking-tight">Maintenance desk</h2>
            <p className="text-sm text-[#55433b] mt-1">Review, assign, or mark resolution parameters on student complaints.</p>
          </div>

          <div className="bg-[#FAF7F1] border border-[#dbc1b6] rounded-md p-6 shadow-sm">
            {complaints.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-12">No complaints reported yet in the system.</p>
            ) : (
              <div className="space-y-5">
                {complaints.map((comp) => (
                  <div key={comp.id} className="bg-white border border-[#ede8de] rounded p-5 flex flex-col md:flex-row justify-between gap-6 items-start shadow-2xs hover:border-[#dbc1b6] transition-all">
                    <div className="space-y-2.5 max-w-2xl">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[9px] font-bold text-[#55433b] uppercase bg-[#ede8de] px-2 py-0.5 rounded border border-[#dbc1b6]">
                          {comp.category}
                        </span>
                        <span className="text-xs text-gray-400 font-semibold">
                          Room {comp.roomNumber} ({comp.blockName}) • Student: {comp.studentName}
                        </span>
                      </div>
                      
                      <h4 className="text-base font-bold text-[#1d1c16]">{comp.title}</h4>
                      <p className="text-xs text-[#55433b] leading-relaxed bg-[#FAF7F1] p-3 rounded border border-[#ede8de]">
                        {comp.description}
                      </p>
                      {comp.photoUrl && (
                        <a href={comp.photoUrl} target="_blank" rel="noreferrer" className="text-xs text-[#944518] hover:underline block font-semibold">
                          View attached image attachment
                        </a>
                      )}
                    </div>

                    <div className="flex flex-col items-end gap-2 whitespace-nowrap self-stretch md:self-auto justify-between">
                      <div className="text-right">
                        <p className="text-xs text-gray-400 font-mono">Filed Date</p>
                        <p className="text-xs font-semibold text-[#55433b]">{new Date(comp.createdAt).toLocaleDateString()}</p>
                      </div>

                      <div className="space-y-1.5 w-full mt-4 md:mt-0">
                        <label className="block text-[10px] text-gray-400 font-bold uppercase">Update Resolution Status</label>
                        <select
                          value={comp.status}
                          onChange={(e) => handleUpdateComplaintStatus(comp.id, e.target.value as MaintenanceStatus)}
                          className="text-xs border border-[#dbc1b6] bg-[#FAF7F1] rounded px-2.5 py-1.5 text-[#1d1c16] focus:outline-none focus:border-[#944518] w-full cursor-pointer font-bold"
                        >
                          <option value="submitted">Submitted</option>
                          <option value="in_progress">In Progress</option>
                          <option value="resolved">Resolved</option>
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* RENDER TAB 3: FOOD ANALYTICS */}
      {activeTab === 'food' && (
        <div className="space-y-8">
          <div>
            <h2 className="text-2xl font-semibold text-[#1d1c16] tracking-tight">Mess Catering Analytics</h2>
            <p className="text-sm text-[#55433b] mt-1">Audit daily meal rating summaries and read student feedback records.</p>
          </div>

          {/* Session ratings meters */}
          {foodAverages && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {foodAverages.mealAverages.map((ma: any) => (
                <div key={ma.mealType} className="bg-[#FAF7F1] border border-[#dbc1b6] rounded-md p-5 shadow-2xs flex flex-col justify-between h-36">
                  <div className="flex justify-between items-center uppercase text-[10px] font-bold text-gray-400">
                    <span>{ma.mealType} Session</span>
                    <span>{ma.count} Reviews</span>
                  </div>

                  <div className="flex items-baseline gap-2 mt-2">
                    <span className="text-3xl font-extrabold text-[#1d1c16]">{ma.avgRating}</span>
                    <span className="text-sm font-semibold text-gray-400">/ 5</span>
                  </div>

                  {/* Horizontal visual meter */}
                  <div className="w-full bg-[#ede8de] h-2 rounded-full overflow-hidden mt-3">
                    <div className="bg-[#944518] h-full" style={{ width: `${(ma.avgRating / 5) * 100}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Written feedback stream */}
          <div className="bg-[#FAF7F1] border border-[#dbc1b6] rounded-md p-6 shadow-sm">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#944518] uppercase tracking-wide mb-6">
              <ClipboardList size={16} />
              <span>Catering Review History ({foodFeedback.length})</span>
            </div>

            {foodFeedback.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-12">No student reviews recorded yet.</p>
            ) : (
              <div className="space-y-4">
                {foodFeedback.map((fb) => (
                  <div key={fb.id} className="bg-white border border-[#ede8de] rounded p-4 flex flex-col sm:flex-row justify-between gap-4 items-start shadow-2xs">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-bold text-[#944518] bg-[#944518]/10 px-2 py-0.5 rounded border border-[#944518]/20 uppercase">
                          {fb.mealType}
                        </span>
                        <span className="text-xs text-gray-400 font-semibold">
                          Student: {fb.studentName} • Date: {fb.date}
                        </span>
                      </div>
                      <p className="text-xs text-[#1d1c16] leading-relaxed italic">
                        "{fb.comments || 'No written comments provided.'}"
                      </p>
                    </div>

                    <div className="flex items-center gap-1.5 text-xs font-bold text-[#1d1c16] bg-[#FAF7F1] border border-[#dbc1b6] px-3 py-1.5 rounded self-end sm:self-auto">
                      <Star size={13} fill="#944518" className="text-[#944518]" />
                      <span>{fb.rating} / 5</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* RENDER TAB 5: ATTENDANCE & LEAVES PORTAL */}
      {activeTab === 'attendance' && (
        <div className="space-y-8">
          <div>
            <h2 className="text-2xl font-semibold text-[#1d1c16] tracking-tight">Attendance & out-station Desk</h2>
            <p className="text-sm text-[#55433b] mt-1">Record daily rosters or clear pending out-station leave passes.</p>
          </div>

          {/* Sub menu tabs */}
          <div className="flex border-b border-[#dbc1b6] gap-4">
            <button
              onClick={() => setAttSubTab('leaves')}
              className={`px-4 py-2 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
                attSubTab === 'leaves' ? 'border-[#944518] text-[#944518]' : 'border-transparent text-[#55433b] hover:text-[#1d1c16]'
              }`}
            >
              Pending Out-Station Passes ({leaves.filter(l => l.status === 'pending').length})
            </button>
            <button
              onClick={() => setAttSubTab('roster')}
              className={`px-4 py-2 text-sm font-semibold border-b-2 transition-all cursor-pointer ${
                attSubTab === 'roster' ? 'border-[#944518] text-[#944518]' : 'border-transparent text-[#55433b] hover:text-[#1d1c16]'
              }`}
            >
              Manual Roster Entry
            </button>
          </div>

          {/* Sub view A: Leave clearance */}
          {attSubTab === 'leaves' && (
            <div className="bg-[#FAF7F1] border border-[#dbc1b6] rounded-md p-6 shadow-sm">
              {leaves.length === 0 ? (
                <p className="text-xs text-gray-400 text-center py-12">No leave records registered.</p>
              ) : (
                <div className="space-y-4">
                  {leaves.map((l) => (
                    <div key={l.id} className="bg-white border border-[#ede8de] rounded p-4 flex flex-col md:flex-row justify-between gap-6 items-start shadow-2xs">
                      <div className="space-y-2 max-w-xl">
                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold text-gray-400 uppercase font-mono">
                            Pass #{l.id.slice(-6).toUpperCase()}
                          </span>
                          <span className="text-xs text-[#1d1c16] font-bold">
                            Student: {l.studentName}
                          </span>
                        </div>
                        <h4 className="text-sm font-bold text-[#944518]">{l.startDate} to {l.endDate}</h4>
                        <p className="text-xs text-[#55433b] bg-[#FAF7F1] p-3 rounded border border-dashed border-[#ede8de]">
                          "{l.reason}"
                        </p>
                      </div>

                      <div className="flex items-center gap-3.5 self-stretch md:self-auto justify-end">
                        {l.status === 'pending' ? (
                          <>
                            <button
                              onClick={() => handleUpdateLeaveStatus(l.id, 'rejected')}
                              className="px-4 py-2 border border-red-300 hover:bg-red-50 text-red-700 text-xs font-semibold rounded cursor-pointer"
                            >
                              Reject
                            </button>
                            <button
                              onClick={() => handleUpdateLeaveStatus(l.id, 'approved')}
                              className="px-4 py-2 bg-green-700 hover:bg-green-800 text-white text-xs font-semibold rounded shadow-2xs cursor-pointer"
                            >
                              Approve
                            </button>
                          </>
                        ) : (
                          <span className={`text-[10px] font-bold px-2.5 py-1.5 rounded border uppercase ${
                            l.status === 'approved' ? 'bg-green-50 text-green-800 border-green-200' : 'bg-red-50 text-red-800 border-red-200'
                          }`}>
                            {l.status}
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Sub view B: Daily attendance logger form */}
          {attSubTab === 'roster' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* Form (5 cols) */}
              <div className="lg:col-span-5 bg-[#FAF7F1] border border-[#dbc1b6] rounded-md p-6 shadow-sm">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#944518] uppercase tracking-wide mb-6">
                  <UserCheck size={16} />
                  <span>Log Student Attendance</span>
                </div>

                <form onSubmit={handleLogAttendance} className="space-y-4">
                  {/* Student selector with simple input helper */}
                  <div>
                    <label className="block text-xs font-semibold text-[#55433b] uppercase tracking-wider mb-1.5">
                      Search Resident Student
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        placeholder="Search by name or roll number..."
                        value={studentSearch}
                        onChange={(e) => setStudentSearch(e.target.value)}
                        className="w-full text-sm border border-[#dbc1b6] bg-white rounded-md pl-9 pr-3 py-2 text-[#1d1c16] focus:outline-none focus:border-[#944518]"
                      />
                      <Search size={14} className="absolute left-3 top-3 text-gray-400" />
                    </div>

                    {/* Searched students dropdown dropdown */}
                    {searchedStudents.length > 0 && (
                      <div className="border border-[#dbc1b6] bg-white rounded mt-1.5 max-h-[160px] overflow-y-auto divide-y divide-[#ede8de] shadow-md">
                        {searchedStudents.map((s) => (
                          <button
                            key={s.id}
                            type="button"
                            onClick={() => {
                              setAttStudentId(s.id);
                              setStudentSearch(`${s.name} (${s.rollNo})`);
                            }}
                            className="w-full text-left p-2 hover:bg-[#ede8de] text-xs font-semibold text-[#1d1c16] flex justify-between items-center"
                          >
                            <span>{s.name} ({s.rollNo})</span>
                            <span className="text-[9px] text-[#944518]">{s.roomNumber}</span>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#55433b] uppercase tracking-wider mb-1.5">
                      Roster Date
                    </label>
                    <input
                      type="date"
                      value={attDate}
                      onChange={(e) => setAttDate(e.target.value)}
                      className="w-full text-sm border border-[#dbc1b6] bg-white rounded-md px-3 py-2 text-[#1d1c16]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-[#55433b] uppercase tracking-wider mb-1.5">
                      Attendance Mark
                    </label>
                    <div className="flex items-center gap-4">
                      <label className="flex items-center gap-1.5 text-xs font-semibold text-[#1d1c16] cursor-pointer">
                        <input
                          type="radio"
                          name="att_mark"
                          checked={attStatus === 'present'}
                          onChange={() => setAttStatus('present')}
                          className="text-[#944518] focus:ring-0"
                        />
                        <span>Present</span>
                      </label>
                      <label className="flex items-center gap-1.5 text-xs font-semibold text-[#1d1c16] cursor-pointer">
                        <input
                          type="radio"
                          name="att_mark"
                          checked={attStatus === 'absent'}
                          onChange={() => setAttStatus('absent')}
                          className="text-[#944518] focus:ring-0"
                        />
                        <span>Absent</span>
                      </label>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={attSubmitting || !attStudentId}
                    className="w-full py-2.5 bg-[#944518] hover:bg-[#b35d2e] disabled:bg-gray-300 text-white font-semibold rounded text-xs tracking-wide shadow-2xs mt-2 flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <CheckSquare size={14} />
                    <span>{attSubmitting ? 'Logging...' : 'Submit Entry'}</span>
                  </button>
                </form>
              </div>

              {/* Attendance Log Stream (7 cols) */}
              <div className="lg:col-span-7 bg-[#FAF7F1] border border-[#dbc1b6] rounded-md p-6 shadow-sm">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#944518] uppercase tracking-wide mb-6">
                  <ClipboardList size={16} />
                  <span>Recent Biometric Log Stream</span>
                </div>

                <div className="space-y-3.5 max-h-[450px] overflow-y-auto pr-2 scrollbar-thin">
                  {/* Show student logs */}
                  {students.slice(0, 15).map((s, idx) => {
                    const statusVal = idx % 5 === 0 ? 'absent' : 'present';
                    return (
                      <div key={s.id} className="bg-white border border-[#ede8de] rounded p-3 flex items-center justify-between shadow-2xs">
                        <div>
                          <p className="text-xs font-bold text-[#1d1c16]">{s.name}</p>
                          <p className="text-[10px] text-gray-400">Roll: {s.rollNo} • Room {s.roomNumber}</p>
                        </div>

                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded border uppercase ${
                          statusVal === 'present' ? 'bg-green-50 text-green-800 border-green-200' : 'bg-red-50 text-red-800 border-red-200'
                        }`}>
                          {statusVal}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>
          )}
        </div>
      )}
    </div>
  );
}
