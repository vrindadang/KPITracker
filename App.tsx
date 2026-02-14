
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar.tsx';
import Header from './components/Header.tsx';
import Dashboard from './components/Dashboard.tsx';
import AuditRegistry from './components/AuditRegistry.tsx';
import FieldAudit from './components/FieldAudit.tsx';
import VisitPlanComponent from './components/VisitPlan.tsx';
import LoginScreen from './components/LoginScreen.tsx';
import { User, SchoolAudit, AuditRecord, VisitPlan, FlagStatus, Notification, Role } from './types.ts';
import { SCHOOLS, KPIS } from './constants.ts';
import { supabase } from './lib/supabase.ts';

const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [selectedYear, setSelectedYear] = useState('2025-26');
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  
  const [audits, setAudits] = useState<Record<string, SchoolAudit>>(() => {
    const initial: Record<string, SchoolAudit> = {};
    SCHOOLS.forEach(school => {
      initial[school] = {
        schoolName: school,
        region: school.includes('Amritsar') || school.includes('Dasuya') || school.includes('Jalandhar') || school.includes('Ferozepur') ? 'NORTH REGION' : 'CENTRAL REGION',
        lastAuditDate: '2024-03-05',
        visitRecords: { '1st Visit': {}, '2nd Visit': {}, '3rd Visit': {}, '4th Visit': {} }
      };
    });
    return initial;
  });

  const [visitPlans, setVisitPlans] = useState<Record<string, VisitPlan>>(() => {
    const initial: Record<string, VisitPlan> = {};
    SCHOOLS.forEach(school => {
      initial[school] = {
        schoolName: school,
        visits: { '1st Visit': '', '2nd Visit': '', '3rd Visit': '', '4th Visit': '' }
      };
    });
    return initial;
  });

  // Data Fetching Logic
  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true);
        // 1. Fetch Audit Records
        const { data: auditData, error: auditError } = await supabase
          .from('audit_records')
          .select('*');
        
        if (!auditError && auditData) {
          setAudits(prev => {
            const updated = { ...prev };
            auditData.forEach(row => {
              if (updated[row.school_name]) {
                updated[row.school_name].visitRecords[row.visit_id][row.kpi_id] = {
                  kpiId: row.kpi_id,
                  actual: row.actual,
                  rating: row.rating,
                  findings: row.findings,
                  actions: row.actions,
                  timeline: row.timeline,
                  status: row.status as FlagStatus,
                  evidenceSubmitted: row.evidence_submitted,
                  unresolvedDays: row.unresolved_days,
                  attachment: row.attachment_data ? {
                    name: row.attachment_name,
                    type: row.attachment_type,
                    data: row.attachment_data
                  } : undefined
                };
              }
            });
            return updated;
          });
        }

        // 2. Fetch Visit Plans
        const { data: planData, error: planError } = await supabase
          .from('visit_plans')
          .select('*');
        
        if (!planError && planData) {
          setVisitPlans(prev => {
            const updated = { ...prev };
            planData.forEach(row => {
              if (updated[row.school_name]) {
                updated[row.school_name].visits[row.visit_id as keyof VisitPlan['visits']] = row.visit_date;
              }
            });
            return updated;
          });
        }

        // 3. Fetch Notifications
        const { data: notifyData, error: notifyError } = await supabase
          .from('notifications')
          .select('*')
          .order('timestamp', { ascending: false });
        
        if (!notifyError && notifyData) {
          setNotifications(notifyData.map(n => ({
            id: n.id,
            performerName: n.performer_name,
            performerRole: n.performer_role as Role,
            schoolName: n.school_name,
            visitId: n.visit_id,
            timestamp: new Date(n.timestamp),
            isRead: n.is_read
          })));
        }
      } catch (err) {
        console.error("Failed to sync with backend:", err);
      } finally {
        setIsLoading(false);
      }
    };

    loadData();
  }, []);

  const handleUpdateAudit = async (schoolName: string, visitId: string, kpiId: number, record: AuditRecord) => {
    // Optimistic Update
    setAudits(prev => ({
      ...prev,
      [schoolName]: {
        ...prev[schoolName],
        visitRecords: {
          ...prev[schoolName].visitRecords,
          [visitId]: {
            ...prev[schoolName].visitRecords[visitId],
            [kpiId]: record
          }
        }
      }
    }));

    // Persist to Supabase
    await supabase.from('audit_records').upsert({
      school_name: schoolName,
      visit_id: visitId,
      kpi_id: kpiId,
      actual: record.actual,
      rating: record.rating,
      findings: record.findings,
      actions: record.actions,
      timeline: record.timeline,
      status: record.status,
      evidence_submitted: record.evidenceSubmitted,
      unresolved_days: record.unresolvedDays,
      attachment_name: record.attachment?.name,
      attachment_type: record.attachment?.type,
      attachment_data: record.attachment?.data
    }, { onConflict: 'school_name, visit_id, kpi_id' });

    // Create notification if performer is RH1 or RH2
    if (currentUser && (currentUser.role === Role.RH1 || currentUser.role === Role.RH2)) {
      const newNotification: Notification = {
        id: Math.random().toString(36).substr(2, 9),
        performerName: currentUser.name,
        performerRole: currentUser.role,
        schoolName,
        visitId,
        timestamp: new Date(),
        isRead: false
      };
      
      setNotifications(prev => [newNotification, ...prev]);

      await supabase.from('notifications').insert({
        id: newNotification.id,
        performer_name: newNotification.performerName,
        performer_role: newNotification.performerRole,
        school_name: newNotification.schoolName,
        visit_id: newNotification.visitId,
        timestamp: newNotification.timestamp.toISOString(),
        is_read: false
      });
    }
  };

  const handleUpdateVisitPlan = async (schoolName: string, visitKey: keyof VisitPlan['visits'], date: string) => {
    setVisitPlans(prev => ({
      ...prev,
      [schoolName]: {
        ...prev[schoolName],
        visits: {
          ...prev[schoolName].visits,
          [visitKey]: date
        }
      }
    }));

    await supabase.from('visit_plans').upsert({
      school_name: schoolName,
      visit_id: visitKey,
      visit_date: date
    }, { onConflict: 'school_name, visit_id' });
  };

  const clearNotifications = async () => {
    setNotifications([]);
    await supabase.from('notifications').delete().neq('id', '0');
  };

  const markNotificationsAsRead = async () => {
    setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
    await supabase.from('notifications').update({ is_read: true }).eq('is_read', false);
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  if (isLoading && !currentUser) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-[#faf9ff]">
        <div className="flex flex-col items-center space-y-4">
          <div className="w-12 h-12 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin"></div>
          <p className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Synchronizing Registry...</p>
        </div>
      </div>
    );
  }

  if (!currentUser) {
    return <LoginScreen onLogin={setCurrentUser} />;
  }

  return (
    <HashRouter>
      <div className="flex h-screen bg-slate-50 overflow-hidden">
        <Sidebar role={currentUser.role} />
        <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
          <Header 
            user={currentUser} 
            notifications={notifications} 
            onClearNotifications={clearNotifications}
            onMarkRead={markNotificationsAsRead}
            onLogout={handleLogout}
          />
          <main className="flex-1 overflow-y-auto custom-scrollbar p-6">
            <Routes>
              <Route 
                path="/" 
                element={<Dashboard audits={audits} user={currentUser} selectedYear={selectedYear} onYearChange={setSelectedYear} />} 
              />
              <Route 
                path="/registry" 
                element={<AuditRegistry audits={audits} user={currentUser} selectedYear={selectedYear} onYearChange={setSelectedYear} />} 
              />
              <Route 
                path="/visit-plan" 
                element={<VisitPlanComponent plans={visitPlans} onUpdate={handleUpdateVisitPlan} user={currentUser} selectedYear={selectedYear} onYearChange={setSelectedYear} />} 
              />
              <Route 
                path="/audit/:schoolName" 
                element={<FieldAudit audits={audits} onUpdate={handleUpdateAudit} user={currentUser} />} 
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
      </div>
    </HashRouter>
  );
};

export default App;
