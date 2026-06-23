/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { 
  CheckCircle, 
  Clock, 
  Shirt, 
  Utensils, 
  Wrench, 
  Megaphone, 
  Star, 
  ChevronRight, 
  ThumbsUp, 
  AlertTriangle 
} from 'lucide-react';
import { MealType, LaundryStatus, AnnouncementPriority } from '../types.ts';

interface StudentDashboardProps {
  token: string;
  setActiveTab: (tab: string) => void;
  onRefreshTrigger: number;
  triggerRefresh: () => void;
}

export default function StudentDashboard({ token, setActiveTab, onRefreshTrigger, triggerRefresh }: StudentDashboardProps) {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [ratingLoading, setRatingLoading] = useState(false);
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const response = await fetch('/api/student/dashboard-summary', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const summary = await response.json();
        if (response.ok) {
          setData(summary);
        }
      } catch (err) {
        console.error('Failed to fetch dashboard summary', err);
      } finally {
        setLoading(false);
      }
    };

    fetchSummary();
  }, [token, onRefreshTrigger]);

  const handleQuickMealRating = async (ratingVal: number) => {
    if (!data || !data.todayMeal) return;
    setRatingLoading(true);

    try {
      const response = await fetch('/api/food/feedback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          mealScheduleId: data.todayMeal.id,
          mealType: data.todayMeal.mealType,
          rating: ratingVal,
          comments: 'Rated quickly via student dashboard.'
        })
      });

      if (response.ok) {
        // Refetch summary
        triggerRefresh();
      }
    } catch (err) {
      console.error('Failed to submit meal rating', err);
    } finally {
      setRatingLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[60vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#944518]"></div>
        <span className="ml-3 text-sm text-[#55433b] font-medium">Loading your hostel dashboard...</span>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="p-6 text-center text-red-500">
        Error loading dashboard data. Please try again.
      </div>
    );
  }

  const { attendancePercentage, activeLaundry, todayMeal, activeComplaint, latestAnnouncement } = data;

  // Compute circular progress values
  const strokeRadius = 40;
  const strokeCircumference = 2 * Math.PI * strokeRadius;
  const strokeDashoffset = strokeCircumference - (attendancePercentage / 100) * strokeCircumference;

  // Laundry helper
  const getLaundryStatusLabel = (status: LaundryStatus) => {
    switch (status) {
      case 'pending_pickup': return { text: 'Pending Pickup', color: 'bg-yellow-50 text-yellow-800 border-yellow-200' };
      case 'washing': return { text: 'Washing in Progress', color: 'bg-blue-50 text-blue-800 border-blue-200' };
      case 'ready_for_pickup': return { text: 'Ready for Pickup', color: 'bg-green-50 text-green-800 border-green-200' };
      case 'delivered': return { text: 'Delivered', color: 'bg-gray-50 text-gray-500 border-gray-200' };
    }
  };

  const getPriorityStyle = (prio: AnnouncementPriority) => {
    switch (prio) {
      case 'emergency': return 'bg-red-50 text-red-800 border border-red-200';
      case 'important': return 'bg-orange-50 text-orange-800 border border-orange-200';
      case 'normal': return 'bg-gray-100 text-gray-800 border border-gray-200';
    }
  };

  return (
    <div className="space-y-8 font-sans">
      {/* Banner */}
      <div>
        <h2 className="text-2xl font-semibold text-[#1d1c16] tracking-tight">Hostel Life Summary</h2>
        <p className="text-sm text-[#55433b] mt-1">Here is a quick overview of your hostel records today.</p>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Card 1: Attendance Circular Progress */}
        <div className="bg-[#FAF7F1] border border-[#dbc1b6] rounded-md p-6 flex flex-col justify-between h-64 shadow-sm relative overflow-hidden">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#55433b] uppercase tracking-wider">Attendance</h3>
            <span className="text-[10px] bg-green-50 border border-green-200 text-green-800 px-2 py-0.5 rounded-full font-medium">Safe Limit</span>
          </div>
          
          <div className="flex items-center gap-6 my-auto">
            <div className="relative flex items-center justify-center">
              <svg className="w-24 h-24 transform -rotate-90">
                {/* Background circle */}
                <circle
                  cx="48"
                  cy="48"
                  r={strokeRadius}
                  className="stroke-[#ede8de]"
                  strokeWidth="8"
                  fill="transparent"
                />
                {/* Animated progress circle */}
                <circle
                  cx="48"
                  cy="48"
                  r={strokeRadius}
                  className="stroke-[#944518]"
                  strokeWidth="8"
                  fill="transparent"
                  strokeDasharray={strokeCircumference}
                  strokeDashoffset={strokeDashoffset}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute text-center">
                <span className="text-lg font-bold text-[#1d1c16]">{attendancePercentage}%</span>
              </div>
            </div>
            
            <div className="space-y-1">
              <p className="text-xs text-[#55433b]">Classes Tracked: <strong className="font-semibold text-[#1d1c16]">30</strong></p>
              <p className="text-xs text-[#55433b]">Present Days: <strong className="font-semibold text-green-700">26</strong></p>
              <p className="text-xs text-gray-400">Req. Minimum: 75%</p>
            </div>
          </div>

          <button 
            onClick={() => setActiveTab('attendance')}
            className="w-full text-xs text-[#944518] font-semibold flex items-center justify-end gap-1 hover:underline cursor-pointer pt-3 border-t border-[#ede8de]"
          >
            <span>Request Leave / View History</span>
            <ChevronRight size={14} />
          </button>
        </div>

        {/* Card 2: Laundry Status Progress Tracker */}
        <div className="bg-[#FAF7F1] border border-[#dbc1b6] rounded-md p-6 flex flex-col justify-between h-64 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#55433b] uppercase tracking-wider">Laundry Status</h3>
            <Shirt size={16} className="text-[#887369]" />
          </div>

          {activeLaundry ? (
            <div className="my-auto space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-[#1d1c16]">{getLaundryStatusLabel(activeLaundry.status).text}</p>
                  <p className="text-xs text-[#55433b]">{activeLaundry.itemsCount} items submitted</p>
                </div>
                <span className={`text-[10px] font-medium px-2 py-0.5 rounded border ${getLaundryStatusLabel(activeLaundry.status).color}`}>
                  {activeLaundry.status === 'washing' ? 'In Progress' : 'Active'}
                </span>
              </div>

              {/* Real Progress Bar */}
              <div className="space-y-1.5">
                <div className="w-full bg-[#ede8de] h-2 rounded-full overflow-hidden">
                  <div 
                    className="bg-[#944518] h-full transition-all duration-500" 
                    style={{ 
                      width: activeLaundry.status === 'pending_pickup' ? '25%' 
                           : activeLaundry.status === 'washing' ? '60%' 
                           : activeLaundry.status === 'ready_for_pickup' ? '85%' 
                           : '100%' 
                    }}
                  ></div>
                </div>
                <div className="flex justify-between text-[10px] text-gray-400">
                  <span>Picked Up</span>
                  <span>Washing</span>
                  <span>Ready</span>
                </div>
              </div>

              <p className="text-xs text-[#55433b] bg-[#ede8de]/50 px-2.5 py-1.5 rounded flex items-center gap-1.5">
                <Clock size={12} className="text-[#944518]" />
                <span>
                  {activeLaundry.status === 'pending_pickup' && 'Pickup scheduled for tomorrow'}
                  {activeLaundry.status === 'washing' && `Active at ${activeLaundry.machine || 'Machine 3'}, Floor ${activeLaundry.floor || '2'}`}
                  {activeLaundry.status === 'ready_for_pickup' && 'Collect from room/desk.'}
                  {activeLaundry.status === 'delivered' && 'Delivered successfully.'}
                </span>
              </p>
            </div>
          ) : (
            <div className="my-auto text-center space-y-3">
              <p className="text-xs text-gray-400">No active laundry records in progress.</p>
              <button 
                onClick={() => setActiveTab('laundry')}
                className="px-4 py-2 border border-[#dbc1b6] text-xs font-semibold rounded text-[#944518] hover:bg-[#ede8de] cursor-pointer"
              >
                Book Laundry Bag
              </button>
            </div>
          )}

          <button 
            onClick={() => setActiveTab('laundry')}
            className="w-full text-xs text-[#944518] font-semibold flex items-center justify-end gap-1 hover:underline cursor-pointer pt-3 border-t border-[#ede8de]"
          >
            <span>Bookings History</span>
            <ChevronRight size={14} />
          </button>
        </div>

        {/* Card 3: Today's Meal with 1-Click Interactive Rating */}
        <div className="bg-[#FAF7F1] border border-[#dbc1b6] rounded-md p-6 flex flex-col justify-between h-64 shadow-sm">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#55433b] uppercase tracking-wider">Today's Dinner</h3>
            <Utensils size={16} className="text-[#887369]" />
          </div>

          <div className="my-auto space-y-3">
            <div>
              <p className="text-xs text-gray-400 uppercase font-mono">{todayMeal.timings}</p>
              <p className="text-sm font-medium text-[#1d1c16] line-clamp-2 mt-1">{todayMeal.menu}</p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-400">Community Average:</span>
              <div className="flex items-center gap-1 text-xs font-semibold text-[#1d1c16]">
                <Star size={13} fill="#944518" className="text-[#944518]" />
                <span>{todayMeal.avgRating}/5</span>
              </div>
            </div>

            {/* Quick Rating Area */}
            <div className="pt-2 border-t border-[#ede8de] border-dashed">
              {todayMeal.existingRating ? (
                <div className="flex items-center gap-1.5 text-xs text-[#55433b] bg-green-50 border border-green-100 p-1.5 rounded">
                  <ThumbsUp size={12} className="text-green-700" />
                  <span>You rated this meal: <strong>{todayMeal.existingRating} / 5</strong></span>
                </div>
              ) : (
                <div className="space-y-1">
                  <p className="text-[11px] text-[#55433b] font-medium">Rate tonight's meal directly:</p>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        disabled={ratingLoading}
                        onClick={() => handleQuickMealRating(star)}
                        onMouseEnter={() => setHoverRating(star)}
                        onMouseLeave={() => setHoverRating(null)}
                        className="p-1 hover:scale-110 transition-transform cursor-pointer"
                        title={`Rate ${star} Stars`}
                      >
                        <Star 
                          size={18} 
                          fill={star <= (hoverRating || 0) ? '#944518' : 'none'}
                          className={star <= (hoverRating || 0) ? 'text-[#944518]' : 'text-[#887369]'} 
                        />
                      </button>
                    ))}
                    {ratingLoading && <span className="text-[10px] text-gray-400 animate-pulse">Saving...</span>}
                  </div>
                </div>
              )}
            </div>
          </div>

          <button 
            onClick={() => setActiveTab('food')}
            className="w-full text-xs text-[#944518] font-semibold flex items-center justify-end gap-1 hover:underline cursor-pointer pt-3 border-t border-[#ede8de]"
          >
            <span>View Full Weekly Menu</span>
            <ChevronRight size={14} />
          </button>
        </div>

        {/* Card 4: Active Complaints */}
        <div className="bg-[#FAF7F1] border border-[#dbc1b6] rounded-md p-6 flex flex-col justify-between h-64 shadow-sm md:col-span-1 lg:col-span-1">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#55433b] uppercase tracking-wider">Active Complaints</h3>
            <Wrench size={16} className="text-[#887369]" />
          </div>

          {activeComplaint ? (
            <div className="my-auto space-y-3">
              <div>
                <span className={`text-[9px] font-bold px-2 py-0.5 rounded uppercase border ${
                  activeComplaint.status === 'submitted' ? 'bg-orange-50 text-orange-800 border-orange-200' : 'bg-blue-50 text-blue-800 border-blue-200'
                }`}>
                  {activeComplaint.status === 'submitted' ? 'Submitted' : 'In Progress'}
                </span>
                <p className="text-sm font-semibold text-[#1d1c16] line-clamp-1 mt-1">{activeComplaint.title}</p>
                <p className="text-xs text-[#55433b] line-clamp-2 mt-0.5">{activeComplaint.description}</p>
              </div>

              <p className="text-[10px] text-gray-400 font-mono">
                Reported: {new Date(activeComplaint.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          ) : (
            <div className="my-auto text-center space-y-3">
              <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center text-green-700 mx-auto">
                <CheckCircle size={18} />
              </div>
              <p className="text-xs text-gray-400">All systems green. No active complaints!</p>
            </div>
          )}

          <button 
            onClick={() => setActiveTab('maintenance')}
            className="w-full text-xs text-[#944518] font-semibold flex items-center justify-end gap-1 hover:underline cursor-pointer pt-3 border-t border-[#ede8de]"
          >
            <span>Lodge a Complaint / View Logs</span>
            <ChevronRight size={14} />
          </button>
        </div>

        {/* Card 5: Notice Board (Latest Announcement) */}
        <div className="bg-[#FAF7F1] border border-[#dbc1b6] rounded-md p-6 flex flex-col justify-between h-64 shadow-sm md:col-span-2 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#55433b] uppercase tracking-wider">Notice Board</h3>
            <Megaphone size={16} className="text-[#887369]" />
          </div>

          {latestAnnouncement ? (
            <div className="my-auto space-y-3">
              <div className="flex items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase ${getPriorityStyle(latestAnnouncement.priority)}`}>
                      {latestAnnouncement.priority}
                    </span>
                    <span className="text-[10px] text-gray-400 font-medium">by {latestAnnouncement.authorName}</span>
                  </div>
                  <h4 className="text-sm font-semibold text-[#1d1c16] line-clamp-1">{latestAnnouncement.title}</h4>
                </div>
                <span className="text-[10px] text-gray-400 font-mono whitespace-nowrap">{latestAnnouncement.date}</span>
              </div>
              
              <p className="text-xs text-[#55433b] line-clamp-3 leading-relaxed">
                {latestAnnouncement.content}
              </p>
            </div>
          ) : (
            <p className="my-auto text-xs text-gray-400 text-center">No announcements posted recently.</p>
          )}

          <button 
            onClick={() => setActiveTab('announcements')}
            className="w-full text-xs text-[#944518] font-semibold flex items-center justify-end gap-1 hover:underline cursor-pointer pt-3 border-t border-[#ede8de]"
          >
            <span>Open Notice Board</span>
            <ChevronRight size={14} />
          </button>
        </div>

      </div>
    </div>
  );
}
