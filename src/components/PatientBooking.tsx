import { useState } from 'react';
import type { Doctor, Specialty } from '../types';
import { TIME_SLOTS } from '../data/mockData';

interface Props {
  doctors: Doctor[];
}

interface BookingForm {
  name: string;
  age: string;
  phone: string;
  specialty: Specialty | '';
  doctorId: string;
  date: string;
  time: string;
  complaint: string;
}

const BOOKED_SLOTS: Record<string, Record<string, number>> = {
  d1: { '08:00': 3, '08:30': 2, '09:00': 4, '09:30': 1, '10:00': 2 },
  d2: { '08:00': 4, '08:30': 3, '09:00': 2, '13:00': 1 },
  d3: { '09:00': 1, '10:00': 3 },
  d4: { '08:00': 2, '10:30': 1 },
};
const MAX_SLOT = 4;

// Running counter per doctor so each new online booking gets a unique sequential number
const ONLINE_COUNTERS: Record<string, number> = { d1: 10, d2: 3, d3: 2, d4: 1 };
const TICKET_PREFIXES: Record<string, string> = { d1: 'A', d2: 'B', d3: 'C', d4: 'D' };

function generateTicketNumber(doctorId: string): string {
  ONLINE_COUNTERS[doctorId] = (ONLINE_COUNTERS[doctorId] ?? 0) + 1;
  const prefix = TICKET_PREFIXES[doctorId] ?? 'X';
  return `${prefix}${String(ONLINE_COUNTERS[doctorId]).padStart(3, '0')}`;
}

