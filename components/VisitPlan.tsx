
import React, { useMemo } from 'react';
import { VisitPlan, User, Role } from '../types.ts';
import { SCHOOLS } from '../constants.ts';

interface VisitPlanProps {
  plans: Record<string, VisitPlan>;
  onUpdate: (schoolName: string, visitKey: keyof VisitPlan['visits'], date: string) => void;
  user: User;
  selectedYear: string;
  onYearChange: (year: string) => void;
}

const VISIT_KEYS: (keyof VisitPlan['visits'])[] = ['1st Visit', '2nd Visit', '3rd Visit', '4th Visit'];

// Shared type for processed visit data
type VisitInfo = { date: string; school: string; visitNum: string; month: string };

const VisitPlanComponent: React.FC<VisitPlanProps> = ({ plans, onUpdate, user, selectedYear, onYearChange }) => {
  const ACADEMIC_YEARS = ['2024-25', '2025-26', '2026-27', '2027-28'];

  const filteredSchools = user.role === Role.EO || user.role === Role.PRESIDENT 
    ? SCHOOLS 
    : user.assignedSchools;

  const canEdit = user.role !== Role.PRESIDENT;

  const chronologicalVisits = useMemo(() => {
    const allVisits: VisitInfo[] = [];
    
    (Object.entries(plans) as [string, VisitPlan][]).forEach(([school, plan]) => {
      (Object.entries(plan.visits) as [string, string][]).forEach(([visitNum, date]) => {
        if (date) {
          const dateObj = new Date(date);
          const month = dateObj.toLocaleString('default', { month: 'long', year: 'numeric' });
          allVisits.push({ date, school, visitNum, month });
        }
      });
    });

    allVisits.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

    const grouped: Record<string, VisitInfo[]> = {};
    allVisits.forEach(v => {
      if (!grouped[v.month]) grouped[v.month] = [];
      grouped[v.month].push(v);
    });

    return grouped;
  }, [plans]);

  const handleDownloadPDF = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const content = (Object.entries(chronologicalVisits) as [string, VisitInfo[]][]).map(([month, visits]) => `
      <div style="margin-bottom: 30px; page-break-inside: avoid;">
        <h2 style="color: #4f46e5; border-bottom: 2px solid #eef2ff; padding-bottom: 8px; font-size: 18px; text-transform: uppercase; letter-spacing: 1px;">${month}</h2>
        <table style="width: 100%; border-collapse: collapse; margin-top: 10px;">
          <thead>
            <tr style="background: #f8fafc; text-align: left; font-size: 10px; color: #64748b; text-transform: uppercase;">
              <th style="padding: 12px; border: 1px solid #e2e8f0;">Date</th>
              <th style="padding: 12px; border: 1px solid #e2e8f0;">Academy Name</th>
              <th style="padding: 12px; border: 1px solid #e2e8f0;">Visit Number</th>
            </tr>
          </thead>
          <tbody>
            ${visits.map(v => `
              <tr style="font-size: 12px; color: #1e293b;">
                <td style="padding: 12px; border: 1px solid #e2e8f0; font-weight: bold;">${new Date(v.date).toLocaleDateString('en-GB')}</td>
                <td style="padding: 12px; border: 1px solid #e2e8f0;">${v.school}</td>
                <td style="padding: 12px; border: 1px solid #e2e8f0; color: #6366f1; font-weight: 800;">${v.visitNum}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `).join('');

    printWindow.document.write(`
      <html>
        <head>
          <title>Visit Schedule ${selectedYear} - DEF Operations</title>
          <style>
            body { font-family: 'Plus Jakarta Sans', sans-serif; padding: 40px; color: #334155; }
            h1 { text-align: center; margin-bottom: 40px; font-weight: 900; letter-spacing: -1px; }
            .header-info { text-align: center; margin-bottom: 40px; font-size: 12px; color: #94a3b8; text-transform: uppercase; }
          </style>
        </head>
        <body>
          <div class="header-info">Darshan Education Foundation • Center of Excellence</div>
          <h1>Annual Visit Schedule ${selectedYear}</h1>
          ${content || '<p style="text-align: center; color: #94a3b8;">No visits scheduled yet.</p>'}
          <script>
            window.onload = function() { window.print(); window.close(); };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex justify-between items-end px-2">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">Annual Visit Strategy</h2>
          <p className="text-sm text-slate-400 font-medium italic">Setting the operational tempo for the academic year.</p>
        </div>
        <div className="flex flex-col items-end space-y-2">
           <select 
            value={selectedYear}
            onChange={(e) => onYearChange(e.target.value)}
            className="bg-indigo-50 border border-indigo-200 rounded-2xl px-6 py-3 text-[10px] font-black uppercase tracking-widest text-indigo-600 outline-none focus:ring-4 focus:ring-indigo-100 transition-all appearance-none cursor-pointer pr-10 relative"
            style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'%236366f1\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'2\' d=\'M19 9l-7 7-7-7\' /%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1rem center', backgroundSize: '0.8rem' }}
          >
            {ACADEMIC_YEARS.map(year => <option key={year} value={year}>Session {year}</option>)}
          </select>
        </div>
      </div>

      <div className="bg-white rounded-[40px] border border-slate-200 soft-shadow overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="bg-slate-50/30 text-[10px] text-slate-400 font-black uppercase tracking-[0.2em] border-b border-slate-200">
                <th className="px-10 py-7 min-w-[240px]">Academy Name</th>
                {VISIT_KEYS.map(key => (
                  <th key={key} className="px-6 py-7">{key}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredSchools.map((school) => (
                <tr key={school} className="group hover:bg-[#fafbff] transition-colors">
                  <td className="px-10 py-8">
                    <div className="font-extrabold text-slate-700 text-sm group-hover:text-indigo-600 transition-colors">{school}</div>
                    <div className="text-[9px] text-slate-300 font-black uppercase tracking-widest mt-0.5">Primary Target Hub</div>
                  </td>
                  {VISIT_KEYS.map(key => (
                    <td key={key} className="px-6 py-8">
                      <input 
                        type="date"
                        disabled={!canEdit}
                        value={plans[school]?.visits[key] || ''}
                        onChange={(e) => onUpdate(school, key, e.target.value)}
                        className={`bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-[11px] font-bold text-slate-600 outline-none focus:ring-4 focus:ring-indigo-50 focus:bg-white transition-all w-full ${!canEdit ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
      <div className="bg-[#f0fffb] border border-teal-200 p-8 rounded-[35px] flex items-center justify-between shadow-sm">
        <div className="flex items-center space-x-6">
          <div className="w-14 h-14 rounded-2xl bg-white flex items-center justify-center text-2xl shadow-sm border border-teal-100">🗓️</div>
          <div>
            <h4 className="text-teal-800 font-black text-lg">Operational Readiness</h4>
            <p className="text-teal-600/70 text-xs font-bold uppercase tracking-widest mt-1">Session {selectedYear} chronological strategy review.</p>
          </div>
        </div>
        <div className="flex space-x-4">
          <button 
            onClick={handleDownloadPDF}
            className="bg-white hover:bg-slate-50 text-indigo-600 px-8 py-4 rounded-2xl text-[10px] font-black tracking-widest uppercase transition-all shadow-md border border-indigo-200 flex items-center"
          >
            <span className="mr-2">📥</span> Download PDF Schedule
          </button>
          <button className="bg-teal-600 hover:bg-teal-700 text-white px-10 py-4 rounded-2xl text-[10px] font-black tracking-widest uppercase transition-all shadow-xl shadow-teal-100 border border-teal-700">
            Sync with EO Calendar
          </button>
        </div>
      </div>

      <div className="bg-white rounded-[40px] border border-slate-200 soft-shadow p-10 mt-10">
        <h3 className="text-xl font-black text-slate-800 mb-8">Chronological Preview ({selectedYear})</h3>
        {Object.keys(chronologicalVisits).length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(Object.entries(chronologicalVisits) as [string, VisitInfo[]][]).map(([month, visits]) => (
              <div key={month} className="p-6 rounded-3xl border border-slate-100 bg-slate-50/50">
                <h4 className="text-[10px] font-black text-indigo-500 uppercase tracking-widest mb-4 border-b border-indigo-100 pb-2">{month}</h4>
                <div className="space-y-4">
                  {visits.map((v, i) => (
                    <div key={i} className="flex flex-col">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-black text-slate-700">{new Date(v.date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}</span>
                        <span className="text-[8px] font-black text-indigo-400 bg-white border border-indigo-50 px-2 py-1 rounded-lg uppercase">{v.visitNum}</span>
                      </div>
                      <span className="text-[11px] font-bold text-slate-500 mt-1">{v.school}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 border-2 border-dashed border-slate-100 rounded-[30px]">
            <p className="text-slate-300 font-black text-xs uppercase tracking-widest">No dates entered for session {selectedYear}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default VisitPlanComponent;
