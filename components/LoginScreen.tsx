
import React from 'react';
import { User, Role } from '../types.ts';
import { USERS } from '../constants.ts';

interface LoginScreenProps {
  onLogin: (user: User) => void;
}

const LoginScreen: React.FC<LoginScreenProps> = ({ onLogin }) => {
  const getRoleTheme = (role: Role) => {
    switch (role) {
      case Role.EO: return { color: 'text-indigo-600', bg: 'bg-[#f3f0ff]', icon: '🎓', border: 'border-indigo-200' };
      case Role.RH1: return { color: 'text-teal-600', bg: 'bg-[#f0fffb]', icon: '🌍', border: 'border-teal-200' };
      case Role.RH2: return { color: 'text-orange-600', bg: 'bg-[#fff5ed]', icon: '🏫', border: 'border-orange-200' };
      case Role.PRESIDENT: return { color: 'text-rose-600', bg: 'bg-[#fff0f3]', icon: '✨', border: 'border-rose-200' };
      default: return { color: 'text-slate-600', bg: 'bg-slate-50', icon: '👤', border: 'border-slate-200' };
    }
  };

  return (
    <div className="min-h-screen bg-[#fafbff] flex items-center justify-center p-12">
      <div className="max-w-6xl w-full animate-in zoom-in-95 duration-700">
        <div className="text-center mb-16">
          <div className="w-20 h-20 bg-indigo-600 rounded-[30px] flex items-center justify-center text-white font-black text-4xl mx-auto mb-6 shadow-2xl shadow-indigo-100 border border-indigo-700">D</div>
          <h1 className="text-5xl font-black text-slate-800 tracking-tight">KPI Tracker</h1>
          <p className="text-slate-400 font-bold mt-4 uppercase tracking-[0.4em] text-xs">Darshan Education Foundation</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {USERS.map((user) => {
            const theme = getRoleTheme(user.role);
            return (
              <button
                key={user.id}
                onClick={() => onLogin(user)}
                className={`group ${theme.bg} p-10 rounded-[45px] border ${theme.border} soft-shadow hover:shadow-2xl transition-all text-center flex flex-col items-center h-full hover:-translate-y-3 duration-500`}
              >
                <div className="w-24 h-24 bg-white rounded-[32px] flex items-center justify-center mb-8 soft-shadow group-hover:scale-110 transition-transform duration-500 border border-white">
                  <span className="text-5xl drop-shadow-md">{theme.icon}</span>
                </div>
                <h3 className={`font-black text-slate-800 text-xl mb-2 leading-tight`}>
                  {user.role}
                </h3>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-10">Access Portal</p>
                
                <div className={`mt-auto px-8 py-4 rounded-[20px] bg-white text-[11px] font-black ${theme.color} border ${theme.border} soft-shadow group-hover:bg-slate-900 group-hover:text-white group-hover:border-slate-800 transition-all uppercase tracking-widest`}>
                  Enter System
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-24 text-center">
          <div className="inline-block px-10 py-5 bg-white rounded-full soft-shadow border border-slate-200">
             <span className="text-[10px] font-black text-slate-300 uppercase tracking-[0.4em]">Enterprise Security Standard v4.2</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;
