
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { SchoolAudit, User, Role } from '../types.ts';
import { SCHOOLS } from '../constants.ts';

interface RegistryProps {
  audits: Record<string, SchoolAudit>;
  user: User;
  selectedYear: string;
  onYearChange: (year: string) => void;
}

const AuditRegistry: React.FC<RegistryProps> = ({ audits, user, selectedYear, onYearChange }) => {
  const navigate = useNavigate();
  const ACADEMIC_YEARS = ['2024-25', '2025-26', '2026-27', '2027-28'];

  const filteredSchools = user.role === Role.EO || user.role === Role.PRESIDENT 
    ? SCHOOLS 
    : user.assignedSchools;

  return (
    <div className="space-y-8 animate-in slide-in-from-bottom-4 duration-700">
      <div className="bg-orange-50/50 border border-orange-200 p-6 rounded-[30px] flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="w-10 h-10 rounded-2xl bg-white flex items-center justify-center text-orange-400 border border-orange-100 soft-shadow">⚠️</div>
          <div>
            <span className="text-xs font-black uppercase tracking-widest text-orange-600">Pending Submissions</span>
            <p className="text-[10px] text-orange-400 font-bold uppercase">Consolidated report cycle for {selectedYear} closes soon</p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <select 
            value={selectedYear}
            onChange={(e) => onYearChange(e.target.value)}
            className="bg-white border border-orange-100 rounded-2xl px-4 py-2 text-[10px] font-black uppercase tracking-widest text-orange-600 outline-none focus:ring-4 focus:ring-orange-50 transition-all soft-shadow appearance-none cursor-pointer pr-10 relative"
            style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'%23ea580c\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'2\' d=\'M19 9l-7 7-7-7\' /%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 0.8rem center', backgroundSize: '0.8rem' }}
          >
            {ACADEMIC_YEARS.map(year => <option key={year} value={year}>{year}</option>)}
          </select>
        </div>
      </div>

      <div className="flex justify-between items-center px-2">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">Institutional Registry</h2>
          <p className="text-sm text-slate-400 font-medium italic">Overseeing growth and compliance for {selectedYear}.</p>
        </div>
        <button 
          onClick={() => alert(`Escalation Report generated for ${selectedYear}`)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-[20px] text-[11px] font-black tracking-widest uppercase shadow-xl shadow-indigo-100 transition-all hover:scale-105 active:scale-95 flex items-center border border-indigo-500"
        >
          <span className="mr-2">📄</span> Consolidate Registry
        </button>
      </div>

      <div className="bg-white rounded-[40px] border border-slate-200 soft-shadow overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50/30 text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] border-b border-slate-200">
              <th className="px-10 py-7">Institution</th>
              <th className="px-10 py-7">Compliance Index ({selectedYear})</th>
              <th className="px-10 py-7 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredSchools.map((school) => (
              <tr key={school} className="group hover:bg-[#fafbff] transition-colors">
                <td className="px-10 py-8">
                  <div className="font-extrabold text-slate-700 text-base group-hover:text-indigo-600 transition-colors">{school}</div>
                  <div className="text-[10px] text-slate-300 font-bold uppercase tracking-widest mt-0.5">Academic L1 Tier</div>
                </td>
                <td className="px-10 py-8">
                   <div className="flex items-center space-x-4">
                     <div className="w-32 bg-slate-100 border border-slate-200 h-2 rounded-full overflow-hidden">
                       <div className="bg-indigo-400 h-full w-[84%]" />
                     </div>
                     <span className="text-[11px] font-black text-indigo-400">84%</span>
                   </div>
                </td>
                <td className="px-10 py-8 text-right">
                  <button 
                    onClick={() => navigate(`/audit/${school}`)}
                    className="px-6 py-2.5 bg-white hover:bg-indigo-50 rounded-2xl text-[10px] font-black text-slate-400 hover:text-indigo-600 uppercase tracking-widest transition-all border border-slate-200 hover:border-indigo-200"
                  >
                    Enter Audit
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AuditRegistry;
