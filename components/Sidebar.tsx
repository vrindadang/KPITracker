
import React from 'react';
import { NavLink } from 'react-router-dom';
import { Role } from '../types.ts';

interface SidebarProps {
  role: Role;
}

const Sidebar: React.FC<SidebarProps> = ({ role }) => {
  const menuItems = [
    { name: 'Dashboard', icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" /></svg>
    ), path: '/' },
    { name: 'Audit Registry', icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>
    ), path: '/registry' },
    { name: 'Visit Plan', icon: (
      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
    ), path: '/visit-plan' },
  ];

  return (
    <div className="w-64 bg-white border-r border-slate-200 flex flex-col shrink-0">
      <div className="p-8 flex items-center space-x-3">
        <div className="w-10 h-10 bg-indigo-500 rounded-2xl flex items-center justify-center text-white font-bold text-lg soft-shadow border border-indigo-600">D</div>
        <div>
          <h1 className="text-sm font-extrabold text-slate-800 leading-tight">DEF Operations</h1>
          <p className="text-[10px] text-indigo-400 font-bold tracking-widest uppercase">KPI Tracker</p>
        </div>
      </div>

      <nav className="flex-1 mt-4 px-4 space-y-2">
        {menuItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) => `
              flex items-center space-x-3 px-4 py-3 rounded-2xl transition-all duration-300 border
              ${isActive ? 'bg-indigo-50 text-indigo-600 font-bold soft-shadow border-indigo-100' : 'text-slate-400 border-transparent hover:bg-slate-50 hover:text-slate-600'}
            `}
          >
            {item.icon}
            <span className="text-sm">{item.name}</span>
          </NavLink>
        ))}
      </nav>

      <div className="p-6">
        <div className="bg-purple-50 rounded-[25px] p-4 flex items-center space-x-3 border border-purple-200 shadow-sm">
          <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center text-purple-600 text-xs font-bold soft-shadow border border-purple-100">
            {role[0]}
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-extrabold text-slate-800 truncate">{role}</p>
            <p className="text-[9px] text-purple-400 font-bold uppercase">Active Session</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
