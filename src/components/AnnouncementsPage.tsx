/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Megaphone, 
  PlusCircle, 
  Trash2, 
  Edit, 
  X, 
  Bell, 
  AlertTriangle, 
  Clock, 
  CheckCircle2 
} from 'lucide-react';
import { Announcement, AnnouncementPriority, UserRole } from '../types.ts';

interface AnnouncementsPageProps {
  token: string;
  role: UserRole;
  triggerRefresh: () => void;
  onRefreshTrigger: number;
}

export default function AnnouncementsPage({ token, role, triggerRefresh, onRefreshTrigger }: AnnouncementsPageProps) {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Create Form State
  const [isCreating, setIsCreating] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [priority, setPriority] = useState<AnnouncementPriority>('normal');
  
  // Edit Form State
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editContent, setEditContent] = useState('');
  const [editPriority, setEditPriority] = useState<AnnouncementPriority>('normal');

  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  const isWarden = role === 'warden' || role === 'admin';

  useEffect(() => {
    const fetchAnnouncements = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/announcements', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const data = await response.json();
        if (response.ok) {
          setAnnouncements(data);
        }
      } catch (err) {
        console.error('Failed to load announcements', err);
      } finally {
        setLoading(false);
      }
    };

    fetchAnnouncements();
  }, [token, onRefreshTrigger]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content) {
      setErrorMsg('Title and Content are required.');
      return;
    }

    setErrorMsg('');
    setSuccessMsg('');

    try {
      const response = await fetch('/api/announcements', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title, content, priority })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to create announcement');
      }

      setSuccessMsg('Announcement broadcasted successfully!');
      setTitle('');
      setContent('');
      setPriority('normal');
      setIsCreating(false);
      triggerRefresh();
    } catch (err: any) {
      setErrorMsg(err.message || 'Server error');
    }
  };

  const handleEditInit = (ann: Announcement) => {
    setEditingId(ann.id);
    setEditTitle(ann.title);
    setEditContent(ann.content);
    setEditPriority(ann.priority);
    setErrorMsg('');
    setSuccessMsg('');
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTitle || !editContent || !editingId) {
      setErrorMsg('Title and Content are required.');
      return;
    }

    setErrorMsg('');
    setSuccessMsg('');

    try {
      const response = await fetch(`/api/announcements/${editingId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ title: editTitle, content: editContent, priority: editPriority })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to edit announcement');
      }

      setSuccessMsg('Announcement updated successfully!');
      setEditingId(null);
      triggerRefresh();
    } catch (err: any) {
      setErrorMsg(err.message || 'Server error');
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this announcement?')) return;

    setErrorMsg('');
    setSuccessMsg('');

    try {
      const response = await fetch(`/api/announcements/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to delete');
      }

      setSuccessMsg('Announcement deleted successfully.');
      triggerRefresh();
    } catch (err: any) {
      setErrorMsg(err.message || 'Server error');
    }
  };

  const getPriorityBadgeStyle = (prio: AnnouncementPriority) => {
    switch (prio) {
      case 'emergency':
        return 'bg-red-50 text-red-800 border border-red-200';
      case 'important':
        return 'bg-orange-50 text-orange-800 border border-orange-200';
      case 'normal':
        return 'bg-gray-100 text-gray-800 border border-gray-200';
    }
  };

  const getPriorityIcon = (prio: AnnouncementPriority) => {
    switch (prio) {
      case 'emergency': return <AlertTriangle size={14} className="text-red-700" />;
      case 'important': return <Bell size={14} className="text-orange-700" />;
      case 'normal': return <Clock size={14} className="text-gray-600" />;
    }
  };

  return (
    <div className="space-y-8 font-sans">
      {/* Header */}
      <div className="flex justify-between items-center gap-4 flex-wrap">
        <div>
          <h2 className="text-2xl font-semibold text-[#1d1c16] tracking-tight">Hostel Announcements</h2>
          <p className="text-sm text-[#55433b] mt-1">Official updates, campus circulars, and scheduling notices.</p>
        </div>

        {isWarden && !isCreating && !editingId && (
          <button
            onClick={() => setIsCreating(true)}
            className="px-4 py-2 bg-[#944518] hover:bg-[#b35d2e] text-white text-sm font-semibold rounded shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <PlusCircle size={16} />
            <span>Post Notice</span>
          </button>
        )}
      </div>

      {successMsg && (
        <div className="bg-green-50 border-l-4 border-green-600 p-3.5 text-xs text-green-700 rounded flex items-center gap-2">
          <CheckCircle2 size={16} className="text-green-600 flex-shrink-0" />
          <span>{successMsg}</span>
        </div>
      )}

      {errorMsg && (
        <div className="bg-red-50 border-l-4 border-[#ba1a1a] p-3 text-xs text-[#ba1a1a] rounded">
          <strong>Error:</strong> {errorMsg}
        </div>
      )}

      {/* Write forms */}
      {isCreating && (
        <div className="bg-[#FAF7F1] border-2 border-[#dbc1b6] rounded-md p-6 shadow-sm">
          <div className="flex justify-between items-center mb-5 border-b border-[#dbc1b6] pb-3">
            <h3 className="text-sm font-bold text-[#944518] uppercase tracking-wide flex items-center gap-1.5">
              <PlusCircle size={16} />
              <span>Broadcast a New Notice</span>
            </h3>
            <button onClick={() => setIsCreating(false)} className="text-gray-400 hover:text-gray-700 p-1 cursor-pointer">
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#55433b] uppercase tracking-wider mb-1">Notice Title</label>
              <input
                type="text"
                placeholder="e.g. Water Tank Maintenance Schedule"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full text-sm border border-[#dbc1b6] bg-white rounded-md px-3 py-2 text-[#1d1c16] focus:outline-none focus:border-[#944518] transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#55433b] uppercase tracking-wider mb-1">Priority Level</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as AnnouncementPriority)}
                className="text-sm border border-[#dbc1b6] bg-white rounded-md px-3 py-2 text-[#1d1c16] focus:outline-none focus:border-[#944518] transition-all"
              >
                <option value="normal">Normal Notice</option>
                <option value="important">Important (Warden Alert)</option>
                <option value="emergency">Emergency (Action Required)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#55433b] uppercase tracking-wider mb-1">Detailed Message Content</label>
              <textarea
                rows={5}
                placeholder="Write the full notice description, requirements, or guidelines clearly..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="w-full text-sm border border-[#dbc1b6] bg-white rounded-md px-3 py-2 text-[#1d1c16] focus:outline-none focus:border-[#944518] transition-all"
              />
            </div>

            <div className="flex gap-3 justify-end pt-2">
              <button
                type="button"
                onClick={() => setIsCreating(false)}
                className="px-4 py-2 border border-[#dbc1b6] rounded text-sm font-semibold text-[#55433b] hover:bg-[#ede8de] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-[#944518] hover:bg-[#b35d2e] text-white rounded text-sm font-semibold shadow-sm cursor-pointer"
              >
                Broadcast Notice
              </button>
            </div>
          </form>
        </div>
      )}

      {editingId && (
        <div className="bg-[#FAF7F1] border-2 border-[#dbc1b6] rounded-md p-6 shadow-sm">
          <div className="flex justify-between items-center mb-5 border-b border-[#dbc1b6] pb-3">
            <h3 className="text-sm font-bold text-[#944518] uppercase tracking-wide flex items-center gap-1.5">
              <Edit size={16} />
              <span>Modify Announcement</span>
            </h3>
            <button onClick={() => setEditingId(null)} className="text-gray-400 hover:text-gray-700 p-1 cursor-pointer">
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleEditSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#55433b] uppercase tracking-wider mb-1">Notice Title</label>
              <input
                type="text"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                className="w-full text-sm border border-[#dbc1b6] bg-white rounded-md px-3 py-2 text-[#1d1c16] focus:outline-none focus:border-[#944518] transition-all"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#55433b] uppercase tracking-wider mb-1">Priority Level</label>
              <select
                value={editPriority}
                onChange={(e) => setEditPriority(e.target.value as AnnouncementPriority)}
                className="text-sm border border-[#dbc1b6] bg-white rounded-md px-3 py-2 text-[#1d1c16] focus:outline-none focus:border-[#944518] transition-all"
              >
                <option value="normal">Normal Notice</option>
                <option value="important">Important (Warden Alert)</option>
                <option value="emergency">Emergency (Action Required)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-[#55433b] uppercase tracking-wider mb-1">Detailed Message Content</label>
              <textarea
                rows={5}
                value={editContent}
                onChange={(e) => setEditContent(e.target.value)}
                className="w-full text-sm border border-[#dbc1b6] bg-white rounded-md px-3 py-2 text-[#1d1c16] focus:outline-none focus:border-[#944518] transition-all"
              />
            </div>

            <div className="flex gap-3 justify-end pt-2">
              <button
                type="button"
                onClick={() => setEditingId(null)}
                className="px-4 py-2 border border-[#dbc1b6] rounded text-sm font-semibold text-[#55433b] hover:bg-[#ede8de] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-[#944518] hover:bg-[#b35d2e] text-white rounded text-sm font-semibold shadow-sm cursor-pointer"
              >
                Update Broadcast
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Notice Feed */}
      {loading ? (
        <div className="flex items-center justify-center py-12">
          <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#944518]"></div>
          <span className="ml-2 text-xs text-[#55433b]">Fetching announcements...</span>
        </div>
      ) : announcements.length === 0 ? (
        <p className="text-xs text-gray-400 text-center py-16">The notice board is currently empty.</p>
      ) : (
        <div className="space-y-6">
          {announcements.map((ann) => (
            <article 
              key={ann.id} 
              className={`bg-[#FAF7F1] border rounded-md p-6 shadow-xs relative transition-all ${
                ann.priority === 'emergency' 
                  ? 'border-l-4 border-l-red-600 border-[#dbc1b6]' 
                  : ann.priority === 'important'
                  ? 'border-l-4 border-l-orange-500 border-[#dbc1b6]'
                  : 'border-[#dbc1b6]'
              }`}
            >
              <div className="flex justify-between items-start gap-6 flex-wrap pb-4 border-b border-[#ede8de]">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full uppercase flex items-center gap-1.5 ${getPriorityBadgeStyle(ann.priority)}`}>
                      {getPriorityIcon(ann.priority)}
                      <span>{ann.priority} Notice</span>
                    </span>
                    <span className="text-xs text-gray-400 font-medium">by {ann.authorName}</span>
                  </div>
                  <h3 className="text-lg font-bold text-[#1d1c16] leading-snug">{ann.title}</h3>
                </div>

                <div className="flex items-center gap-4">
                  <span className="text-[11px] text-gray-400 font-mono whitespace-nowrap">{ann.date}</span>
                  
                  {isWarden && (
                    <div className="flex items-center gap-1.5 border-l border-[#ede8de] pl-4">
                      <button
                        onClick={() => handleEditInit(ann)}
                        title="Edit announcement"
                        className="p-1.5 text-gray-400 hover:text-[#944518] hover:bg-white rounded transition-all cursor-pointer"
                      >
                        <Edit size={15} />
                      </button>
                      <button
                        onClick={() => handleDelete(ann.id)}
                        title="Delete announcement"
                        className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-white rounded transition-all cursor-pointer"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  )}
                </div>
              </div>

              <div className="text-sm text-[#55433b] pt-4 whitespace-pre-wrap leading-relaxed">
                {ann.content}
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
