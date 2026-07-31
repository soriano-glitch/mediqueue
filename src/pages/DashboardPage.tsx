import { useState, useEffect } from 'react';
import { useToast } from '../contexts/ToastContext';
import { useAuth } from '../contexts/AuthContext';
import Badge from '../components/ui/Badge';
import Button from '../components/ui/Button';
import { MetricCardSkeleton, TableRowSkeleton } from '../components/ui/Skeleton';

interface MetricCard {
  label: string;
  value: string;
  change: string;
  trend: 'up' | 'down' | 'flat';
  icon: string;
  iconBg: string;
  suffix?: string;
}

const METRICS: MetricCard[] = [
  { label: 'Patients Today', value: '84', change: '+12 vs yesterday', trend: 'up', icon: '👥', iconBg: 'bg-teal-50' },
  { label: 'Appointments', value: '31', change: '6 pending confirmation', trend: 'flat', icon: '📅', iconBg: 'bg-sky-50' },
  { label: 'Avg. Wait Time', value: '18', suffix: 'min', change: '−4 min vs last week', trend: 'up', icon: '⏱', iconBg: 'bg-purple-50' },
  { label: 'No-Shows', value: '3', change: '+1 vs yesterday', trend: 'down', icon: '⚠', iconBg: 'bg-amber-50' },
];

interface ActivityRow {
  id: string;
  ticket: string;
  patient: string;
  age: number;
  type: 'Walk-in' | 'Appointment';
  doctor: string;
  status: 'WAITING' | 'IN_CONSULTATION' | 'COMPLETED' | 'NO_SHOW' | 'ON_HOLD';
  time: string;
  priority: 'Emergency' | 'Priority' | 'Appointment' | 'Walk-in';
}

const ACTIVITY_DATA: ActivityRow[] = [
  { id: 'r1', ticket: 'A001', patient: 'Remedios Dela Cruz', age: 72, type: 'Walk-in', doctor: 'Dr. Santos', status: 'COMPLETED', time: '08:32', priority: 'Priority' },
  { id: 'r2', ticket: 'A002', patient: 'Juan Magtanggol', age: 34, type: 'Appointment', doctor: 'Dr. Santos', status: 'IN_CONSULTATION', time: '09:15', priority: 'Appointment' },
  { id: 'r3', ticket: 'B001', patient: 'Gloria Navarro', age: 25, type: 'Appointment', doctor: 'Dr. Reyes', status: 'COMPLETED', time: '08:28', priority: 'Appointment' },
  { id: 'r4', ticket: 'A003', patient: 'Lolita Bernardo', age: 28, type: 'Walk-in', doctor: 'Dr. Santos', status: 'WAITING', time: '09:45', priority: 'Priority' },
  { id: 'r5', ticket: 'A004', patient: 'Elpidio Soriano', age: 45, type: 'Walk-in', doctor: 'Dr. Santos', status: 'WAITING', time: '10:01', priority: 'Walk-in' },
  { id: 'r6', ticket: 'A005', patient: 'Cristina Abad', age: 61, type: 'Appointment', doctor: 'Dr. Santos', status: 'ON_HOLD', time: '07:50', priority: 'Priority' },
  { id: 'r7', ticket: 'C001', patient: 'Rogelio Mendez Jr.', age: 7, type: 'Walk-in', doctor: 'Dr. Villanueva', status: 'WAITING', time: '10:22', priority: 'Walk-in' },
  { id: 'r8', ticket: 'D001', patient: 'Pilar Resurreccion', age: 55, type: 'Appointment', doctor: 'Dr. Cruz', status: 'NO_SHOW', time: '09:00', priority: 'Appointment' },
  { id: 'r9', ticket: 'A006', patient: 'Victorino Padilla', age: 52, type: 'Walk-in', doctor: 'Dr. Santos', status: 'WAITING', time: '10:35', priority: 'Walk-in' },
  { id: 'r10', ticket: 'B002', patient: 'Maricel Tuazon', age: 31, type: 'Appointment', doctor: 'Dr. Reyes', status: 'IN_CONSULTATION', time: '10:10', priority: 'Appointment' },
];

const STATUS_BADGE: Record<ActivityRow['status'], { variant: 'success' | 'info' | 'warning' | 'default' | 'danger' | 'orange'; label: string }> = {
  COMPLETED: { variant: 'success', label: 'Completed' },
  IN_CONSULTATION: { variant: 'info', label: 'In Room' },
  WAITING: { variant: 'warning', label: 'Waiting' },
  ON_HOLD: { variant: 'orange', label: 'On Hold' },
  NO_SHOW: { variant: 'danger', label: 'No-Show' },
};

const PRIORITY_BADGE: Record<ActivityRow['priority'], { variant: 'danger' | 'purple' | 'info' | 'default'; label: string }> = {
  Emergency: { variant: 'danger', label: 'Emergency' },
  Priority: { variant: 'purple', label: 'Priority' },
  Appointment: { variant: 'info', label: 'Appt.' },
  'Walk-in': { variant: 'default', label: 'Walk-in' },
};

type SortKey = 'ticket' | 'patient' | 'time' | 'status';

