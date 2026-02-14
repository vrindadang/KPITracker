
import React, { useState, useRef, useEffect } from 'react';
import { User, Notification, Role } from '../types.ts';

interface HeaderProps {
  user: User;
  notifications: Notification[];
  onClearNotifications: () => void;
  onMarkRead: () => void;
  onLogout: () => void;
}

const Header: React.FC<HeaderProps> = ({ user, notifications, onClearNotifications, onMarkRead, onLogout }) => {
  const [showNotifications, setShowNotifications] = useState(false);
  const notificationRef = useRef<HTMLDivElement>(null);
  const today = new Date();
  const date = today.getDate();

  const unreadCount = notifications.filter(n => !n.isRead).length;

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setShowNotifications(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleBellClick = () => {
    setShowNotifications(!showNotifications);
    if (!showNotifications) {
      onMarkRead();
    }
  };
  
  return (
    <header className="h-20 bg-white border-b border-slate-50 flex items-center justify-between px-10 shrink-0 z-50">
      <div className="flex items-center space-x-8">
        <div className="flex items-center space-x-3 text-slate-300 text-[10px] font-black uppercase tracking-[0.3em]">
          <span>Center of Excellence</span>
          <div className="w-1 h-1 rounded-full bg-slate-200"></div>
          <span className="text-slate-400">Audit SLA: Active</span>
        </div>
        
        {/* Dynamic Timeline Alerts */}
        <div className="flex space-x-4">
          {date > 20 && date <= 25 && (
            <div className="px-4 py-2 bg-amber-50 border border-amber-200 rounded-xl flex items-center space-x-2">
              <span className="text-[9px] font-black text-amber-600 uppercase tracking-widest animate-pulse">Planning Due (25th)</span>
            </div>
          )}
          {(date > 3 || date <= 5) && (
            <div className="px-4 py-2 bg-indigo-50 border border-indigo-200 rounded-xl flex items-center space-x-2">
              <span className="text-[9px] font-black text-indigo-600 uppercase tracking-widest animate-pulse">Consolidation Due (5th)</span>
            </div>
          )}
        </div>
      </div>
      
      <div className="flex items-center space-x-8">
        <div className="flex items-center space-x-5">
          <div className="flex flex-col items-end">
            <span className="text-sm font-black text-slate-700">{user.name}</span>
            <span className="text-[9px] font-black text-indigo-400 uppercase tracking-widest">{user.role}</span>
          </div>
          <div className="w-12 h-12 bg-[#f3f0ff] rounded-[18px] flex items-center justify-center text-indigo-600 text-sm font-black border border-indigo-50 soft-shadow">
            {user.name.split(' ').map(n => n[0]).join('')}
          </div>
        </div>
        
        <div className="relative" ref={notificationRef}>
          <button 
            onClick={handleBellClick}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all relative ${showNotifications ? 'bg-indigo-50 text-indigo-600' : 'text-slate-300 hover:text-indigo-600'}`}
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
            {unreadCount > 0 && (
              <div className="absolute top-2 right-2 w-4 h-4 bg-rose-500 rounded-full border-2 border-white text-[8px] font-black text-white flex items-center justify-center shadow-sm">
                {unreadCount}
              </div>
            )}
          </button>

          {showNotifications && (
            <div className="absolute right-0 mt-4 w-96 bg-white rounded-[32px] soft-shadow border border-slate-100 overflow-hidden animate-in fade-in slide-in-from-top-2 duration-300 z-50">
              <div className="p-6 border-b border-slate-50 flex items-center justify-between bg-slate-50/30">
                <div>
                  <h4 className="text-sm font-black text-slate-800 tracking-tight">Activity Feed</h4>
                  <p className="text-[9px] font-black text-indigo-400 uppercase tracking-widest mt-0.5">RH Field Updates</p>
                </div>
                <button 
                  onClick={onClearNotifications}
                  className="text-[9px] font-black text-slate-300 hover:text-rose-500 uppercase tracking-widest transition-colors"
                >
                  Clear All
                </button>
              </div>
              <div className="max-h-[400px] overflow-y-auto custom-scrollbar">
                {notifications.length > 0 ? (
                  <div className="divide-y divide-slate-50">
                    {notifications.map((n) => (
                      <div key={n.id} className={`p-6 hover:bg-slate-50/50 transition-colors flex items-start space-x-4 ${!n.isRead ? 'bg-indigo-50/20' : ''}`}>
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                          n.performerRole === Role.RH1 ? 'bg-teal-50 border-teal-100 text-teal-600' : 'bg-orange-50 border-orange-100 text-orange-600'
                        }`}>
                          <span className="text-[10px] font-black">{n.performerName.split(' ').map(nm => nm[0]).join('')}</span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-bold text-slate-700 leading-snug">
                            <span className="text-indigo-600">{n.performerName}</span> updated audit for <span className="font-black text-slate-800">{n.schoolName}</span>
                          </p>
                          <div className="flex items-center space-x-2 mt-2">
                            <span className="px-2 py-0.5 rounded-md bg-white border border-slate-200 text-[8px] font-black text-slate-400 uppercase tracking-widest">{n.visitId}</span>
                            <span className="text-[8px] font-bold text-slate-300 uppercase">{new Date(n.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="py-20 text-center flex flex-col items-center">
                    <span className="text-4xl opacity-20">🍃</span>
                    <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mt-4">No recent activities</p>
                    <p className="text-[9px] text-slate-300 mt-2">RH updates will appear here in real-time</p>
                  </div>
                )}
              </div>
              {notifications.length > 0 && (
                <div className="p-4 border-t border-slate-50 bg-slate-50/30 text-center">
                  <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">End of Stream</span>
                </div>
              )}
            </div>
          )}
        </div>

        <button 
          onClick={onLogout}
          className="w-10 h-10 rounded-full flex items-center justify-center text-slate-300 hover:text-rose-500 hover:bg-rose-50 transition-all border border-transparent hover:border-rose-100"
          title="Sign Out"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
        </button>
      </div>
    </header>
  );
};

export default Header;
