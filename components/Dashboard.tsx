
import React, { useState, useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, LabelList } from 'recharts';
import { SchoolAudit, ThresholdBreach, User, FlagStatus, AuditRecord } from '../types.ts';
import { SCHOOLS, KPIS } from '../constants.ts';

interface DashboardProps {
  audits: Record<string, SchoolAudit>;
  user: User;
  selectedYear: string;
  onYearChange: (year: string) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ audits, user, selectedYear, onYearChange }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState('All Locations');

  const ACADEMIC_YEARS = ['2024-25', '2025-26', '2026-27', '2027-28'];

  /**
   * Weighted Pulse Formula:
   * (Compliance * 0.4) + (Performance * 0.6)
   * where Performance = (Rating/5 * 100) * 0.5 + (AchievementRatio) * 0.5
   */
  const calculatePulse = (record: AuditRecord) => {
    const compliance = record.evidenceSubmitted === 'Yes' ? 100 : 0;
    const ratingScore = (record.rating / 5) * 100;
    
    const actualNum = parseFloat(record.actual.replace(/[^0-9.]/g, '')) || 0;
    const targetKpi = KPIS.find(k => k.id === record.kpiId);
    const targetNum = parseFloat(targetKpi?.target.replace(/[^0-9.]/g, '') || '100') || 100;
    const achievementRatio = (actualNum / targetNum) * 100;

    const performance = (ratingScore * 0.5) + (Math.min(achievementRatio, 110) * 0.5);

    return (compliance * 0.4) + (performance * 0.6);
  };

  const getFlagStatus = (pulse: number, record: AuditRecord): FlagStatus => {
    if (record.kpiId === 24 && record.evidenceSubmitted === 'No') return 'red';
    if (record.kpiId === 34 && (record.unresolvedDays || 0) > 5) return 'red';
    
    if (pulse < 75) return 'red';
    if (pulse < 90) return 'yellow';
    return 'green';
  };

  const metrics = useMemo(() => {
    let totalPulseSum = 0;
    let totalComplianceSum = 0;
    let totalPerformanceSum = 0;
    let count = 0;
    let redFlags = 0;

    const auditList = Object.values(audits) as SchoolAudit[];
    auditList.forEach(school => {
      Object.values(school.visitRecords).forEach(visit => {
        const records = Object.values(visit) as AuditRecord[];
        records.forEach(r => {
          const pulse = calculatePulse(r);
          const compliance = r.evidenceSubmitted === 'Yes' ? 100 : 0;
          
          const ratingScore = (r.rating / 5) * 100;
          const targetKpi = KPIS.find(k => k.id === r.kpiId);
          const targetNum = parseFloat(targetKpi?.target.replace(/[^0-9.]/g, '') || '100') || 100;
          const achievementRatio = (parseFloat(r.actual.replace(/[^0-9.]/g, '')) / targetNum) * 100;
          const performance = (ratingScore * 0.5) + (Math.min(achievementRatio, 110) * 0.5);

          totalPulseSum += pulse;
          totalComplianceSum += compliance;
          totalPerformanceSum += performance;
          count++;

          if (getFlagStatus(pulse, r) === 'red') redFlags++;
        });
      });
    });

    const avgCompliance = count > 0 ? (totalComplianceSum / count) : 0;
    const avgPerformance = count > 0 ? (totalPerformanceSum / count) : 0;
    const avgPulse = count > 0 ? (totalPulseSum / count) : 0;

    return {
      compliance: avgCompliance.toFixed(1),
      performance: avgPerformance.toFixed(1),
      pulse: avgPulse.toFixed(1),
      alerts: redFlags
    };
  }, [audits]);

  const stats = [
    { label: 'Institutions', value: SCHOOLS.length, color: 'text-indigo-600', bg: 'bg-[#f3f0ff]', icon: '🌎', border: 'border-indigo-200' },
    { label: 'Compliance Index', value: `${metrics.compliance}%`, color: 'text-teal-600', bg: 'bg-[#f0fffb]', icon: '🎓', border: 'border-teal-200' },
    { label: 'Critical Alerts', value: metrics.alerts, color: 'text-orange-600', bg: 'bg-[#fff5ed]', icon: '🔔', border: 'border-orange-200' },
    { label: 'Weighted Pulse', value: `${metrics.pulse}%`, color: 'text-rose-600', bg: 'bg-[#fff0f3]', icon: '📈', border: 'border-rose-200' },
  ];

  const getRegion = (school: string) => 
    school.includes('Amritsar') || school.includes('Dasuya') || school.includes('Jalandhar') || school.includes('Ferozepur') 
      ? 'North Region' 
      : 'Central Region';

  const locations = ['All Locations', 'North Region', 'Central Region'];

  // All 24 schools always populated, search only filters
  const chartSchools = useMemo(() => {
    return SCHOOLS.map(s => {
      const schoolAudit = audits[s] as SchoolAudit;
      let pulseSum = 0;
      let count = 0;
      
      if (schoolAudit) {
        Object.values(schoolAudit.visitRecords).forEach(visit => {
          Object.values(visit).forEach(r => {
            pulseSum += calculatePulse(r as AuditRecord);
            count++;
          });
        });
      }

      return {
        name: s.replace('DA ', '').replace('DV ', ''),
        fullName: s,
        value: count > 0 ? parseFloat((pulseSum / count).toFixed(1)) : 0,
        region: getRegion(s)
      };
    });
  }, [audits]);

  const filteredBarData = useMemo(() => {
    return chartSchools
      .filter(d => {
        const matchesSearch = d.fullName.toLowerCase().includes(searchQuery.toLowerCase());
        const matchesLocation = locationFilter === 'All Locations' || d.region === locationFilter;
        return matchesSearch && matchesLocation;
      })
      .sort((a, b) => a.value - b.value);
  }, [chartSchools, searchQuery, locationFilter]);

  const dynamicBreaches = useMemo(() => {
    const breaches: ThresholdBreach[] = [];
    (Object.values(audits) as SchoolAudit[]).forEach(school => {
      Object.values(school.visitRecords).forEach(visit => {
        (Object.values(visit) as AuditRecord[]).forEach(r => {
          const pulse = calculatePulse(r);
          const status = getFlagStatus(pulse, r);
          if (status === 'red') {
            const kpi = KPIS.find(k => k.id === r.kpiId);
            breaches.push({
              schoolName: school.schoolName,
              region: getRegion(school.schoolName),
              metric: `${kpi?.responsibility.toUpperCase() || 'UNKNOWN'}`,
              score: `${pulse.toFixed(1)}% Pulse`,
              status: 'red',
              date: "Active"
            });
          }
        });
      });
    });
    return breaches.filter(b => {
      const matchesSearch = b.schoolName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesLocation = locationFilter === 'All Locations' || b.region === locationFilter;
      return matchesSearch && matchesLocation;
    }).slice(0, 5);
  }, [audits, searchQuery, locationFilter]);

  return (
    <div className="space-y-10 animate-in fade-in slide-in-from-bottom-2 duration-700">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-6">
        <div>
          <h2 className="text-3xl font-extrabold text-slate-800 tracking-tight">Executive Dashboard</h2>
          <p className="text-slate-400 mt-1 font-medium text-sm italic">Institutional Pulse for Session {selectedYear}</p>
        </div>
        
        <div className="flex flex-wrap gap-3 w-full md:w-auto">
          <div className="relative flex-1 md:w-56">
             <select 
              value={selectedYear}
              onChange={(e) => onYearChange(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-2xl px-4 py-3 text-[10px] font-black uppercase tracking-widest text-indigo-600 outline-none focus:ring-4 focus:ring-indigo-50 transition-all soft-shadow appearance-none cursor-pointer pr-10 relative"
              style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'%236366f1\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'2\' d=\'M19 9l-7 7-7-7\' /%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1rem center', backgroundSize: '1rem' }}
            >
              {ACADEMIC_YEARS.map(year => <option key={year} value={year}>Academic Year {year}</option>)}
            </select>
          </div>
          <div className="relative flex-1 md:w-64">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" /></svg>
            </span>
            <input 
              type="text" 
              placeholder="Search schools..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-2xl py-3 pl-10 pr-4 text-sm font-medium text-slate-700 outline-none focus:ring-4 focus:ring-indigo-50 transition-all soft-shadow"
            />
          </div>
          <select 
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            className="bg-white border border-slate-200 rounded-2xl px-4 py-3 text-sm font-bold text-slate-500 outline-none focus:ring-4 focus:ring-indigo-50 transition-all soft-shadow appearance-none cursor-pointer pr-10 relative"
            style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'%23cbd5e1\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'2\' d=\'M19 9l-7 7-7-7\' /%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 1rem center', backgroundSize: '1rem' }}
          >
            {locations.map(loc => <option key={loc} value={loc}>{loc}</option>)}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((card, i) => (
          <div key={i} className={`${card.bg} p-7 rounded-[30px] border ${card.border} soft-shadow flex flex-col justify-between h-40 group transition-all hover:-translate-y-1`}>
            <div className="flex justify-between items-start">
              <span className="text-[11px] font-extrabold text-slate-500/70 uppercase tracking-widest">{card.label}</span>
              <span className="text-2xl drop-shadow-sm transition-transform group-hover:scale-125 duration-300">{card.icon}</span>
            </div>
            <span className={`text-4xl font-black ${card.color}`}>{card.value}</span>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-10 rounded-[35px] border border-slate-200 soft-shadow">
          <div className="flex items-center justify-between mb-10">
            <h3 className="text-xl font-extrabold text-slate-800 tracking-tight">Critical Thresholds</h3>
            <span className="px-3 py-1 bg-rose-50 border border-rose-200 text-rose-500 text-[9px] font-black uppercase rounded-full">Automated Flag Logic</span>
          </div>
          
          <div className="space-y-6">
            {dynamicBreaches.length > 0 ? dynamicBreaches.map((b, i) => (
              <div key={i} className="flex items-center justify-between group">
                <div className="flex items-center space-x-4">
                  <div className={`w-12 h-12 rounded-2xl flex items-center justify-center font-bold text-sm border bg-rose-100 border-rose-200 text-rose-600`}>
                    {b.schoolName[3]}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="font-bold text-slate-800 text-sm group-hover:text-indigo-600 transition-colors truncate">{b.schoolName}</div>
                    <div className="text-[10px] font-bold text-slate-400 uppercase">{b.region}</div>
                  </div>
                </div>
                <div className="flex items-center space-x-3 shrink-0">
                  <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-tighter border bg-rose-50 border-rose-100 text-rose-500`}>
                    {b.metric}
                  </span>
                  <span className="text-[11px] font-black text-rose-600">{b.score}</span>
                </div>
              </div>
            )) : (
              <div className="py-10 text-center border-2 border-dashed border-slate-100 rounded-3xl">
                <span className="text-4xl">✨</span>
                <p className="mt-4 text-[10px] font-black text-slate-300 uppercase tracking-widest">No Critical Red Flags</p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white p-10 rounded-[35px] border border-slate-200 soft-shadow">
          <div className="flex items-center justify-between mb-10">
            <h3 className="text-xl font-extrabold text-slate-800 tracking-tight">Institutional Pulse (%)</h3>
            <div className="flex space-x-1">
              <div className="w-1.5 h-1.5 rounded-full bg-indigo-200"></div>
              <div className="w-1.5 h-1.5 rounded-full bg-indigo-400"></div>
              <div className="w-1.5 h-1.5 rounded-full bg-indigo-600"></div>
            </div>
          </div>
          
          <div className="h-[700px] w-full overflow-y-auto no-scrollbar">
            {filteredBarData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={filteredBarData} layout="vertical" margin={{ left: 20, right: 40, top: 10, bottom: 10 }}>
                  <XAxis type="number" domain={[0, 110]} hide />
                  <YAxis 
                    dataKey="name" 
                    type="category" 
                    axisLine={false} 
                    tickLine={false} 
                    width={100} 
                    style={{ fontSize: '9px', fontWeight: '800', fill: '#94a3b8' }} 
                  />
                  <Tooltip 
                    cursor={{ fill: '#f8fafc', radius: 10 }}
                    contentStyle={{ borderRadius: '20px', border: '1px solid #e2e8f0', boxShadow: '0 10px 20px rgba(0,0,0,0.05)', padding: '15px' }}
                    formatter={(value: any) => [`${value}%`, 'Pulse']}
                  />
                  <Bar dataKey="value" radius={[0, 10, 10, 0]} barSize={16}>
                    {filteredBarData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.value === 0 ? '#f1f5f9' : entry.value < 75 ? '#fda4af' : entry.value < 90 ? '#fbbf24' : '#a5b4fc'} />
                    ))}
                    <LabelList 
                      dataKey="value" 
                      position="right" 
                      formatter={(val: number) => `${val}%`} 
                      style={{ fontSize: '9px', fontWeight: '900', fill: '#64748b' }} 
                      offset={10}
                    />
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full flex flex-col items-center justify-center border-2 border-dashed border-slate-100 rounded-3xl">
                <span className="text-4xl grayscale opacity-20">📊</span>
                <p className="mt-4 text-[10px] font-black text-slate-300 uppercase tracking-widest">No Schools Match Criteria</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
