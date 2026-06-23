/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Wrench, 
  PlusCircle, 
  History, 
  AlertCircle, 
  Clock, 
  CheckCircle2, 
  Camera, 
  MapPin 
} from 'lucide-react';
import { MaintenanceRequest, MaintenanceCategory } from '../types.ts';

interface MaintenancePageProps {
  token: string;
  triggerRefresh: () => void;
  onRefreshTrigger: number;
}

export default function MaintenancePage({ token, triggerRefresh, onRefreshTrigger }: MaintenancePageProps) {
  const [complaints, setComplaints] = useState<MaintenanceRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form states
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<MaintenanceCategory>('plumbing');
  const [description, setDescription] = useState('');
  const [photoUrl, setPhotoUrl] = useState('');
  
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/maintenance', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        if (response.ok) {
          setComplaints(data);
        }
      } catch (err) {
        console.error('Failed to load complaints', err);
      } finally {
        setLoading(false);
      }
    };

    fetchComplaints();
  }, [token, onRefreshTrigger]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !description) {
      setErrorMsg('Title and Description are required.');
      return;
    }

    setSubmitting(true);
    setErrorMsg('');
    setSuccessMsg('');

    try {
      const response = await fetch('/api/maintenance', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title, category, description, photoUrl })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to file complaint');
      }

      setSuccessMsg('Complaint filed successfully! A warden will review this soon.');
      setTitle('');
      setDescription('');
      setPhotoUrl('');
      triggerRefresh();
    } catch (err: any) {
      setErrorMsg(err.message || 'Server error');
    } finally {
      setSubmitting(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'submitted':
        return (
          <span className="flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded bg-orange-50 text-orange-800 border border-orange-200 uppercase tracking-wide">
            <Clock size={12} />
            <span>Submitted</span>
          </span>
        );
      case 'in_progress':
        return (
          <span className="flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded bg-blue-50 text-blue-800 border border-blue-200 uppercase tracking-wide">
            <AlertCircle size={12} />
            <span>In Progress</span>
          </span>
        );
      case 'resolved':
        return (
          <span className="flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded bg-green-50 text-green-800 border border-green-200 uppercase tracking-wide">
            <CheckCircle2 size={12} />
            <span>Resolved</span>
          </span>
        );
      default:
        return null;
    }
  };

  const getCategoryLabel = (cat: string) => {
    switch (cat) {
      case 'plumbing': return 'Plumbing & Water';
      case 'electrical': return 'Electrical & Lights';
      case 'carpentry': return 'Carpentry & Furniture';
      case 'masonry': return 'Walls & Tiling';
      default: return 'Others';
    }
  };

  return (
    <div className="space-y-8 font-sans">
      {/* Page Title */}
      <div>
        <h2 className="text-2xl font-semibold text-[#1d1c16] tracking-tight">Maintenance Requests</h2>
        <p className="text-sm text-[#55433b] mt-1">Lodge a complaint or track repair activities in your allocated room.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Lodge Complaint Form (5 cols) */}
        <div className="lg:col-span-5 bg-[#FAF7F1] border border-[#dbc1b6] rounded-md p-6 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#944518] uppercase tracking-wide mb-6">
            <PlusCircle size={16} />
            <span>File a New Complaint</span>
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
                Issue Title
              </label>
              <input
                type="text"
                placeholder="e.g. Fan making heavy clicking noise"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full text-sm border border-[#dbc1b6] bg-white rounded-md px-3 py-2.5 text-[#1d1c16] focus:outline-none focus:border-[#944518] transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#55433b] uppercase tracking-wider mb-1.5">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as MaintenanceCategory)}
                className="w-full text-sm border border-[#dbc1b6] bg-white rounded-md px-3 py-2.5 text-[#1d1c16] focus:outline-none focus:border-[#944518] transition-all"
              >
                <option value="plumbing">Plumbing & Drainage</option>
                <option value="electrical">Electrical & Appliances</option>
                <option value="carpentry">Carpentry & Furniture</option>
                <option value="masonry">Civil Works / Masonry</option>
                <option value="others">Others</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#55433b] uppercase tracking-wider mb-1.5">
                Detailed Description
              </label>
              <textarea
                rows={4}
                placeholder="Please describe the issue, room corner details, or how to replicate it..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full text-sm border border-[#dbc1b6] bg-white rounded-md px-3 py-2.5 text-[#1d1c16] focus:outline-none focus:border-[#944518] transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#55433b] uppercase tracking-wider mb-1.5 flex items-center gap-1">
                <Camera size={13} />
                <span>Photo Evidence Link (Optional)</span>
              </label>
              <input
                type="text"
                placeholder="e.g. Paste a screenshot or image URL"
                value={photoUrl}
                onChange={(e) => setPhotoUrl(e.target.value)}
                className="w-full text-sm border border-[#dbc1b6] bg-white rounded-md px-3 py-2.5 text-[#1d1c16] focus:outline-none focus:border-[#944518] transition-all"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 bg-[#944518] hover:bg-[#b35d2e] disabled:bg-gray-400 text-white font-medium rounded shadow-sm text-sm transition-all cursor-pointer flex items-center justify-center gap-2"
            >
              <Wrench size={16} />
              {submitting ? 'Lodging Complaint...' : 'File Ticket'}
            </button>
          </form>
        </div>

        {/* Recent Logs & Tracker (7 cols) */}
        <div className="lg:col-span-7 bg-[#FAF7F1] border border-[#dbc1b6] rounded-md p-6 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#944518] uppercase tracking-wide mb-6">
            <History size={16} />
            <span>Complaint Logs ({complaints.length})</span>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-[#944518]"></div>
              <span className="ml-2 text-xs text-[#55433b]">Loading complaints...</span>
            </div>
          ) : complaints.length === 0 ? (
            <div className="text-center py-16 space-y-2">
              <CheckCircle2 size={36} className="text-green-600 mx-auto" />
              <p className="text-sm font-semibold text-[#1d1c16]">No complaints logged</p>
              <p className="text-xs text-gray-400">All systems are functioning correctly inside your room!</p>
            </div>
          ) : (
            <div className="space-y-4 max-h-[550px] overflow-y-auto pr-2 scrollbar-thin">
              {complaints.map((c) => (
                <div key={c.id} className="bg-white border border-[#ede8de] rounded p-4 space-y-3 shadow-2xs hover:border-[#dbc1b6] transition-all">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[10px] font-bold text-[#55433b] uppercase bg-[#ede8de] px-2 py-0.5 rounded border border-[#dbc1b6]">
                          {getCategoryLabel(c.category)}
                        </span>
                        <span className="text-xs text-gray-400 flex items-center gap-1">
                          <MapPin size={11} />
                          <span>Room {c.roomNumber} ({c.blockName})</span>
                        </span>
                      </div>
                      <h4 className="text-sm font-bold text-[#1d1c16] mt-2 leading-snug">{c.title}</h4>
                    </div>
                    {getStatusBadge(c.status)}
                  </div>

                  <p className="text-xs text-[#55433b] leading-relaxed bg-[#FAF7F1] p-3 rounded border border-[#ede8de]">
                    {c.description}
                  </p>

                  {c.photoUrl && (
                    <div className="text-xs text-[#944518] flex items-center gap-1 font-medium hover:underline">
                      <Camera size={12} />
                      <a href={c.photoUrl} target="_blank" rel="noopener noreferrer">View Attached Image Evidence</a>
                    </div>
                  )}

                  <div className="text-[10px] text-gray-400 font-mono text-right border-t border-[#ede8de] pt-2">
                    Filed on {new Date(c.createdAt).toLocaleDateString()} at {new Date(c.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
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
