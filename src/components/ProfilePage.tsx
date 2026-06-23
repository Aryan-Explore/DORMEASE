/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  User, 
  Phone, 
  Mail, 
  Hash, 
  Home, 
  ShieldAlert, 
  Edit3, 
  CheckCircle2, 
  CheckSquare, 
  Users 
} from 'lucide-react';

interface ProfilePageProps {
  token: string;
  triggerRefresh: () => void;
  onRefreshTrigger: number;
}

export default function ProfilePage({ token, triggerRefresh, onRefreshTrigger }: ProfilePageProps) {
  const [profile, setProfile] = useState<any>(null);
  const [roommates, setRoommates] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Edit states
  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [avatar, setAvatar] = useState('');

  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        // 1. Fetch my profile
        const profRes = await fetch('/api/auth/me', {
          headers: { 'Authorization': `Bearer ${token}` }
        });
        const profData = await profRes.json();
        
        if (profRes.ok) {
          setProfile(profData);
          setName(profData.name);
          setContact(profData.contact);
          setAvatar(profData.avatar || '');

          // 2. Fetch all students to identify roommates (same room)
          const studRes = await fetch('/api/students', {
            headers: { 'Authorization': `Bearer ${token}` }
          });
          const studData = await studRes.json();
          if (studRes.ok && profData.roomId) {
            const mates = studData.filter(
              (s: any) => s.roomId === profData.roomId && s.id !== profData.id
            );
            setRoommates(mates);
          }
        }
      } catch (err) {
        console.error('Failed to load profile details', err);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [token, onRefreshTrigger]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !contact) {
      setErrorMsg('Name and Contact details cannot be empty.');
      return;
    }

    setErrorMsg('');
    setSuccessMsg('');

    try {
      const response = await fetch('/api/students/profile', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ name, contact, avatar })
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Failed to update profile');
      }

      setSuccessMsg('Profile updated successfully!');
      setIsEditing(false);
      triggerRefresh();
    } catch (err: any) {
      setErrorMsg(err.message || 'Server error');
    }
  };

  const cycleAvatarSeed = () => {
    const seeds = ['Aarav', 'Kiara', 'Rahul', 'Neha', 'Kabir', 'Riya', 'Vihaan', 'Sneha', 'Arjun', 'Tanvi'];
    const currentSeed = avatar.split('seed=')[1] || 'Aarav';
    const currentIndex = seeds.indexOf(currentSeed);
    const nextIndex = (currentIndex + 1) % seeds.length;
    setAvatar(`https://api.dicebear.com/7.x/pixel-art/svg?seed=${seeds[nextIndex]}`);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-[50vh]">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-[#944518]"></div>
        <span className="ml-3 text-sm text-[#55433b] font-medium">Loading profile information...</span>
      </div>
    );
  }

  if (!profile) {
    return <div className="p-6 text-center text-red-500">Could not retrieve profile.</div>;
  }

  return (
    <div className="space-y-8 font-sans">
      {/* Page Title */}
      <div>
        <h2 className="text-2xl font-semibold text-[#1d1c16] tracking-tight">Student Profile</h2>
        <p className="text-sm text-[#55433b] mt-1">Manage personal contact parameters or view roommate assignments.</p>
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

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Profile Card & Editor (7 cols) */}
        <div className="lg:col-span-7 bg-[#FAF7F1] border border-[#dbc1b6] rounded-md p-6 shadow-sm">
          {!isEditing ? (
            <div className="space-y-6">
              {/* Profile Top Header */}
              <div className="flex items-center gap-5 pb-5 border-b border-[#ede8de]">
                <img 
                  src={profile.avatar || `https://api.dicebear.com/7.x/pixel-art/svg?seed=${profile.name}`} 
                  alt={profile.name} 
                  className="w-16 h-16 rounded-full border border-[#dbc1b6] bg-[#fef9ef]"
                  referrerPolicy="no-referrer"
                />
                <div>
                  <h3 className="text-lg font-bold text-[#1d1c16]">{profile.name}</h3>
                  <p className="text-xs text-[#944518] font-bold uppercase tracking-wider mt-0.5">
                    {profile.blockName || 'No Block Allocated'}
                  </p>
                </div>
              </div>

              {/* Attributes grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="bg-white border border-[#ede8de] rounded p-3.5 flex items-center gap-3.5 shadow-2xs">
                  <Hash size={16} className="text-[#887369]" />
                  <div>
                    <p className="text-[10px] text-gray-400 font-semibold uppercase">Roll Number</p>
                    <p className="text-xs font-bold text-[#1d1c16] mt-0.5">{profile.rollNo || 'Not Assigned'}</p>
                  </div>
                </div>

                <div className="bg-white border border-[#ede8de] rounded p-3.5 flex items-center gap-3.5 shadow-2xs">
                  <Home size={16} className="text-[#887369]" />
                  <div>
                    <p className="text-[10px] text-gray-400 font-semibold uppercase">Room Number</p>
                    <p className="text-xs font-bold text-[#1d1c16] mt-0.5">Room {profile.roomNumber || 'Not Assigned'}</p>
                  </div>
                </div>

                <div className="bg-white border border-[#ede8de] rounded p-3.5 flex items-center gap-3.5 shadow-2xs">
                  <Mail size={16} className="text-[#887369]" />
                  <div>
                    <p className="text-[10px] text-gray-400 font-semibold uppercase">Email Address</p>
                    <p className="text-xs font-bold text-[#1d1c16] mt-0.5 truncate max-w-[180px]">{profile.email}</p>
                  </div>
                </div>

                <div className="bg-white border border-[#ede8de] rounded p-3.5 flex items-center gap-3.5 shadow-2xs">
                  <Phone size={16} className="text-[#887369]" />
                  <div>
                    <p className="text-[10px] text-gray-400 font-semibold uppercase">Contact Number</p>
                    <p className="text-xs font-bold text-[#1d1c16] mt-0.5">{profile.contact}</p>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setIsEditing(true)}
                className="px-5 py-2.5 bg-[#944518] hover:bg-[#b35d2e] text-white text-xs font-semibold rounded shadow-sm transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Edit3 size={14} />
                <span>Update Contact Details</span>
              </button>
            </div>
          ) : (
            <div>
              <div className="flex justify-between items-center mb-6 border-b border-[#dbc1b6] pb-3">
                <h3 className="text-sm font-bold text-[#944518] uppercase tracking-wide">Edit Contact Information</h3>
                <button onClick={() => setIsEditing(false)} className="text-xs text-gray-400 hover:text-gray-700 font-semibold cursor-pointer">Cancel</button>
              </div>

              <form onSubmit={handleUpdateProfile} className="space-y-5">
                {/* Avatar change trigger */}
                <div className="flex items-center gap-4 py-2">
                  <img 
                    src={avatar || `https://api.dicebear.com/7.x/pixel-art/svg?seed=Aarav`} 
                    alt="Edit Avatar" 
                    className="w-16 h-16 rounded-full border border-[#dbc1b6] bg-[#fef9ef]"
                    referrerPolicy="no-referrer"
                  />
                  <div>
                    <button
                      type="button"
                      onClick={cycleAvatarSeed}
                      className="px-3 py-1.5 border border-[#dbc1b6] hover:bg-[#ede8de] rounded text-xs font-semibold text-[#55433b] cursor-pointer"
                    >
                      Cycle Cool Avatar
                    </button>
                    <p className="text-[9px] text-gray-400 mt-1">DiceBear procedural pixel avatar selector.</p>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#55433b] uppercase tracking-wider mb-1">Full Name</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full text-sm border border-[#dbc1b6] bg-white rounded-md px-3 py-2 text-[#1d1c16] focus:outline-none focus:border-[#944518] transition-all"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#55433b] uppercase tracking-wider mb-1">Contact Phone</label>
                  <input
                    type="text"
                    value={contact}
                    onChange={(e) => setContact(e.target.value)}
                    className="w-full text-sm border border-[#dbc1b6] bg-white rounded-md px-3 py-2 text-[#1d1c16] focus:outline-none focus:border-[#944518] transition-all"
                  />
                </div>

                <div className="flex gap-3 justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="px-4 py-2 border border-[#dbc1b6] rounded text-xs font-semibold text-[#55433b] hover:bg-[#ede8de] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#944518] hover:bg-[#b35d2e] text-white rounded text-xs font-semibold shadow-sm cursor-pointer"
                  >
                    Save Changes
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>

        {/* Roommates assignment info (5 cols) */}
        <div className="lg:col-span-5 bg-[#FAF7F1] border border-[#dbc1b6] rounded-md p-6 shadow-sm">
          <div className="flex items-center gap-2 text-sm font-semibold text-[#944518] uppercase tracking-wide mb-6">
            <Users size={16} />
            <span>Roommate Assignments</span>
          </div>

          {roommates.length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-12">No other roommates allocated in room {profile.roomNumber} yet.</p>
          ) : (
            <div className="space-y-4">
              <p className="text-xs text-[#55433b]">Co-residents allocated in your triple-sharing unit:</p>
              <div className="space-y-3">
                {roommates.map((mate) => (
                  <div key={mate.id} className="bg-white border border-[#ede8de] rounded p-3 flex items-center justify-between shadow-2xs">
                    <div className="flex items-center gap-3">
                      <img 
                        src={mate.avatar || `https://api.dicebear.com/7.x/pixel-art/svg?seed=${mate.name}`} 
                        alt={mate.name} 
                        className="w-9 h-9 rounded-full border border-gray-100 bg-gray-50"
                        referrerPolicy="no-referrer"
                      />
                      <div>
                        <p className="text-xs font-bold text-[#1d1c16]">{mate.name}</p>
                        <p className="text-[10px] text-gray-400">{mate.rollNo}</p>
                      </div>
                    </div>
                    
                    <a 
                      href={`tel:${mate.contact}`}
                      className="text-[10px] font-semibold text-[#944518] hover:underline bg-[#944518]/5 px-2.5 py-1.5 rounded"
                    >
                      Call
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
