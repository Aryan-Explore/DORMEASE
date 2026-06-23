/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Shirt, 
  PlusCircle, 
  History, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  Calendar, 
  ChevronRight,
  Sparkles
} from 'lucide-react';
import { LaundryRecord, LaundryStatus } from '../types.ts';

interface LaundryPageProps {
  token: string;
  triggerRefresh: () => void;
  onRefreshTrigger: number;
}

export default function LaundryPage({ token, triggerRefresh, onRefreshTrigger }: LaundryPageProps) {
  const [laundryList, setLaundryList] = useState<LaundryRecord[]>([]);
  const [itemsCount, setItemsCount] = useState(5);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const fetchLaundry = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/laundry', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        if (response.ok) {
          setLaundryList(data);
        }
      } catch (err) {
        console.error('Failed to fetch laundry records', err);
      } finally {
        setLoading(false);
      }
    };

    fetchLaundry();
  }, [token, onRefreshTrigger]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (itemsCount <= 0) {
      setErrorMsg('Items count must be at least 1.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const response = await fetch('/api/laundry', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ itemsCount })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to request laundry');
      }

      setSuccessMsg('Laundry bag booked successfully! Please drop it off tomorrow morning.');
      setItemsCount(5);
      triggerRefresh();
    } catch (err: any) {
      setErrorMsg(err.message || 'Server error');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status: LaundryStatus) => {
    switch (status) {
      case 'pending_pickup':
        return (
          <span className="text-[10px] font-bold px-2.5 py-1 rounded bg-yellow-50 text-yellow-800 border border-yellow-200 uppercase tracking-wide">
            Pending Drop-off
          </span>
        );
      case 'washing':
        return (
          <span className="text-[10px] font-bold px-2.5 py-1 rounded bg-blue-50 text-blue-800 border border-blue-200 uppercase tracking-wide">
            Washing
          </span>
        );
      case 'ready_for_pickup':
        return (
          <span className="text-[10px] font-bold px-2.5 py-1 rounded bg-green-50 text-green-800 border border-green-200 uppercase tracking-wide flex items-center gap-1">
            <Sparkles size={11} className="text-green-600 animate-spin" />
            <span>Ready for Pickup</span>
          </span>
        );
      case 'delivered':
        return (
          <span className="text-[10px] font-bold px-2.5 py-1 rounded bg-gray-100 text-gray-500 border border-gray-200 uppercase tracking-wide">
            Delivered
          </span>
        );
    }
  };

  // Date generators
  const tomorrowStr = new Date(Date.now() + 24 * 60 * 60 * 1000).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });
  const deliveryStr = new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' });

  return (
    <div className="space-y-8 font-sans">
      {/* Page Title */}
      <div>
        <h2 className="text-2xl font-semibold text-[#1d1c16] tracking-tight">Laundry Management</h2>
        <p className="text-sm text-[#55433b] mt-1">Book a laundry batch, track cycles, or view historical records.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Book Form (5 cols) */}
        <div className="lg:col-span-5 bg-[#FAF7F1] border border-[#dbc1b6] rounded-md p-6 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#944518] uppercase tracking-wide mb-6">
            <PlusCircle size={16} />
            <span>Book Laundry Bag</span>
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

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-semibold text-[#55433b] uppercase tracking-wider mb-1.5">
                Number of Clothes
              </label>
              <input
                type="number"
                min="1"
                max="25"
                value={itemsCount}
                onChange={(e) => setItemsCount(Number(e.target.value))}
                className="w-full text-sm border border-[#dbc1b6] bg-white rounded-md px-3 py-2.5 text-[#1d1c16] focus:outline-none focus:border-[#944518] transition-all"
              />
              <p className="text-[10px] text-gray-400 mt-1">Maximum 25 pieces per booking allowed.</p>
            </div>

            {/* Simulated Booking Schedule info */}
            <div className="space-y-2.5 bg-[#ede8de]/50 p-4 rounded border border-dashed border-[#dbc1b6]">
              <div className="flex items-center gap-2 text-xs text-[#55433b]">
                <Calendar size={14} className="text-[#944518]" />
                <span>Scheduled Drop-off / Pickup:</span>
              </div>
              <div className="pl-6 space-y-1 text-xs font-semibold text-[#1d1c16]">
                <p>Drop-off: <span className="text-[#944518]">{tomorrowStr}</span></p>
                <p>Delivery: <span className="text-[#944518]">{deliveryStr}</span></p>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-[#944518] hover:bg-[#b35d2e] disabled:bg-gray-400 text-white font-medium rounded shadow-sm text-sm transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <Shirt size={16} />
              {submitting ? 'Booking Batch...' : 'Request Wash Cycle'}
            </button>
          </form>
        </div>

        {/* History / Status Tracker Logs (7 cols) */}
        <div className="lg:col-span-7 bg-[#FAF7F1] border border-[#dbc1b6] rounded-md p-6 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#944518] uppercase tracking-wide mb-6">
            <History size={16} />
            <span>Active Cycles & History ({laundryList.length})</span>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-[#944518]"></div>
              <span className="ml-2 text-xs text-[#55433b]">Loading history...</span>
            </div>
          ) : laundryList.length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-16">No laundry bookings registered yet.</p>
          ) : (
            <div className="space-y-4 max-h-[550px] overflow-y-auto pr-2 scrollbar-thin">
              {laundryList.map((log) => (
                <div key={log.id} className="bg-white border border-[#ede8de] rounded p-4 space-y-3.5 hover:border-[#dbc1b6] transition-all">
                  <div className="flex items-center justify-between gap-4 flex-wrap">
                    <div>
                      <p className="text-xs font-bold text-[#1d1c16]">Batch {log.id.slice(-6).toUpperCase()}</p>
                      <p className="text-[11px] text-[#55433b] mt-0.5">{log.itemsCount} clothes • Floor {log.floor || '2'}</p>
                    </div>
                    {getStatusBadge(log.status)}
                  </div>

                  {/* Visual Stepper */}
                  <div className="grid grid-cols-4 items-center relative pt-2">
                    {/* Stepper bar */}
                    <div className="absolute top-[21px] left-[12%] right-[12%] bg-[#ede8de] h-1 -z-10">
                      <div 
                        className="bg-[#944518] h-full transition-all duration-300"
                        style={{
                          width: log.status === 'pending_pickup' ? '0%'
                               : log.status === 'washing' ? '33%'
                               : log.status === 'ready_for_pickup' ? '66%'
                               : '100%'
                        }}
                      ></div>
                    </div>

                    {/* Step 1 */}
                    <div className="flex flex-col items-center">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                        log.status === 'pending_pickup' || log.status === 'washing' || log.status === 'ready_for_pickup' || log.status === 'delivered'
                          ? 'bg-[#944518] text-white' : 'bg-[#ede8de] text-gray-400'
                      }`}>1</div>
                      <span className="text-[9px] text-gray-400 font-semibold mt-1">Pending</span>
                    </div>

                    {/* Step 2 */}
                    <div className="flex flex-col items-center">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                        log.status === 'washing' || log.status === 'ready_for_pickup' || log.status === 'delivered'
                          ? 'bg-[#944518] text-white' : 'bg-[#ede8de] text-gray-400'
                      }`}>2</div>
                      <span className="text-[9px] text-gray-400 font-semibold mt-1">Washing</span>
                    </div>

                    {/* Step 3 */}
                    <div className="flex flex-col items-center">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                        log.status === 'ready_for_pickup' || log.status === 'delivered'
                          ? 'bg-[#944518] text-white' : 'bg-[#ede8de] text-gray-400'
                      }`}>3</div>
                      <span className="text-[9px] text-gray-400 font-semibold mt-1">Ready</span>
                    </div>

                    {/* Step 4 */}
                    <div className="flex flex-col items-center">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold ${
                        log.status === 'delivered'
                          ? 'bg-[#944518] text-white' : 'bg-[#ede8de] text-gray-400'
                      }`}>4</div>
                      <span className="text-[9px] text-gray-400 font-semibold mt-1">Delivered</span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center text-[10px] font-mono text-gray-400 pt-2 border-t border-[#ede8de]">
                    <span>Drop: {log.pickupDate}</span>
                    <span>Est. Return: {log.deliveryDate}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
