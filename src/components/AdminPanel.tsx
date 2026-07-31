import { useState } from 'react';
import type { QueueTicket, Doctor, PriorityLevel } from '../types';
import { PRIORITY_CONFIG, STATUS_CONFIG } from '../data/mockData';

interface Props {
  queue: QueueTicket[];
  doctors: Doctor[];
  onAddTicket: (ticket: Omit<QueueTicket, 'id' | 'ticketNumber' | 'createdAt' | 'status'>) => void;
  onUpdateTicket: (id: string, updates: Partial<QueueTicket>) => void;
  onToggleDoctorAvailability: (doctorId: string) => void;
}

export default function AdminPanel({ queue, doctors, onAddTicket, onUpdateTicket, onToggleDoctorAvailability }: Props) {
  const [activeTab, setActiveTab] = useState<'queue' | 'register' | 'doctors'>('queue');
  const [form, setForm] = useState({ name: '', age: '', phone: '', complaint: '', doctorId: 'd1', priority: 'P4_WALK_IN' as PriorityLevel });
  const [submitted, setSubmitted] = useState<string | null>(null);
  const [filter, setFilter] = useState<'ALL' | 'WAITING' | 'IN_CONSULTATION' | 'ON_HOLD'>('ALL');

  const filtered = queue.filter(t => {
    if (filter === 'ALL') return t.status !== 'COMPLETED' && t.status !== 'CANCELLED';
    return t.status === filter;
  }).sort((a, b) => PRIORITY_CONFIG[a.priority].order - PRIORITY_CONFIG[b.priority].order);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onAddTicket({
      patientName: form.name,
      patientAge: parseInt(form.age),
      phone: form.phone,
      chiefComplaint: form.complaint,
      doctorId: form.doctorId,
      priority: form.priority,
    });
    setSubmitted(form.name);
    setForm({ name: '', age: '', phone: '', complaint: '', doctorId: 'd1', priority: 'P4_WALK_IN' });
    setTimeout(() => setSubmitted(null), 3000);
  };

  const tabs = [
    { key: 'queue', label: 'Live Queue' },
    { key: 'register', label: 'Walk-in Registration' },
    { key: 'doctors', label: 'Doctor Availability' },
  ] as const;

  return (
    <div className="flex flex-col h-full" style={{ fontFamily: "'Outfit', sans-serif" }}>
      {/* Tabs */}
      <div className="flex border-b border-slate-200 bg-white px-6">
        {tabs.map(tab => (
          <button key={tab.key} onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-3.5 text-sm font-medium border-b-2 transition-colors -mb-px ${activeTab === tab.key ? 'border-teal-600 text-teal-700' : 'border-transparent text-slate-500 hover:text-slate-700'}`}>
            {tab.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-auto p-6">
        {/* Live Queue Tab */}
        {activeTab === 'queue' && (
          <div>
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-semibold text-slate-900">Queue Overview</h2>
              <div className="flex gap-1.5">
                {(['ALL', 'WAITING', 'IN_CONSULTATION', 'ON_HOLD'] as const).map(f => (
                  <button key={f} onClick={() => setFilter(f)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${filter === f ? 'bg-teal-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}>
                    {f === 'ALL' ? 'All Active' : f === 'IN_CONSULTATION' ? 'In Room' : f.charAt(0) + f.slice(1).toLowerCase().replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>

            {/* Stats row */}
            <div className="grid grid-cols-4 gap-3 mb-6">
              {[
                { label: 'Waiting', count: queue.filter(t => t.status === 'WAITING').length, color: 'text-amber-600', bg: 'bg-amber-50' },
                { label: 'In Room', count: queue.filter(t => t.status === 'IN_CONSULTATION').length, color: 'text-teal-600', bg: 'bg-teal-50' },
                { label: 'On Hold', count: queue.filter(t => t.status === 'ON_HOLD').length, color: 'text-orange-600', bg: 'bg-orange-50' },
                { label: 'Completed', count: queue.filter(t => t.status === 'COMPLETED').length, color: 'text-green-600', bg: 'bg-green-50' },
              ].map(s => (
                <div key={s.label} className={`rounded-xl ${s.bg} p-4`}>
                  <div className={`text-2xl font-bold tabular-nums ${s.color}`} style={{ fontFamily: "'JetBrains Mono', monospace" }}>{s.count}</div>
                  <div className="text-xs text-slate-500 mt-0.5 font-medium">{s.label}</div>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              {filtered.length === 0 && <div className="text-center py-12 text-slate-400 text-sm">No patients in this filter</div>}
              {filtered.map(ticket => {
                const pc = PRIORITY_CONFIG[ticket.priority];
                const sc = STATUS_CONFIG[ticket.status];
                const doc = doctors.find(d => d.id === ticket.doctorId);
                return (
                  <div key={ticket.id} className={`bg-white rounded-xl border border-slate-200 border-l-4 ${pc.border} p-4 flex items-center gap-4`}>
                    <div className="text-base font-bold tabular-nums text-slate-800 w-14" style={{ fontFamily: "'JetBrains Mono', monospace" }}>{ticket.ticketNumber}</div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-medium text-slate-900 text-sm">{ticket.patientName}</span>
                        <span className="text-slate-400 text-xs">· {ticket.patientAge} y/o</span>
                      </div>
                      <div className="text-slate-500 text-xs mt-0.5 truncate">{ticket.chiefComplaint}</div>
                      <div className="text-slate-400 text-xs">{doc?.name} · {doc?.roomNumber}</div>
                    </div>
                    <div className="flex flex-col items-end gap-1.5">
                      <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${pc.badge}`}>{pc.label}</span>
                      <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full flex items-center gap-1 ${sc.bg} ${sc.text}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${sc.dot}`}></span>
                        {sc.label}
                      </span>
                    </div>
                    {/* Actions */}
                    <div className="flex gap-1.5 ml-2">
                      {ticket.status === 'WAITING' && (
                        <>
                          <select
                            className="text-xs border border-slate-200 rounded px-1.5 py-1 bg-white text-slate-600"
                            value={ticket.priority}
                            onChange={e => onUpdateTicket(ticket.id, { priority: e.target.value as PriorityLevel })}>
                            <option value="P1_EMERGENCY">🔴 Emergency</option>
                            <option value="P2_VULNERABLE">🟣 Priority</option>
                            <option value="P3_APPOINTMENT">🔵 Appt.</option>
                            <option value="P4_WALK_IN">⚫ Walk-in</option>
                          </select>
                        </>
                      )}
                      {ticket.status === 'ON_HOLD' && (
                        <button onClick={() => onUpdateTicket(ticket.id, { status: 'WAITING', isOnHold: false, holdReason: undefined })}
                          className="text-xs bg-teal-50 text-teal-700 border border-teal-200 rounded px-2.5 py-1 hover:bg-teal-100 transition-colors">
                          Return
                        </button>
                      )}
                      {(ticket.status === 'WAITING' || ticket.status === 'TRIAGED') && (
                        <button onClick={() => onUpdateTicket(ticket.id, { status: 'CANCELLED' })}
                          className="text-xs bg-slate-50 text-slate-500 border border-slate-200 rounded px-2 py-1 hover:bg-slate-100 transition-colors">
                          Cancel
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Walk-in Registration Tab */}
        {activeTab === 'register' && (
          <div className="max-w-xl">
            <h2 className="text-lg font-semibold text-slate-900 mb-1">Register Walk-in Patient</h2>
            <p className="text-sm text-slate-500 mb-6">Issue a queue ticket for a patient without an online appointment.</p>

            {submitted && (
              <div className="mb-4 rounded-xl bg-teal-50 border border-teal-200 px-4 py-3 flex items-center gap-2 text-teal-700 text-sm">
                <span>✓</span>
                <span>Ticket issued for <strong>{submitted}</strong>. Ticket printed.</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-slate-600 mb-1">Full Name *</label>
                  <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Maria Santos"
                    className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Age *</label>
                  <input required type="number" min="0" max="120" value={form.age} onChange={e => setForm({ ...form, age: e.target.value })}
                    placeholder="e.g. 45"
                    className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 mb-1">Phone Number</label>
                  <input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })}
                    placeholder="09XX-XXX-XXXX"
                    className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Chief Complaint</label>
                <input value={form.complaint} onChange={e => setForm({ ...form, complaint: e.target.value })}
                  placeholder="e.g. Fever and cough for 3 days"
                  className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500" />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Assign Doctor / Clinic</label>
                <select value={form.doctorId} onChange={e => setForm({ ...form, doctorId: e.target.value })}
                  className="w-full border border-slate-200 rounded-lg px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500">
                  {doctors.filter(d => d.available).map(d => (
                    <option key={d.id} value={d.id}>{d.name} — {d.specialty} ({d.roomNumber})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-600 mb-2">Triage Priority *</label>
                <div className="grid grid-cols-2 gap-2">
                  {(Object.entries(PRIORITY_CONFIG) as [PriorityLevel, typeof PRIORITY_CONFIG[PriorityLevel]][]).map(([key, cfg]) => (
                    <label key={key} className={`flex items-center gap-3 border rounded-xl p-3 cursor-pointer transition-all ${form.priority === key ? 'border-teal-500 bg-teal-50' : 'border-slate-200 hover:border-slate-300'}`}>
                      <input type="radio" name="priority" value={key} checked={form.priority === key} onChange={() => setForm({ ...form, priority: key })} className="sr-only" />
                      <span className={`w-2.5 h-2.5 rounded-full ${cfg.dot}`}></span>
                      <div>
                        <div className="text-xs font-semibold text-slate-800">{cfg.label}</div>
                        <div className="text-[10px] text-slate-500">
                          {key === 'P1_EMERGENCY' && 'Immediate attention required'}
                          {key === 'P2_VULNERABLE' && 'Senior / PWD / Pregnant'}
                          {key === 'P3_APPOINTMENT' && 'Has scheduled appointment'}
                          {key === 'P4_WALK_IN' && 'Regular walk-in patient'}
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <button type="submit"
                className="w-full bg-teal-600 text-white rounded-xl py-3 text-sm font-semibold hover:bg-teal-700 active:bg-teal-800 transition-colors mt-2">
                Issue Queue Ticket &amp; Print
              </button>
            </form>
          </div>
        )}

        {/* Doctor Availability Tab */}
        {activeTab === 'doctors' && (
          <div>
            <h2 className="text-lg font-semibold text-slate-900 mb-1">Doctor Availability</h2>
            <p className="text-sm text-slate-500 mb-6">Toggle availability, flag leave, or view current workload per doctor.</p>
            <div className="space-y-3">
              {doctors.map(doc => {
                const docQueue = queue.filter(t => t.doctorId === doc.id && t.status !== 'COMPLETED' && t.status !== 'CANCELLED');
                const inRoom = docQueue.filter(t => t.status === 'IN_CONSULTATION').length;
                const waiting = docQueue.filter(t => t.status === 'WAITING').length;
                return (
                  <div key={doc.id} className="bg-white rounded-xl border border-slate-200 p-5 flex items-center gap-5">
                    <div className={`w-11 h-11 rounded-full flex items-center justify-center text-lg ${doc.available ? 'bg-teal-100' : 'bg-slate-100'}`}>
                      {doc.available ? '🟢' : '🔴'}
                    </div>
                    <div className="flex-1">
                      <div className="font-semibold text-slate-900">{doc.name}</div>
                      <div className="text-sm text-slate-500">{doc.specialty} · {doc.roomNumber}</div>
                      <div className="flex gap-3 mt-1.5">
                        <span className="text-xs text-teal-600 font-medium">{inRoom} in room</span>
                        <span className="text-xs text-amber-600 font-medium">{waiting} waiting</span>
                        <span className="text-xs text-slate-400">{docQueue.length} total active</span>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2">
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${doc.available ? 'bg-teal-100 text-teal-700' : 'bg-slate-100 text-slate-500'}`}>
                        {doc.available ? 'Available' : 'Unavailable'}
                      </span>
                      <button onClick={() => onToggleDoctorAvailability(doc.id)}
                        className="text-xs border border-slate-200 text-slate-600 rounded-lg px-3 py-1.5 hover:bg-slate-50 transition-colors">
                        {doc.available ? 'Flag Leave' : 'Mark Available'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
