
import React, { useState, useMemo, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { SchoolAudit, AuditRecord, User, FlagStatus } from '../types.ts';
import { KPIS, CATEGORIES } from '../constants.ts';

interface FieldAuditProps {
  audits: Record<string, SchoolAudit>;
  onUpdate: (schoolName: string, visitId: string, kpiId: number, record: AuditRecord) => void;
  user: User;
}

const VISITS = ['1st Visit', '2nd Visit', '3rd Visit', '4th Visit'];

const FieldAudit: React.FC<FieldAuditProps> = ({ audits, onUpdate, user }) => {
  const { schoolName } = useParams<{ schoolName: string }>();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState(CATEGORIES[0].toUpperCase());
  const [selectedVisit, setSelectedVisit] = useState('1st Visit');
  const [selectedKpiId, setSelectedKpiId] = useState<number | null>(null);
  const [showConsolidated, setShowConsolidated] = useState(false);

  const school = useMemo(() => schoolName ? audits[schoolName] : null, [schoolName, audits]);

  if (!school) return <div>School not found</div>;

  const categories = CATEGORIES.map(c => c.toUpperCase());
  const filteredKpis = KPIS.filter(k => k.category.toUpperCase() === activeTab);

  const currentVisitRecords = school.visitRecords[selectedVisit] || {};
  const completionPercent = Math.round((Object.keys(currentVisitRecords).length / KPIS.length) * 100);
  
  const flaggedCount = useMemo(() => {
    let count = 0;
    (Object.values(currentVisitRecords) as AuditRecord[]).forEach(r => {
      const compliance = r.evidenceSubmitted === 'Yes' ? 100 : 0;
      const ratingScore = (r.rating / 5) * 100;
      const targetKpi = KPIS.find(k => k.id === r.kpiId);
      const targetNum = parseFloat(targetKpi?.target.replace(/[^0-9.]/g, '') || '100') || 100;
      const achievementRatio = (parseFloat(r.actual.replace(/[^0-9.]/g, '')) / targetNum) * 100;
      const performance = (ratingScore * 0.5) + (Math.min(achievementRatio, 110) * 0.5);
      const pulse = (compliance * 0.4) + (performance * 0.6);
      
      if (r.kpiId === 24 && r.evidenceSubmitted === 'No') count++;
      else if (r.kpiId === 34 && (r.unresolvedDays || 0) > 5) count++;
      else if (pulse < 75) count++;
    });
    return count;
  }, [currentVisitRecords]);

  return (
    <div className="space-y-6 animate-in slide-in-from-right-4 duration-700 max-w-7xl mx-auto pb-20">
      <div className="bg-rose-50/50 border border-rose-200 p-4 rounded-2xl flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-full bg-rose-100 flex items-center justify-center text-rose-500 border border-rose-200">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </div>
          <div className="flex flex-col">
            <span className="text-[10px] font-black uppercase tracking-widest text-rose-600">Audit SLA Tracking</span>
            <span className="text-[9px] text-rose-400 font-bold uppercase mt-0.5 italic">Visit Report (D+7) | Action Plan (D+10)</span>
          </div>
        </div>
        <div className="text-[10px] font-black text-rose-300">Cycle: Quarterly Execution</div>
      </div>

      <div className="flex justify-between items-start pt-4">
        <div>
          <h2 className="text-3xl font-black text-slate-800 tracking-tight">Institutional Pulse Audit</h2>
          <p className="text-sm text-slate-400 font-medium italic mt-1">{schoolName} • Operational Excellence Review</p>
        </div>
        <div className="flex items-center space-x-4">
          <button 
            onClick={() => setShowConsolidated(true)}
            className="bg-[#00875A] hover:bg-[#006644] text-white px-8 py-3.5 rounded-xl text-[11px] font-black tracking-widest uppercase shadow-lg shadow-emerald-100 transition-all flex items-center border border-emerald-600"
          >
            Regional Consolidation
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-6 rounded-[25px] border border-slate-200 soft-shadow flex flex-col justify-center">
          <div className="flex justify-between items-center mb-3">
            <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Audit Progress Index</span>
            <span className="text-xs font-black text-indigo-600">{completionPercent}%</span>
          </div>
          <div className="w-full bg-slate-100 border border-slate-200 h-2.5 rounded-full overflow-hidden">
            <div className="bg-indigo-400 h-full transition-all duration-500" style={{ width: `${completionPercent}%` }} />
          </div>
        </div>
        <div className="bg-rose-50/30 p-6 rounded-[25px] border border-rose-200 soft-shadow flex items-center justify-between">
          <div>
            <span className="text-[9px] font-black text-rose-400 uppercase tracking-widest">Mandatory Critical Gaps</span>
            <div className="text-2xl font-black text-rose-600 mt-1">{flaggedCount}</div>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-rose-100 border border-rose-200 flex items-center justify-center text-rose-500 font-black text-xs">
             KPI
          </div>
        </div>
      </div>

      <div className="bg-slate-100/50 p-2 rounded-[25px] border border-slate-200 flex items-center overflow-x-auto no-scrollbar">
        <div className="px-6 py-2 text-[9px] font-black text-slate-400 uppercase tracking-widest shrink-0">Visit:</div>
        <div className="flex space-x-2">
          {VISITS.map(visit => (
            <button
              key={visit}
              onClick={() => setSelectedVisit(visit)}
              className={`px-5 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border shrink-0 ${
                selectedVisit === visit ? 'bg-white text-indigo-600 shadow-sm border-indigo-200' : 'text-slate-400 border-transparent hover:text-slate-600'
              }`}
            >
              {visit}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white p-2 rounded-[25px] border border-slate-200 soft-shadow flex space-x-2 overflow-x-auto custom-scrollbar no-scrollbar">
        {categories.map(cat => (
          <button
            key={cat}
            onClick={() => setActiveTab(cat)}
            className={`px-6 py-3.5 rounded-[18px] text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap border ${
              activeTab === cat ? 'bg-indigo-600 text-white border-indigo-700 shadow-lg shadow-indigo-100' : 'text-slate-400 border-transparent hover:bg-slate-50'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filteredKpis.map(kpi => {
          const record = currentVisitRecords[kpi.id];
          return (
            <div 
              key={kpi.id} 
              onClick={() => setSelectedKpiId(kpi.id)}
              className="bg-white p-4 pr-10 rounded-[25px] border border-slate-200 soft-shadow hover:shadow-xl hover:scale-[1.005] transition-all cursor-pointer flex items-center group"
            >
              <div className="w-14 shrink-0 flex justify-center">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xs font-black border transition-colors ${
                  [11, 24, 25, 27, 41].includes(kpi.id) ? 'bg-amber-100 border-amber-200 text-amber-700' : 'bg-slate-50 border-slate-200 text-slate-400 group-hover:bg-indigo-50 group-hover:text-indigo-400 group-hover:border-indigo-100'
                }`}>
                  {kpi.id}
                </div>
              </div>
              <div className="flex-1 px-4 min-w-[250px]">
                <div className="flex items-center space-x-3">
                  <h4 className="font-extrabold text-slate-700 text-sm leading-tight group-hover:text-indigo-600 transition-colors">
                    {kpi.responsibility}
                  </h4>
                  {record?.attachment && (
                    <span className="text-slate-300 hover:text-indigo-400 transition-colors" title={record.attachment.name}>
                      <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" /></svg>
                    </span>
                  )}
                </div>
                <div className="flex items-center space-x-2 mt-0.5">
                  <div className={`w-1 h-1 rounded-full ${[11, 24, 25, 27, 41].includes(kpi.id) ? 'bg-amber-400' : 'bg-indigo-300'}`}></div>
                  <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">
                    {[11, 24, 25, 27, 41].includes(kpi.id) ? 'Mandatory Weight' : 'Standard Metric'}
                  </span>
                </div>
              </div>
              <div className="w-32 shrink-0 text-center px-2">
                <div className="text-[8px] font-black text-slate-300 uppercase tracking-widest mb-1">Evidence</div>
                <div className={`h-10 rounded-xl border flex items-center justify-center text-[10px] font-black transition-all ${
                  record?.evidenceSubmitted === 'Yes' ? 'bg-teal-50 border-teal-200 text-teal-600' : 'bg-slate-50 border-slate-200 text-slate-300'
                }`}>
                  {record?.evidenceSubmitted || '—'}
                </div>
              </div>
              <div className="w-32 shrink-0 text-center px-2">
                <div className="text-[8px] font-black text-slate-300 uppercase tracking-widest mb-1">Actual</div>
                <div className="text-[10px] font-bold text-slate-600 truncate">{record?.actual || '—'}</div>
              </div>
              <div className="w-40 shrink-0 flex justify-end">
                <div className={`px-6 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest border transition-all ${
                  !record ? 'bg-slate-50 border-slate-200 text-slate-400' :
                  record.status === 'green' ? 'bg-teal-50 border-teal-200 text-teal-600' :
                  record.status === 'yellow' ? 'bg-amber-50 border-amber-200 text-amber-600' :
                  'bg-rose-50 border-rose-200 text-rose-600'
                }`}>
                  {record ? record.status.toUpperCase() : 'Not Audited'}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {selectedKpiId !== null && (
        <KPIEntryModal 
          kpi={KPIS.find(k => k.id === selectedKpiId)!}
          existingRecord={currentVisitRecords[selectedKpiId]}
          onSave={(record) => {
            onUpdate(schoolName!, selectedVisit, selectedKpiId, record);
            setSelectedKpiId(null);
          }}
          onClose={() => setSelectedKpiId(null)}
        />
      )}

      {showConsolidated && (
        <ConsolidatedFindingsModal 
          school={school} 
          onClose={() => setShowConsolidated(false)} 
        />
      )}
    </div>
  );
};

interface ConsolidatedFindingsModalProps {
  school: SchoolAudit;
  onClose: () => void;
}

const ConsolidatedFindingsModal: React.FC<ConsolidatedFindingsModalProps> = ({ school, onClose }) => {
  const summary = useMemo(() => {
    let redFlags = 0;
    let totalPulse = 0;
    let count = 0;

    Object.values(school.visitRecords).forEach(visit => {
      Object.values(visit).forEach(r => {
        const record = r as AuditRecord;
        const compliance = record.evidenceSubmitted === 'Yes' ? 100 : 0;
        const ratingScore = (record.rating / 5) * 100;
        const targetKpi = KPIS.find(k => k.id === record.kpiId);
        const targetNum = parseFloat(targetKpi?.target.replace(/[^0-9.]/g, '') || '100') || 100;
        const achievementRatio = (parseFloat(record.actual.replace(/[^0-9.]/g, '')) / targetNum) * 100;
        const performance = (ratingScore * 0.5) + (Math.min(achievementRatio, 110) * 0.5);
        const pulse = (compliance * 0.4) + (performance * 0.6);
        
        totalPulse += pulse;
        count++;

        if (record.kpiId === 24 && record.evidenceSubmitted === 'No') redFlags++;
        else if (record.kpiId === 34 && (record.unresolvedDays || 0) > 5) redFlags++;
        else if (pulse < 75) redFlags++;
      });
    });

    return {
      avgPulse: count > 0 ? (totalPulse / count).toFixed(1) : '0',
      redFlags,
      totalEntries: count
    };
  }, [school]);

  return (
    <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-[60] flex items-center justify-center p-6">
      <div className="bg-white rounded-[40px] w-full max-w-4xl shadow-2xl overflow-hidden border border-slate-200">
        <div className="p-8 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
          <div>
            <h3 className="text-2xl font-black text-slate-800 tracking-tight">Consolidated Findings</h3>
            <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mt-1">{school.schoolName} • Regional Report</p>
          </div>
          <button onClick={onClose} className="w-12 h-12 rounded-full hover:bg-slate-200 flex items-center justify-center text-slate-400 transition-colors">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        
        <div className="p-10">
          <div className="grid grid-cols-3 gap-8 mb-12">
            <div className="bg-indigo-50 p-8 rounded-[30px] border border-indigo-100">
              <span className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Aggregate Pulse</span>
              <div className="text-4xl font-black text-indigo-600 mt-2">{summary.avgPulse}%</div>
            </div>
            <div className="bg-rose-50 p-8 rounded-[30px] border border-rose-100">
              <span className="text-[10px] font-black text-rose-400 uppercase tracking-widest">Total Red Flags</span>
              <div className="text-4xl font-black text-rose-600 mt-2">{summary.redFlags}</div>
            </div>
            <div className="bg-teal-50 p-8 rounded-[30px] border border-teal-100">
              <span className="text-[10px] font-black text-teal-400 uppercase tracking-widest">KPIs Audited</span>
              <div className="text-4xl font-black text-teal-600 mt-2">{summary.totalEntries}</div>
            </div>
          </div>

          <div className="space-y-4 max-h-[40vh] overflow-y-auto pr-4 custom-scrollbar">
            {Object.entries(school.visitRecords).map(([visitId, records]) => {
              const visitRecords = Object.values(records) as AuditRecord[];
              if (visitRecords.length === 0) return null;
              return (
                <div key={visitId} className="border border-slate-100 rounded-3xl p-6 bg-slate-50/30">
                  <h4 className="font-black text-slate-700 text-xs uppercase tracking-widest mb-4 border-b border-slate-100 pb-2">{visitId} Highlights</h4>
                  <div className="grid grid-cols-1 gap-3">
                    {visitRecords.filter(r => r.status === 'red' || r.status === 'yellow').map(r => {
                      const kpi = KPIS.find(k => k.id === r.kpiId);
                      return (
                        <div key={r.kpiId} className="flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-100 shadow-sm">
                          <div className="flex items-center space-x-4">
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-[10px] font-black ${r.status === 'red' ? 'bg-rose-100 text-rose-600' : 'bg-amber-100 text-amber-600'}`}>
                              {r.kpiId}
                            </div>
                            <span className="text-xs font-bold text-slate-700">{kpi?.responsibility}</span>
                          </div>
                          <span className={`text-[9px] font-black uppercase px-3 py-1 rounded-full border ${r.status === 'red' ? 'bg-rose-50 border-rose-100 text-rose-500' : 'bg-amber-50 border-amber-100 text-amber-500'}`}>
                            {r.status}
                          </span>
                        </div>
                      );
                    })}
                    {visitRecords.filter(r => r.status === 'red' || r.status === 'yellow').length === 0 && (
                      <p className="text-[10px] font-black text-slate-300 uppercase italic">No critical findings for this visit.</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="p-8 border-t border-slate-100 bg-slate-50/50 flex justify-end">
          <button 
            onClick={onClose}
            className="px-10 py-4 bg-slate-800 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-900 transition-colors"
          >
            Close Report
          </button>
        </div>
      </div>
    </div>
  );
};

interface ModalProps {
  kpi: any;
  existingRecord?: AuditRecord;
  onSave: (record: AuditRecord) => void;
  onClose: () => void;
}

const KPIEntryModal: React.FC<ModalProps> = ({ kpi, existingRecord, onSave, onClose }) => {
  const [actual, setActual] = useState(existingRecord?.actual || '');
  const [rating, setRating] = useState(existingRecord?.rating || 0);
  const [findings, setFindings] = useState(existingRecord?.findings || '');
  const [actions, setActions] = useState(existingRecord?.actions || '');
  const [evidence, setEvidence] = useState<'Yes' | 'No'>(existingRecord?.evidenceSubmitted || 'No');
  const [unresolvedDays, setUnresolvedDays] = useState(existingRecord?.unresolvedDays || 0);
  const [attachment, setAttachment] = useState<AuditRecord['attachment']>(existingRecord?.attachment);
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setAttachment({
          name: file.name,
          type: file.type,
          data: reader.result as string
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = () => {
    const compliance = evidence === 'Yes' ? 100 : 0;
    const ratingScore = (rating / 5) * 100;
    const targetNum = parseFloat(kpi.target.replace(/[^0-9.]/g, '') || '100') || 100;
    const actualNum = parseFloat(actual.replace(/[^0-9.]/g, '')) || 0;
    const achievementRatio = (actualNum / targetNum) * 100;
    const performance = (ratingScore * 0.5) + (Math.min(achievementRatio, 110) * 0.5);
    const pulse = (compliance * 0.4) + (performance * 0.6);

    let status: FlagStatus = 'green';
    if (kpi.id === 24 && evidence === 'No') status = 'red';
    else if (kpi.id === 34 && unresolvedDays > 5) status = 'red';
    else if (pulse < 75) status = 'red';
    else if (pulse < 90) status = 'yellow';

    onSave({
      kpiId: kpi.id,
      actual,
      rating,
      findings,
      actions,
      timeline: 'Standard SLA',
      status,
      evidenceSubmitted: evidence,
      unresolvedDays: kpi.id === 34 ? unresolvedDays : undefined,
      attachment
    });
  };

  return (
    <div className="fixed inset-0 bg-indigo-900/10 backdrop-blur-md z-50 flex items-center justify-center p-6">
      <div className="bg-white rounded-[40px] w-full max-w-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-300 border border-slate-200">
        <div className="p-8 border-b border-slate-200 flex justify-between items-center bg-slate-50/30">
          <div className="flex items-center space-x-5">
             <div className="w-14 h-14 rounded-[20px] bg-indigo-600 flex items-center justify-center text-white text-xl font-black shadow-lg border border-indigo-700">
               {kpi.id}
             </div>
             <div>
               <h3 className="text-xl font-black text-slate-800 tracking-tight">{kpi.responsibility}</h3>
               <p className="text-[9px] font-black text-indigo-400 uppercase tracking-[0.3em] mt-0.5">{kpi.category}</p>
             </div>
          </div>
          <button onClick={onClose} className="w-10 h-10 rounded-full hover:bg-slate-100 flex items-center justify-center text-slate-300">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="p-8 space-y-8 overflow-y-auto max-h-[65vh] custom-scrollbar">
          <div className="grid grid-cols-2 gap-8">
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Evidence Submitted?</label>
              <select 
                value={evidence}
                onChange={(e) => setEvidence(e.target.value as 'Yes' | 'No')}
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm font-bold text-slate-800 focus:ring-4 focus:ring-indigo-50 focus:bg-white outline-none transition-all"
              >
                <option value="Yes">Yes (Compliant)</option>
                <option value="No">No (Non-Compliant)</option>
              </select>
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Target vs Actual</label>
              <input 
                type="text" 
                value={actual}
                onChange={(e) => setActual(e.target.value)}
                placeholder={`Target: ${kpi.target}`} 
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm font-bold text-slate-800 focus:ring-4 focus:ring-indigo-50 outline-none transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-8">
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Quality Rating (1-5)</label>
              <div className="flex space-x-2">
                {[1, 2, 3, 4, 5].map(num => (
                  <button
                    key={num}
                    onClick={() => setRating(num)}
                    className={`flex-1 h-12 rounded-xl text-[11px] font-black transition-all border ${
                      rating === num ? 'bg-indigo-600 text-white border-indigo-700' : 'bg-slate-50 text-slate-300 border-slate-100'
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Attachments (Evidence)</label>
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept=".doc,.docx,.pdf,.xls,.xlsx,image/*" 
                onChange={handleFileChange}
              />
              <button 
                onClick={() => fileInputRef.current?.click()}
                className={`w-full h-12 rounded-xl border flex items-center justify-center space-x-2 transition-all ${
                  attachment ? 'bg-indigo-50 border-indigo-200 text-indigo-600' : 'bg-slate-50 border-dashed border-slate-300 text-slate-400 hover:border-indigo-400'
                }`}
              >
                {attachment ? (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" /></svg>
                    <span className="text-[10px] font-black uppercase truncate max-w-[120px]">{attachment.name}</span>
                    <span onClick={(e) => { e.stopPropagation(); setAttachment(undefined); }} className="ml-2 hover:text-rose-500">✕</span>
                  </>
                ) : (
                  <>
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" /></svg>
                    <span className="text-[10px] font-black uppercase">Attach Document</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {kpi.id === 34 && (
            <div>
              <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Unresolved Days</label>
              <input 
                type="number"
                value={unresolvedDays}
                onChange={(e) => setUnresolvedDays(parseInt(e.target.value) || 0)}
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-4 text-sm font-bold text-slate-800 focus:ring-4 focus:ring-indigo-50 outline-none transition-all"
              />
            </div>
          )}

          <div>
             <label className="block text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] mb-3">Observations & Findings</label>
             <textarea 
               value={findings}
               onChange={(e) => setFindings(e.target.value)}
               rows={3}
               placeholder="Detailed evidence summary..."
               className="w-full bg-slate-50 border border-slate-200 rounded-3xl p-5 text-sm font-medium text-slate-700 outline-none transition-all focus:ring-4 focus:ring-indigo-50 focus:bg-white"
             />
          </div>
        </div>

        <div className="p-8 bg-slate-50 border-t border-slate-200 flex space-x-4">
          <button 
            onClick={handleSubmit}
            className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white py-4 rounded-2xl font-black uppercase tracking-[0.2em] text-[10px] shadow-xl shadow-indigo-100 transition-all border border-indigo-700"
          >
            Authenticate & Store Record
          </button>
        </div>
      </div>
    </div>
  );
};

export default FieldAudit;
