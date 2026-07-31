import { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { ToastProvider } from './contexts/ToastContext';
import ToastContainer from './components/ui/Toast';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import Shell from './components/layout/Shell';
import type { NavRoute } from './components/layout/Sidebar';

// Existing RHU operational views
const useRhuState = useState;
import type { QueueTicket, Doctor, PriorityLevel } from './types';
import { INITIAL_QUEUE, DOCTORS } from './data/mockData';
import QueueBoard from './components/QueueBoard';
import AdminPanel from './components/AdminPanel';
import DoctorView from './components/DoctorView';
import PatientBooking from './components/PatientBooking';

// Ticket counter per doctor
const TICKET_COUNTERS: Record<string, number> = { d1: 10, d2: 3, d3: 2, d4: 1 };
const TICKET_PREFIXES: Record<string, string> = { d1: 'A', d2: 'B', d3: 'C', d4: 'D' };
function getNextTicket(doctorId: string): string {
  TICKET_COUNTERS[doctorId] = (TICKET_COUNTERS[doctorId] ?? 0) + 1;
  return `${TICKET_PREFIXES[doctorId] ?? 'X'}${String(TICKET_COUNTERS[doctorId]).padStart(3, '0')}`;
}

function RHUApp() {
  const { isAuthenticated } = useAuth();
  const [route, setRoute] = useState<NavRoute>('dashboard');
  const [queue, setRhuQueue] = useRhuState<QueueTicket[]>(INITIAL_QUEUE);
  const [doctors, setDoctors] = useRhuState<Doctor[]>(DOCTORS);

  if (!isAuthenticated) return <LoginPage />;

  const addTicket = (data: Omit<QueueTicket, 'id' | 'ticketNumber' | 'createdAt' | 'status'>) => {
    const now = new Date().toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' });
    setRhuQueue(prev => [...prev, {
      id: `q${Date.now()}`,
      ticketNumber: getNextTicket(data.doctorId),
      status: 'WAITING',
      createdAt: now,
      ...data,
    }]);
  };

  const updateTicket = (id: string, updates: Partial<QueueTicket>) => {
    setRhuQueue(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
  };

  const toggleDoctor = (doctorId: string) => {
    setDoctors(prev => prev.map(d => d.id === doctorId ? { ...d, available: !d.available } : d));
  };

  // Queue board is full-screen
  if (route === 'board') {
    return (
      <div className="relative">
        <QueueBoard queue={queue} doctors={doctors} />
        <button
          onClick={() => setRoute('dashboard')}
          className="fixed top-4 right-4 bg-slate-800/80 backdrop-blur text-white text-xs px-3 py-1.5 rounded-full hover:bg-slate-700 transition-colors z-10"
          style={{ fontFamily: "'Outfit', sans-serif" }}
        >
          ← Back to Dashboard
        </button>
      </div>
    );
  }

  return (
    <Shell route={route} onNavigate={setRoute}>
      {route === 'dashboard' && (
        <DashboardPage onNavigate={(r) => setRoute(r as NavRoute)} />
      )}
      {route === 'queue' && (
        <AdminPanel
          queue={queue}
          doctors={doctors}
          onAddTicket={addTicket}
          onUpdateTicket={updateTicket}
          onToggleDoctorAvailability={toggleDoctor}
        />
      )}
      {route === 'appointments' && (
        <PatientBooking doctors={doctors} />
      )}
      {route === 'doctors' && (
        <DoctorView
          queue={queue}
          doctors={doctors}
          onUpdateTicket={updateTicket}
        />
      )}
      {route === 'settings' && (
        <SettingsPlaceholder />
      )}
    </Shell>
  );
}

function SettingsPlaceholder() {
  return (
    <div className="p-7 max-w-2xl" style={{ fontFamily: "'Outfit', sans-serif" }}>
      <h2 className="text-xl font-bold text-slate-900 mb-1">Settings</h2>
      <p className="text-sm text-slate-500 mb-6">System configuration and preferences.</p>
      <div className="space-y-4">
        {['General', 'Notifications', 'Queue Rules', 'SMS Gateway', 'User Management', 'Audit Log'].map(section => (
          <div key={section} className="bg-white rounded-2xl border border-slate-200 p-5 flex items-center justify-between hover:border-teal-300 transition-colors cursor-pointer">
            <div>
              <div className="font-semibold text-slate-800 text-sm">{section}</div>
              <div className="text-xs text-slate-400 mt-0.5">Configure {section.toLowerCase()} settings</div>
            </div>
            <span className="text-slate-400">→</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function App() {
  return (
    <ToastProvider>
      <AuthProvider>
        <RHUApp />
        <ToastContainer />
      </AuthProvider>
    </ToastProvider>
  );
}