export default function PatientBooking({ doctors }: Props) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [form, setForm] = useState<BookingForm>({ name: '', age: '', phone: '', specialty: '', doctorId: '', date: '2026-07-31', time: '', complaint: '' });
  const [confirmed, setConfirmed] = useState(false);
  const [confirmData, setConfirmData] = useState<BookingForm | null>(null);
  const [queueTicket, setQueueTicket] = useState<string | null>(null);

  const specialties: Specialty[] = ['General Medicine', 'Maternal Health', 'Pediatrics', 'Dental'];
  const filteredDoctors = form.specialty ? doctors.filter(d => d.specialty === form.specialty && d.available) : [];
  const selectedDoctor = doctors.find(d => d.id === form.doctorId);

  const slotsForDoctor = BOOKED_SLOTS[form.doctorId] ?? {};
  const availableSlots = TIME_SLOTS.filter(t => (slotsForDoctor[t] ?? 0) < MAX_SLOT);

  const submit = () => {
    const ticket = generateTicketNumber(form.doctorId);
    setQueueTicket(ticket);
    setConfirmData(form);
    setConfirmed(true);
  };

  if (confirmed && confirmData && queueTicket) {
    const doc = doctors.find(d => d.id === confirmData.doctorId);
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-6 lg:p-10" style={{ fontFamily: "'Outfit', sans-serif" }}>
        <div className="max-w-md w-full">
          {/* Queue ticket — the main takeaway */}
          <div className="bg-slate-900 rounded-3xl overflow-hidden mb-5 shadow-xl">
            {/* Ticket header */}
            <div className="bg-teal-600 px-6 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="text-lg">🏥</span>
                <div>
                  <div className="text-white font-semibold text-sm leading-tight">Barangay Mabini RHU</div>
                  <div className="text-teal-200 text-[10px] uppercase tracking-widest">Queue Ticket</div>
                </div>
              </div>
              <div className="bg-teal-500/40 rounded-xl px-3 py-1 text-teal-100 text-[10px] font-semibold uppercase tracking-wider">
                Appointment
              </div>
            </div>

            {/* Big ticket number */}
            <div className="px-6 py-8 text-center border-b border-dashed border-slate-700">
              <div className="text-slate-400 text-xs font-semibold uppercase tracking-widest mb-2">Your Queue Number</div>
              <div
                className="text-7xl font-bold text-white tracking-tight"
                style={{ fontFamily: "'JetBrains Mono', monospace" }}
              >
                {queueTicket}
              </div>
              <div className="mt-3 text-slate-400 text-xs">
                Screenshot or write this number down — you will be called by this ticket.
              </div>
            </div>

            {/* Details */}
            <div className="px-6 py-5 space-y-3">
              {[
                { label: 'Patient', value: confirmData.name },
                { label: 'Doctor', value: doc?.name ?? '—' },
                { label: 'Room', value: doc?.roomNumber ?? '—' },
                { label: 'Schedule', value: `${confirmData.date} · ${confirmData.time}` },
              ].map(row => (
                <div key={row.label} className="flex justify-between items-center">
                  <span className="text-slate-500 text-xs">{row.label}</span>
                  <span
                    className={`text-white text-sm font-medium ${row.label === 'Schedule' ? 'tabular-nums' : ''}`}
                    style={row.label === 'Schedule' ? { fontFamily: "'JetBrains Mono', monospace" } : undefined}
                  >
                    {row.value}
                  </span>
                </div>
              ))}
              {confirmData.complaint && (
                <div className="flex justify-between items-start gap-3">
                  <span className="text-slate-500 text-xs shrink-0">Concern</span>
                  <span className="text-slate-300 text-xs text-right">{confirmData.complaint}</span>
                </div>
              )}
            </div>

            {/* Ticket footer / tear-off line */}
            <div className="border-t border-dashed border-slate-700 px-6 py-4 flex items-center justify-between">
              <span className="text-slate-600 text-[10px] tabular-nums" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                REF: RHU-{confirmData.date.replace(/-/g, '')}-{queueTicket}
              </span>
              <span className="text-slate-600 text-[10px]">DOH Region IV-A</span>
            </div>
          </div>

          {/* SMS notice */}
          <div className="bg-sky-50 border border-sky-200 rounded-2xl px-4 py-3 flex items-start gap-2.5 mb-4">
            <span className="text-sky-500 text-base shrink-0 mt-0.5">📱</span>
            <p className="text-xs text-sky-700">
              A confirmation SMS with your queue number <strong>{queueTicket}</strong> will be sent to <strong>{confirmData.phone}</strong>.
            </p>
          </div>

          {/* Reminder */}
          <div className="bg-amber-50 border border-amber-200 rounded-2xl px-4 py-3 flex items-start gap-2.5 mb-6">
            <span className="text-amber-500 text-base shrink-0 mt-0.5">⚠</span>
            <p className="text-xs text-amber-700">
              Please arrive <strong>15 minutes before</strong> your scheduled time. Bring a valid ID and your PhilHealth card if available. Your queue number may be forfeited if you are absent when called.
            </p>
          </div>

          <button
            onClick={() => {
              setConfirmed(false);
              setQueueTicket(null);
              setStep(1);
              setForm({ name: '', age: '', phone: '', specialty: '', doctorId: '', date: '2026-07-31', time: '', complaint: '' });
            }}
            className="w-full border border-slate-200 text-slate-600 rounded-xl py-2.5 text-sm hover:bg-slate-50 transition-colors"
          >
            Book Another Appointment
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-auto p-6" style={{ fontFamily: "'Outfit', sans-serif" }}>
      <div className="max-w-xl mx-auto">
        <h2 className="text-xl font-bold text-slate-900 mb-1">Book an Appointment</h2>
        <p className="text-sm text-slate-500 mb-6">Schedule a visit to Barangay Mabini Rural Health Unit.</p>

        {/* Steps */}
        <div className="flex items-center gap-2 mb-8">
          {[1, 2, 3].map(s => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-semibold transition-colors ${step >= s ? 'bg-teal-600 text-white' : 'bg-slate-200 text-slate-500'}`}>{s}</div>
              <span className={`text-xs font-medium ${step >= s ? 'text-teal-700' : 'text-slate-400'}`}>
                {s === 1 ? 'Personal Info' : s === 2 ? 'Choose Clinic' : 'Confirm'}
              </span>
              {s < 3 && <div className={`h-px w-8 ${step > s ? 'bg-teal-500' : 'bg-slate-200'}`}></div>}
            </div>
          ))}
        </div>

        {step === 1 && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Full Name *</label>
              <input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Maria Dela Cruz"
                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Age *</label>
                <input required type="number" min="0" max="120" value={form.age} onChange={e => setForm({ ...form, age: e.target.value })}
                  placeholder="e.g. 35"
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500" />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1">Phone Number *</label>
                <input required value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })}
                  placeholder="09XX-XXX-XXXX"
                  className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500" />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Chief Complaint / Reason for Visit</label>
              <input value={form.complaint} onChange={e => setForm({ ...form, complaint: e.target.value })}
                placeholder="e.g. Regular checkup, hypertension follow-up"
                className="w-full border border-slate-200 rounded-xl px-4 py-3 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500" />
            </div>
            <button onClick={() => setStep(2)} disabled={!form.name || !form.age || !form.phone}
              className="w-full bg-teal-600 text-white rounded-xl py-3 text-sm font-semibold hover:bg-teal-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors mt-2">
              Continue
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-2">Select Clinic / Specialty *</label>
              <div className="grid grid-cols-2 gap-2">
                {specialties.map(sp => (
                  <button key={sp} onClick={() => setForm({ ...form, specialty: sp, doctorId: '' })}
                    className={`border rounded-xl p-3.5 text-left transition-all ${form.specialty === sp ? 'border-teal-500 bg-teal-50' : 'border-slate-200 hover:border-slate-300'}`}>
                    <div className="text-lg mb-0.5">
                      {sp === 'General Medicine' ? '🩺' : sp === 'Maternal Health' ? '🤰' : sp === 'Pediatrics' ? '👶' : '🦷'}
                    </div>
                    <div className="text-xs font-semibold text-slate-800">{sp}</div>
                  </button>
                ))}
              </div>
            </div>

            {form.specialty && (
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-2">Select Doctor *</label>
                <div className="space-y-2">
                  {filteredDoctors.length === 0 && <div className="text-sm text-slate-500">No available doctors for this specialty today.</div>}
                  {filteredDoctors.map(doc => (
                    <button key={doc.id} onClick={() => setForm({ ...form, doctorId: doc.id, time: '' })}
                      className={`w-full border rounded-xl p-4 text-left flex items-center gap-3 transition-all ${form.doctorId === doc.id ? 'border-teal-500 bg-teal-50' : 'border-slate-200 hover:border-slate-300'}`}>
                      <div className="w-9 h-9 rounded-full bg-teal-100 flex items-center justify-center text-sm">👩‍⚕️</div>
                      <div>
                        <div className="font-semibold text-slate-900 text-sm">{doc.name}</div>
                        <div className="text-xs text-slate-500">{doc.roomNumber}</div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {form.doctorId && (
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-2">Available Time Slots for {form.date} *</label>
                <div className="grid grid-cols-4 gap-2">
                  {TIME_SLOTS.map(t => {
                    const booked = slotsForDoctor[t] ?? 0;
                    const full = booked >= MAX_SLOT;
                    const isSelected = form.time === t;
                    return (
                      <button key={t} disabled={full} onClick={() => setForm({ ...form, time: t })}
                        className={`rounded-lg py-2 text-xs font-semibold tabular-nums transition-all ${isSelected ? 'bg-teal-600 text-white' : full ? 'bg-slate-100 text-slate-400 cursor-not-allowed line-through' : 'bg-white border border-slate-200 text-slate-700 hover:border-teal-400 hover:text-teal-700'}`}
                        style={{ fontFamily: "'JetBrains Mono', monospace" }}>
                        {t}
                        {!full && <div className="text-[9px] font-normal opacity-60">{MAX_SLOT - booked} left</div>}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="flex gap-3">
              <button onClick={() => setStep(1)} className="flex-1 border border-slate-200 text-slate-600 rounded-xl py-3 text-sm hover:bg-slate-50 transition-colors">Back</button>
              <button onClick={() => setStep(3)} disabled={!form.specialty || !form.doctorId || !form.time}
                className="flex-1 bg-teal-600 text-white rounded-xl py-3 text-sm font-semibold hover:bg-teal-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                Review Booking
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <h3 className="font-semibold text-slate-900 mb-4">Review your appointment</h3>
            <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 mb-6">
              {[
                { label: 'Patient', value: `${form.name}, ${form.age} y/o` },
                { label: 'Phone', value: form.phone },
                { label: 'Specialty', value: form.specialty },
                { label: 'Doctor', value: selectedDoctor?.name ?? '—' },
                { label: 'Room', value: selectedDoctor?.roomNumber ?? '—' },
                { label: 'Date', value: form.date },
                { label: 'Time', value: form.time },
                ...(form.complaint ? [{ label: 'Concern', value: form.complaint }] : []),
              ].map(row => (
                <div key={row.label} className="flex justify-between text-sm border-b border-slate-100 pb-2 last:border-0 last:pb-0">
                  <span className="text-slate-500">{row.label}</span>
                  <span className={`font-medium text-slate-900 text-right max-w-[220px] ${row.label === 'Time' || row.label === 'Date' ? 'tabular-nums text-teal-700' : ''}`}
                    style={row.label === 'Time' || row.label === 'Date' ? { fontFamily: "'JetBrains Mono', monospace" } : undefined}>
                    {row.value}
                  </span>
                </div>
              ))}
            </div>
            <div className="bg-sky-50 border border-sky-200 rounded-xl px-4 py-3 text-xs text-sky-700 mb-5">
              An SMS confirmation will be sent to <strong>{form.phone}</strong> after booking.
            </div>
            <div className="flex gap-3">
              <button onClick={() => setStep(2)} className="flex-1 border border-slate-200 text-slate-600 rounded-xl py-3 text-sm hover:bg-slate-50 transition-colors">Back</button>
              <button onClick={submit} className="flex-1 bg-teal-600 text-white rounded-xl py-3 text-sm font-semibold hover:bg-teal-700 transition-colors">
                Confirm Appointment
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
