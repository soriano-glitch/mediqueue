import { useState, useEffect } from 'react';
import type { QueueTicket, Doctor } from '../types';
import { PRIORITY_CONFIG } from '../data/mockData';

interface Props {
  queue: QueueTicket[];
  doctors: Doctor[];
}

export default function QueueBoard({ queue, doctors }: Props) {
  const [time, setTime] = useState(new Date());
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    const tick = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(tick);
  }, []);

  useEffect(() => {
    const blink = setInterval(() => setPulse(p => !p), 800);
    return () => clearInterval(blink);
  }, []);

  const serving = queue.filter(t => t.status === 'IN_CONSULTATION');
  const waiting = queue
    .filter(t => t.status === 'WAITING' || t.status === 'TRIAGED')
    .sort((a, b) => PRIORITY_CONFIG[a.priority].order - PRIORITY_CONFIG[b.priority].order);
  const onHold = queue.filter(t => t.status === 'ON_HOLD');

  const timeStr = time.toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true });
  const dateStr = time.toLocaleDateString('en-PH', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col" style={{ fontFamily: "'Outfit', sans-serif" }}>
      {/* Header */}
      <div className="flex items-center justify-between px-8 py-5 border-b border-slate-800">
        <div className="flex items-center gap-4">
          <div className="w-10 h-10 rounded-full bg-teal-500 flex items-center justify-center">
            <span className="text-lg">🏥</span>
          </div>
          <div>
            <div className="text-lg font-semibold text-white tracking-wide">Barangay Mabini Rural Health Unit</div>
            <div className="text-xs text-slate-400 uppercase tracking-widest">Queue Management System</div>
          </div>
        </div>
        <div className="text-right">
          <div className="text-3xl font-light tabular-nums" style={{ fontFamily: "'JetBrains Mono', monospace" }}>{timeStr}</div>
          <div className="text-xs text-slate-400 mt-0.5">{dateStr}</div>
        </div>
      </div>

      <div className="flex flex-1 gap-0">
        {/* Now Serving */}
        <div className="w-1/2 border-r border-slate-800 p-6">
          <div className="text-xs font-semibold uppercase tracking-widest text-teal-400 mb-5">Now Serving</div>
          <div className="space-y-4">
            {serving.length === 0 && (
              <div className="text-slate-600 text-sm py-8 text-center">No patients currently in consultation</div>
            )}
            {serving.map(ticket => {
              const doc = doctors.find(d => d.id === ticket.doctorId);
              return (
                <div key={ticket.id} className="rounded-xl bg-slate-900 border border-teal-900/60 p-5 flex items-center gap-5">
                  <div className={`text-5xl font-bold tabular-nums transition-opacity duration-300 ${pulse ? 'opacity-100' : 'opacity-60'} text-teal-400`}
                    style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                    {ticket.ticketNumber}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-white font-semibold text-lg truncate">{ticket.patientName}</div>
                    <div className="text-slate-400 text-sm mt-0.5">{doc?.roomNumber ?? '—'} · {doc?.name ?? '—'}</div>
                    {ticket.chiefComplaint && (
                      <div className="text-slate-500 text-xs mt-1 truncate">{ticket.chiefComplaint}</div>
                    )}
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${PRIORITY_CONFIG[ticket.priority].badge}`}>
                      {PRIORITY_CONFIG[ticket.priority].label}
                    </span>
                    <span className="flex items-center gap-1 text-teal-400 text-xs">
                      <span className="w-1.5 h-1.5 rounded-full bg-teal-400 inline-block"></span>
                      In Room
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* On Hold */}
          {onHold.length > 0 && (
            <div className="mt-8">
              <div className="text-xs font-semibold uppercase tracking-widest text-orange-400 mb-3">On Hold</div>
              <div className="space-y-2">
                {onHold.map(ticket => (
                  <div key={ticket.id} className="rounded-lg bg-slate-900 border border-orange-900/40 px-4 py-3 flex items-center gap-3">
                    <span className="text-xl font-bold text-orange-400 tabular-nums" style={{ fontFamily: "'JetBrains Mono', monospace" }}>{ticket.ticketNumber}</span>
                    <div className="flex-1 min-w-0">
                      <div className="text-white text-sm font-medium truncate">{ticket.patientName}</div>
                      <div className="text-orange-400/60 text-xs">{ticket.holdReason ?? 'Pending'}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Waiting List */}
        <div className="w-1/2 p-6">
          <div className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-5">
            Waiting — {waiting.length} patient{waiting.length !== 1 ? 's' : ''}
          </div>
          <div className="space-y-2">
            {waiting.length === 0 && (
              <div className="text-slate-600 text-sm py-8 text-center">Queue is clear</div>
            )}
            {waiting.map((ticket, idx) => {
              const doc = doctors.find(d => d.id === ticket.doctorId);
              const pc = PRIORITY_CONFIG[ticket.priority];
              return (
                <div key={ticket.id} className={`rounded-lg bg-slate-900 border border-slate-800 border-l-4 ${pc.border} px-4 py-3 flex items-center gap-3`}>
                  <div className="text-slate-500 text-xs tabular-nums w-5 text-right">{idx + 1}</div>
                  <div className="text-lg font-bold tabular-nums text-white" style={{ fontFamily: "'JetBrains Mono', monospace" }}>{ticket.ticketNumber}</div>
                  <div className="flex-1 min-w-0">
                    <div className="text-white text-sm font-medium truncate">{ticket.patientName}</div>
                    <div className="text-slate-500 text-xs">{doc?.specialty ?? '—'}</div>
                  </div>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border shrink-0 ${pc.badge}`}>{pc.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Footer ticker */}
      <div className="border-t border-slate-800 px-8 py-3 flex items-center gap-6">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
          <span className="text-xs text-slate-400">System Online</span>
        </div>
        <div className="h-3 w-px bg-slate-700"></div>
        <div className="text-xs text-slate-500">Please wait for your number to be called. Keep your ticket visible at all times.</div>
        <div className="ml-auto text-xs text-slate-600 tabular-nums" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
          RHU-QMS v2.1 · LAN MODE
        </div>
      </div>
    </div>
  );
}
