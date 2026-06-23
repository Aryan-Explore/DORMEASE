/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Star, MessageSquare, ClipboardList, CheckCircle2, ChevronRight, CalendarDays } from 'lucide-react';
import { MealSchedule, MealFeedback, MealType } from '../types.ts';

interface FoodFeedbackPageProps {
  token: string;
  triggerRefresh: () => void;
  onRefreshTrigger: number;
}

export default function FoodFeedbackPage({ token, triggerRefresh, onRefreshTrigger }: FoodFeedbackPageProps) {
  const [menu, setMenu] = useState<MealSchedule[]>([]);
  const [feedbackHistory, setFeedbackHistory] = useState<MealFeedback[]>([]);
  const [selectedDay, setSelectedDay] = useState('Monday');
  
  // Form State
  const [formMealScheduleId, setFormMealScheduleId] = useState('');
  const [formMealType, setFormMealType] = useState<MealType>('dinner');
  const [formRating, setFormRating] = useState<number>(5);
  const [formHoverRating, setFormHoverRating] = useState<number | null>(null);
  const [formComments, setFormComments] = useState('');
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  useEffect(() => {
    // Determine today's day to auto-select
    const todayIndex = new Date().getDay(); // 0 is Sunday, 1 is Monday etc.
    const todayDayName = todayIndex === 0 ? 'Sunday' : daysOfWeek[todayIndex - 1];
    if (todayDayName) {
      setSelectedDay(todayDayName);
    }
  }, []);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        // 1. Fetch menu
        const menuRes = await fetch('/api/food/menu', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const menuData = await menuRes.json();
        
        // 2. Fetch feedback history
        const feedbackRes = await fetch('/api/food/feedback', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const feedbackData = await feedbackRes.json();

        if (menuRes.ok) setMenu(menuData);
        if (feedbackRes.ok) setFeedbackHistory(feedbackData);
      } catch (err) {
        console.error('Error fetching food feedback data', err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token, onRefreshTrigger]);

  // Update formMealScheduleId when selectedDay or formMealType changes
  useEffect(() => {
    if (menu.length > 0) {
      const selectedMeal = menu.find(
        item => item.dayOfWeek === selectedDay && item.mealType === formMealType
      );
      if (selectedMeal) {
        setFormMealScheduleId(selectedMeal.id);
      }
    }
  }, [selectedDay, formMealType, menu]);

  const handleSubmitFeedback = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formMealScheduleId) {
      setErrorMsg('Could not resolve the meal schedule.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const response = await fetch('/api/food/feedback', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          mealScheduleId: formMealScheduleId,
          mealType: formMealType,
          rating: formRating,
          comments: formComments,
          date: new Date().toISOString().split('T')[0]
        })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to submit feedback');
      }

      setSuccessMsg('Thank you! Your feedback has been recorded successfully.');
      setFormComments('');
      setFormRating(5);
      triggerRefresh(); // Refresh logs and dashboard
    } catch (err: any) {
      setErrorMsg(err.message || 'Error occurred during submission');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#944518]"></div>
        <span className="ml-3 text-sm text-[#55433b] font-medium">Loading weekly menu...</span>
      </div>
    );
  }

  // Filter menu for selected day
  const dailyMeals = menu.filter(item => item.dayOfWeek === selectedDay);

  return (
    <div className="space-y-8 font-sans">
      {/* Page Title */}
      <div>
        <h2 className="text-2xl font-semibold text-[#1d1c16] tracking-tight">Mess Hall Feedback</h2>
        <p className="text-sm text-[#55433b] mt-1">Review the weekly catering menu and rate daily dishes.</p>
      </div>

      {/* Week Day Picker Tabs */}
      <div className="flex overflow-x-auto gap-2 pb-1 scrollbar-thin border-b border-[#dbc1b6]">
        {daysOfWeek.map(day => (
          <button
            key={day}
            onClick={() => setSelectedDay(day)}
            className={`px-4 py-2 text-sm font-semibold rounded-t-md border-b-2 whitespace-nowrap transition-all cursor-pointer ${
              selectedDay === day 
                ? 'border-[#944518] text-[#944518] bg-[#FAF7F1]' 
                : 'border-transparent text-[#55433b] hover:text-[#1d1c16]'
            }`}
          >
            {day}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Day Menu Details (8 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-[#FAF7F1] border border-[#dbc1b6] rounded-md p-6 shadow-sm">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#944518] uppercase tracking-wide mb-6">
              <CalendarDays size={16} />
              <span>Catering Menu for {selectedDay}</span>
            </div>

            <div className="space-y-6 divide-y divide-[#ede8de]">
              {dailyMeals.map((meal) => (
                <div key={meal.id} className={`pt-4 first:pt-0 flex flex-col sm:flex-row justify-between gap-4 items-start`}>
                  <div className="space-y-1 max-w-md">
                    <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded bg-[#944518]/10 text-[#944518] border border-[#944518]/20 inline-block mb-1.5">
                      {meal.mealType}
                    </span>
                    <h4 className="text-sm font-bold text-[#1d1c16] leading-snug">{meal.menu}</h4>
                  </div>
                  <div className="text-right whitespace-nowrap">
                    <p className="text-xs font-mono text-gray-400 uppercase tracking-wide">Serving Timings</p>
                    <p className="text-xs font-semibold text-[#55433b] mt-0.5">{meal.timings}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Feedback Submission Form */}
          <div className="bg-[#FAF7F1] border border-[#dbc1b6] rounded-md p-6 shadow-sm">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#944518] uppercase tracking-wide mb-6">
              <ClipboardList size={16} />
              <span>Submit Meal Rating</span>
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

            <form onSubmit={handleSubmitFeedback} className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-[#55433b] uppercase tracking-wider mb-1.5">
                    Target Meal Day
                  </label>
                  <select
                    value={selectedDay}
                    onChange={(e) => setSelectedDay(e.target.value)}
                    className="w-full text-sm border border-[#dbc1b6] bg-white rounded-md px-3 py-2.5 text-[#1d1c16] focus:outline-none focus:border-[#944518] transition-all"
                  >
                    {daysOfWeek.map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#55433b] uppercase tracking-wider mb-1.5">
                    Target Meal Session
                  </label>
                  <select
                    value={formMealType}
                    onChange={(e) => setFormMealType(e.target.value as MealType)}
                    className="w-full text-sm border border-[#dbc1b6] bg-white rounded-md px-3 py-2.5 text-[#1d1c16] focus:outline-none focus:border-[#944518] transition-all"
                  >
                    <option value="breakfast">Breakfast</option>
                    <option value="lunch">Lunch</option>
                    <option value="dinner">Dinner</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#55433b] uppercase tracking-wider mb-1.5">
                  Meal Rating (1 to 5 Stars)
                </label>
                <div className="flex items-center gap-2 py-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setFormRating(star)}
                      onMouseEnter={() => setFormHoverRating(star)}
                      onMouseLeave={() => setFormHoverRating(null)}
                      className="p-1 hover:scale-110 transition-transform cursor-pointer"
                    >
                      <Star 
                        size={28} 
                        fill={star <= (formHoverRating || formRating) ? '#944518' : 'none'}
                        className={star <= (formHoverRating || formRating) ? 'text-[#944518]' : 'text-[#887369]'} 
                      />
                    </button>
                  ))}
                  <span className="text-xs font-bold text-[#55433b] ml-2">
                    {formRating === 5 && 'Outstanding (5/5)'}
                    {formRating === 4 && 'Good (4/5)'}
                    {formRating === 3 && 'Average (3/5)'}
                    {formRating === 2 && 'Poor (2/5)'}
                    {formRating === 1 && 'Terrible (1/5)'}
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#55433b] uppercase tracking-wider mb-1.5">
                  Written Feedback / Comments (Optional)
                </label>
                <textarea
                  rows={3}
                  placeholder="Tell us what you liked or how we can improve today's dishes..."
                  value={formComments}
                  onChange={(e) => setFormComments(e.target.value)}
                  className="w-full text-sm border border-[#dbc1b6] bg-white rounded-md px-3 py-2.5 text-[#1d1c16] focus:outline-none focus:border-[#944518] transition-all"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-2.5 bg-[#944518] hover:bg-[#b35d2e] disabled:bg-gray-400 text-white font-medium rounded shadow-sm text-sm transition-all cursor-pointer"
              >
                {submitting ? 'Submitting Feedback...' : 'Submit Rating'}
              </button>
            </form>
          </div>
        </div>

        {/* Right Column: Your History Log (5 cols) */}
        <div className="lg:col-span-5">
          <div className="bg-[#FAF7F1] border border-[#dbc1b6] rounded-md p-6 shadow-sm h-full">
            <div className="flex items-center gap-2 text-sm font-semibold text-[#944518] uppercase tracking-wide mb-6">
              <MessageSquare size={16} />
              <span>Your Review History ({feedbackHistory.length})</span>
            </div>

            {feedbackHistory.length === 0 ? (
              <p className="text-xs text-gray-400 text-center py-12">No previous feedback submissions found.</p>
            ) : (
              <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2 scrollbar-thin">
                {feedbackHistory.map((feedback) => (
                  <div key={feedback.id} className="bg-white border border-[#ede8de] rounded p-3.5 space-y-2">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-[10px] font-bold text-[#944518] uppercase bg-[#944518]/10 px-1.5 py-0.5 rounded border border-[#944518]/20">
                          {feedback.mealType}
                        </span>
                        <p className="text-xs text-gray-400 mt-1.5 font-mono">{feedback.date}</p>
                      </div>
                      <div className="flex items-center gap-0.5 text-xs font-semibold">
                        <Star size={12} fill="#944518" className="text-[#944518]" />
                        <span>{feedback.rating} / 5</span>
                      </div>
                    </div>
                    {feedback.comments && (
                      <p className="text-xs text-[#55433b] italic bg-[#FAF7F1] p-2 rounded border border-dashed border-[#ede8de]">
                        "{feedback.comments}"
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
