import { useState } from 'react';
import type { QueueTicket, Doctor } from '../types';
import { PRIORITY_CONFIG, STATUS_CONFIG } from '../data/mockData';

interface Props {
  queue: QueueTicket[];
  doctors: Doctor[];
  onUpdateTicket: (id: string, updates: Partial<QueueTicket>) => void;
}

export default function DoctorView({ queue, doctors, onUpdateTicket }: Props) {
  const [selectedDoctorId, setSelectedDoctorId] = useState('d1');
  const [note, setNote] = useState('');
  const [noteTarget, setNoteTarget] = useState<string | null>(null);
  const [holdReason, setHoldReason] = useState('');
  const [holdTarget, setHoldTarget] = useState<string | null>(null);

  const availableDoctors = doctors.filter(d => d.available);
  const doctor = doctors.find(d => d.id === selectedDoctorId)!;

  const myQueue = queue
    .filter(t => t.doctorId === selectedDoctorId && t.status !== 'CANCELLED' && t.status !== 'NO_SHOW')
    .sort((a, b) => {
      const statusOrder = { IN_CONSULTATION: 0, ON_HOLD: 1, TRIAGED: 2, WAITING: 3, COMPLETED: 4 };
      const so = (statusOrder[a.status as keyof typeof statusOrder] ?? 9) - (statusOrder[b.status as keyof typeof statusOrder] ?? 9);
      if (so !== 0) return so;
      return PRIORITY_CONFIG[a.priority].order - PRIORITY_CONFIG[b.priority].order;
    });

  const inConsultation = myQueue.filter(t => t.status === 'IN_CONSULTATION');
  const waiting = myQueue.filter(t => t.status === 'WAITING' || t.status === 'TRIAGED');
  const onHold = myQueue.filter(t => t.status === 'ON_HOLD');
  const completed = myQueue.filter(t => t.status === 'COMPLETED');

  const nextPatient = waiting[0];

  const callNext = () => {
    if (nextPatient) {
      const now = new Date().toLocaleTimeString('en-PH', { hour: '2-digit', minute: '2-digit' });
      onUpdateTicket(nextPatient.id, { status: 'IN_CONSULTATION', calledAt: now });
    }
  };

  const complete = (id: string) => onUpdateTicket(id, { status: 'COMPLETED' });
  const noShow = (id: string) => onUpdateTicket(id, { status: 'NO_SHOW' });
  const holdTicket = (id: string) => {
    onUpdateTicket(id, { status: 'ON_HOLD', isOnHold: true, holdReason: holdReason || 'Awaiting procedure' });
    setHoldTarget(null);
    setHoldReason('');
  };

  return (
    <div className="flex flex-col h-full" style={{ fontFamily: "'Outfit', sans-serif" }}>
      {/* Doctor selector */}
      <div className="bg-white border-b border-slate-200 px-6 py-3 flex items-center gap-4">
        <span className="text-sm text-slate-500 font-medium">Viewing as:</span>
        <select value={selectedDoctorId} onChange={e => setSelectedDoctorId(e.target.value)}
          className="border border-slate-200 rounded-lg px-3 py-1.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500">
          {availableDoctors.map(d => (
            <option key={d.id} value={d.id}>{d.name} — {d.specialty}</option>
          ))}
        </select>
        <span className="text-xs text-slate-400">{doctor?.roomNumber}</span>
      </div>

      <div className="flex-1 overflow-auto p-6 grid grid-cols-3 gap-5 items-start">
        {/* Column 1: Waiting + Call Next */}
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400">Queue — {waiting.length} waiting</h3>
          </div>

          {nextPatient && (
            <div className="bg-teal-600 rounded-2xl p-5 mb-4 text-white">
              <div className="text-xs font-semibold uppercase tracking-widest text-teal-200 mb-1">Next Up</div>
              <div className="text-3xl font-bold tabular-nums mb-1" style={{ fontFamily: "'JetBrains Mono', monospace" }}>{nextPatient.ticketNumber}</div>
              <div className="font-semibold text-lg leading-tight">{nextPatient.patientName}</div>
              <div className="text-teal-200 text-sm mb-1">{nextPatient.patientAge} y/o</div>
              {nextPatient.chiefComplaint && <div className="text-teal-100 text-xs">{nextPatient.chiefComplaint}</div>}
              <div className="mt-4">
                <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${PRIORITY_CONFIG[nextPatient.priority].badge}`}>
                  {PRIORITY_CONFIG[nextPatient.priority].label}
                </span>
              </div>
              <button onClick={callNext}
                className="mt-4 w-full bg-white text-teal-700 font-semibold rounded-xl py-2.5 text-sm hover:bg-teal-50 active:bg-teal-100 transition-colors flex items-center justify-center gap-2">
                <span>📣</span> Call Patient
              </button>
            </div>
          )}

          <div className="space-y-2">
            {waiting.slice(1).map((ticket, idx) => {
              const pc = PRIORITY_CONFIG[ticket.priority];
              return (
                <div key={ticket.id} className={`bg-white rounded-xl border border-slate-200 border-l-4 ${pc.border} p-3`}>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400 tabular-nums">{idx + 2}.</span>
                    <span className="font-bold tabular-nums text-slate-800 text-sm" style={{ fontFamily: "'JetBrains Mono', monospace" }}>{ticket.ticketNumber}</span>
                    <span className="font-medium text-slate-700 text-sm truncate">{ticket.patientName}</span>
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5 truncate pl-6">{ticket.chiefComplaint}</div>
                </div>
              );
            })}
            {waiting.length === 0 && (
              <div className="text-center py-8 text-slate-400 text-sm">No patients waiting</div>
            )}
          </div>

          {/* On Hold */}
          {onHold.length > 0 && (
            <div className="mt-5">
              <div className="text-xs font-semibold uppercase tracking-widest text-orange-500 mb-2">On Hold</div>
              <div className="space-y-2">
                {onHold.map(ticket => (
                  <div key={ticket.id} className="bg-orange-50 border border-orange-200 rounded-xl p-3 flex items-center gap-2">
                    <span className="text-sm font-bold text-orange-600 tabular-nums" style={{ fontFamily: "'JetBrains Mono', monospace" }}>{ticket.ticketNumber}</span>
                    <div className="flex-1 min-w-0">
                      <div className="text-sm text-slate-800 font-medium truncate">{ticket.patientName}</div>
                      <div className="text-xs text-orange-500">{ticket.holdReason}</div>
                    </div>
                    <button onClick={() => onUpdateTicket(ticket.id, { status: 'WAITING', isOnHold: false })}
                      className="text-xs bg-white border border-orange-200 text-orange-700 rounded-lg px-2 py-1 hover:bg-orange-100 transition-colors shrink-0">
                      Return
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Column 2: In Consultation */}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-3">In Consultation</h3>
          <div className="space-y-4">
            {inConsultation.length === 0 && (
              <div className="bg-slate-50 rounded-2xl border-2 border-dashed border-slate-200 p-8 text-center text-slate-400 text-sm">
                Room is free
              </div>
            )}
            {inConsultation.map(ticket => {
              const pc = PRIORITY_CONFIG[ticket.priority];
              return (
                <div key={ticket.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                  <div className="bg-teal-600 px-5 py-3 flex items-center justify-between">
                    <span className="text-xl font-bold tabular-nums text-white" style={{ fontFamily: "'JetBrains Mono', monospace" }}>{ticket.ticketNumber}</span>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${pc.badge}`}>{pc.label}</span>
                  </div>
                  <div className="p-5">
                    <div className="font-semibold text-slate-900 text-lg">{ticket.patientName}</div>
                    <div className="text-sm text-slate-500">{ticket.patientAge} years old · Called at {ticket.calledAt}</div>
                    {ticket.chiefComplaint && (
                      <div className="mt-2 text-sm text-slate-700 bg-slate-50 rounded-lg px-3 py-2">{ticket.chiefComplaint}</div>
                    )}
                    {ticket.phone && (
                      <div className="text-xs text-slate-400 mt-1.5 font-mono">{ticket.phone}</div>
                    )}

                    {/* Note */}
                    {noteTarget === ticket.id ? (
                      <div className="mt-3">
                        <textarea value={note} onChange={e => setNote(e.target.value)}
                          rows={3} placeholder="Chief complaint, diagnosis summary, disposition..."
                          className="w-full border border-slate-200 rounded-lg px-3 py-2 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 resize-none" />
                        <div className="flex gap-2 mt-1.5">
                          <button onClick={() => setNoteTarget(null)} className="text-xs border border-slate-200 text-slate-600 rounded px-2 py-1">Cancel</button>
                          <button onClick={() => setNoteTarget(null)} className="text-xs bg-teal-600 text-white rounded px-2 py-1">Save Note</button>
                        </div>
                      </div>
                    ) : (
                      <button onClick={() => setNoteTarget(ticket.id)} className="mt-3 text-xs text-teal-600 hover:underline">+ Add consultation note</button>
                    )}

                    {/* Hold modal */}
                    {holdTarget === ticket.id ? (
                      <div className="mt-3 bg-orange-50 rounded-xl p-3 border border-orange-200">
                        <div className="text-xs font-medium text-orange-700 mb-1.5">Hold reason</div>
                        <input value={holdReason} onChange={e => setHoldReason(e.target.value)}
                          placeholder="e.g. Sent to laboratory"
                          className="w-full border border-orange-200 rounded-lg px-2.5 py-1.5 text-xs focus:outline-none focus:ring-2 focus:ring-orange-400/30 mb-2" />
                        <div className="flex gap-2">
                          <button onClick={() => setHoldTarget(null)} className="text-xs border border-slate-200 text-slate-600 rounded px-2 py-1">Cancel</button>
                          <button onClick={() => holdTicket(ticket.id)} className="text-xs bg-orange-500 text-white rounded px-2 py-1">Confirm Hold</button>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-4 flex gap-2">
                        <button onClick={() => setHoldTarget(ticket.id)}
                          className="flex-1 text-xs border border-orange-200 bg-orange-50 text-orange-700 rounded-lg py-2 hover:bg-orange-100 transition-colors">
                          On Hold
                        </button>
                        <button onClick={() => noShow(ticket.id)}
                          className="flex-1 text-xs border border-rose-200 bg-rose-50 text-rose-600 rounded-lg py-2 hover:bg-rose-100 transition-colors">
                          No-Show
                        </button>
                        <button onClick={() => complete(ticket.id)}
                          className="flex-1 text-xs bg-green-600 text-white rounded-lg py-2 hover:bg-green-700 transition-colors font-semibold">
                          Complete ✓
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Column 3: Completed */}
        <div>
          <h3 className="text-xs font-semibold uppercase tracking-widest text-slate-400 mb-3">Completed Today — {completed.length}</h3>
          <div className="space-y-2">
            {completed.length === 0 && <div className="text-slate-400 text-sm text-center py-8">No completed consultations yet</div>}
            {completed.map(ticket => (
              <div key={ticket.id} className="bg-green-50 border border-green-200 rounded-xl px-4 py-3 flex items-center gap-3">
                <span className="text-sm font-bold tabular-nums text-green-600" style={{ fontFamily: "'JetBrains Mono', monospace" }}>{ticket.ticketNumber}</span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm text-slate-700 font-medium truncate">{ticket.patientName}</div>
                  <div className="text-xs text-slate-400">{ticket.chiefComplaint}</div>
                </div>
                <span className="text-green-500 text-sm">✓</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