const QUICK_ACTIONS = [
  { label: 'Register Walk-in', icon: '➕', desc: 'Issue a new queue ticket', color: 'border-teal-200 hover:border-teal-400 hover:bg-teal-50' },
  { label: 'Export Report', icon: '📤', desc: 'Download today\'s activity log', color: 'border-slate-200 hover:border-slate-400 hover:bg-slate-50' },
  { label: 'Queue Board', icon: '📋', desc: 'Open waiting room display', color: 'border-slate-200 hover:border-slate-400 hover:bg-slate-50' },
  { label: 'Add Appointment', icon: '📅', desc: 'Schedule a new appointment', color: 'border-slate-200 hover:border-slate-400 hover:bg-slate-50' },
  { label: 'Doctor Availability', icon: '🩺', desc: 'Update doctor schedules', color: 'border-slate-200 hover:border-slate-400 hover:bg-slate-50' },
  { label: 'SMS Blast', icon: '📱', desc: 'Send queue alerts to patients', color: 'border-slate-200 hover:border-slate-400 hover:bg-slate-50' },
];

export default function DashboardPage({ onNavigate }: { onNavigate?: (route: string) => void }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [sortKey, setSortKey] = useState<SortKey>('time');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('asc');
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<ActivityRow['status'] | 'ALL'>('ALL');
  const PER_PAGE = 6;

  // Simulated async data load
  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 1400);
    return () => clearTimeout(t);
  }, []);

  const filtered = ACTIVITY_DATA.filter(r => statusFilter === 'ALL' || r.status === statusFilter);
  const sorted = [...filtered].sort((a, b) => {
    let cmp = 0;
    if (sortKey === 'ticket') cmp = a.ticket.localeCompare(b.ticket);
    else if (sortKey === 'patient') cmp = a.patient.localeCompare(b.patient);
    else if (sortKey === 'time') cmp = a.time.localeCompare(b.time);
    else if (sortKey === 'status') cmp = a.status.localeCompare(b.status);
    return sortDir === 'asc' ? cmp : -cmp;
  });
  const totalPages = Math.ceil(sorted.length / PER_PAGE);
  const pageRows = sorted.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('asc'); }
  };

  const SortIcon = ({ col }: { col: SortKey }) => (
    <span className={`ml-1 text-[10px] ${sortKey === col ? 'text-teal-600' : 'text-slate-300'}`}>
      {sortKey === col ? (sortDir === 'asc' ? '▲' : '▼') : '⇅'}
    </span>
  );

  const today = new Date().toLocaleDateString('en-PH', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div className="p-5 lg:p-7 space-y-6 max-w-[1400px] mx-auto" style={{ fontFamily: "'Outfit', sans-serif" }}>
      {/* Page heading */}
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h1 className="text-xl font-bold text-slate-900">
            {loading ? 'Loading…' : `Good morning, ${user?.name.split(' ')[0]}`}
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">{today} · Barangay Mabini Rural Health Unit</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" leftIcon={<span>📤</span>} onClick={() => toast('Export queued — file will download shortly.', 'info')}>
            Export
          </Button>
          <Button variant="primary" size="sm" leftIcon={<span>➕</span>} onClick={() => onNavigate?.('queue')}>
            Register Walk-in
          </Button>
        </div>
      </div>

      {/* Metric cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {loading
          ? Array.from({ length: 4 }).map((_, i) => <MetricCardSkeleton key={i} />)
          : METRICS.map(m => (
              <div key={m.label} className="bg-white rounded-2xl border border-slate-100 p-5 flex flex-col gap-3 hover:shadow-sm transition-shadow">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-500 uppercase tracking-wide">{m.label}</span>
                  <span className={`w-8 h-8 rounded-xl ${m.iconBg} flex items-center justify-center text-base`}>{m.icon}</span>
                </div>
                <div className="flex items-end gap-1">
                  <span className="text-3xl font-bold text-slate-900 tabular-nums leading-none" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                    {m.value}
                  </span>
                  {m.suffix && <span className="text-sm text-slate-500 mb-0.5">{m.suffix}</span>}
                </div>
                <p className={`text-xs font-medium flex items-center gap-1 ${m.trend === 'up' ? 'text-emerald-600' : m.trend === 'down' ? 'text-red-500' : 'text-slate-400'}`}>
                  <span>{m.trend === 'up' ? '↑' : m.trend === 'down' ? '↓' : '—'}</span>
                  {m.change}
                </p>
              </div>
            ))}
      </div>

      {/* Main area: table + quick actions */}
      <div className="grid grid-cols-1 xl:grid-cols-[1fr_260px] gap-5">
        {/* Activity Table */}
        <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3 flex-wrap">
            <h2 className="text-sm font-semibold text-slate-800">Today's Patient Activity</h2>
            <div className="flex items-center gap-2 flex-wrap">
              {(['ALL', 'WAITING', 'IN_CONSULTATION', 'COMPLETED', 'NO_SHOW'] as const).map(f => (
                <button key={f} onClick={() => { setStatusFilter(f); setPage(1); }}
                  className={`text-xs font-medium px-2.5 py-1 rounded-lg transition-colors ${statusFilter === f ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                  {f === 'ALL' ? 'All' : f === 'IN_CONSULTATION' ? 'In Room' : f.charAt(0) + f.slice(1).toLowerCase().replace('_', '-')}
                </button>
              ))}
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-sm" aria-label="Patient activity table">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50/70">
                  {([
                    { key: 'ticket', label: 'Ticket' },
                    { key: 'patient', label: 'Patient' },
                    { key: null, label: 'Doctor' },
                    { key: null, label: 'Priority' },
                    { key: 'status', label: 'Status' },
                    { key: 'time', label: 'Time' },
                  ] as { key: SortKey | null; label: string }[]).map(col => (
                    <th key={col.label}
                      className={`px-4 py-2.5 text-left text-[11px] font-semibold uppercase tracking-wide text-slate-500 whitespace-nowrap ${col.key ? 'cursor-pointer hover:text-slate-700 select-none' : ''}`}
                      onClick={col.key ? () => handleSort(col.key!) : undefined}
                      aria-sort={col.key && sortKey === col.key ? (sortDir === 'asc' ? 'ascending' : 'descending') : undefined}
                    >
                      {col.label}{col.key && <SortIcon col={col.key} />}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading
                  ? Array.from({ length: PER_PAGE }).map((_, i) => <TableRowSkeleton key={i} />)
                  : pageRows.map(row => {
                      const sb = STATUS_BADGE[row.status];
                      const pb = PRIORITY_BADGE[row.priority];
                      return (
                        <tr key={row.id} className="hover:bg-slate-50/80 transition-colors">
                          <td className="px-4 py-3.5">
                            <span className="font-mono font-bold text-slate-700 text-xs" style={{ fontFamily: "'JetBrains Mono', monospace" }}>{row.ticket}</span>
                          </td>
                          <td className="px-4 py-3.5">
                            <div className="font-medium text-slate-900">{row.patient}</div>
                            <div className="text-xs text-slate-400">{row.age} y/o · {row.type}</div>
                          </td>
                          <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">{row.doctor}</td>
                          <td className="px-4 py-3.5">
                            <Badge variant={pb.variant} dot>{pb.label}</Badge>
                          </td>
                          <td className="px-4 py-3.5">
                            <Badge variant={sb.variant} dot>{sb.label}</Badge>
                          </td>
                          <td className="px-4 py-3.5 text-slate-500 tabular-nums text-xs" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                            {row.time}
                          </td>
                        </tr>
                      );
                    })}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {!loading && (
            <div className="px-5 py-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>Showing {Math.min((page - 1) * PER_PAGE + 1, sorted.length)}–{Math.min(page * PER_PAGE, sorted.length)} of {sorted.length} records</span>
              <div className="flex gap-1.5">
                <button
                  disabled={page === 1}
                  onClick={() => setPage(p => p - 1)}
                  className="px-2.5 py-1 rounded-lg border border-slate-200 font-medium hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  aria-label="Previous page"
                >
                  ←
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(p => (
                  <button key={p} onClick={() => setPage(p)}
                    className={`w-7 h-7 rounded-lg text-xs font-semibold transition-colors ${page === p ? 'bg-teal-600 text-white' : 'border border-slate-200 hover:bg-slate-50 text-slate-700'}`}
                    aria-label={`Page ${p}`} aria-current={page === p ? 'page' : undefined}>
                    {p}
                  </button>
                ))}
                <button
                  disabled={page === totalPages}
                  onClick={() => setPage(p => p + 1)}
                  className="px-2.5 py-1 rounded-lg border border-slate-200 font-medium hover:bg-slate-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  aria-label="Next page"
                >
                  →
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-slate-100 overflow-hidden">
            <div className="px-5 py-4 border-b border-slate-100">
              <h2 className="text-sm font-semibold text-slate-800">Quick Actions</h2>
            </div>
            <div className="p-3 space-y-1.5">
              {QUICK_ACTIONS.map(action => (
                <button key={action.label}
                  onClick={() => toast(`${action.label} — opening…`, 'info')}
                  className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl border transition-all text-left group ${action.color}`}>
                  <span className="text-lg shrink-0">{action.icon}</span>
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-slate-800 group-hover:text-slate-900">{action.label}</div>
                    <div className="text-xs text-slate-400 truncate">{action.desc}</div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* System status */}
          <div className="bg-white rounded-2xl border border-slate-100 p-4">
            <h3 className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-3">System Status</h3>
            <div className="space-y-2.5">
              {[
                { label: 'Queue Engine', status: 'Online', ok: true },
                { label: 'SMS Gateway', status: 'Online', ok: true },
                { label: 'DB Sync', status: 'Online', ok: true },
                { label: 'LAN Mode', status: 'Active', ok: true },
              ].map(s => (
                <div key={s.label} className="flex items-center justify-between text-xs">
                  <span className="text-slate-600">{s.label}</span>
                  <span className={`flex items-center gap-1.5 font-medium ${s.ok ? 'text-emerald-600' : 'text-red-500'}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${s.ok ? 'bg-emerald-400 animate-pulse' : 'bg-red-400'}`} />
                    {s.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
