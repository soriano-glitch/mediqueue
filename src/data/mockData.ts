import type { Doctor, QueueTicket, Appointment } from '../types';

export const DOCTORS: Doctor[] = [
  { id: 'd1', name: 'Dr. Maria Santos', specialty: 'General Medicine', roomNumber: 'Room 1', available: true },
  { id: 'd2', name: 'Dr. Jose Reyes', specialty: 'Maternal Health', roomNumber: 'Room 2', available: true },
  { id: 'd3', name: 'Dr. Ana Villanueva', specialty: 'Pediatrics', roomNumber: 'Room 3', available: false },
  { id: 'd4', name: 'Dr. Ramon Cruz', specialty: 'Dental', roomNumber: 'Dental Clinic', available: true },
];

export const INITIAL_QUEUE: QueueTicket[] = [
  {
    id: 'q1', ticketNumber: 'A001', patientName: 'Remedios Dela Cruz', patientAge: 72, phone: '09171234567',
    priority: 'P2_VULNERABLE', status: 'IN_CONSULTATION', doctorId: 'd1',
    chiefComplaint: 'Hypertension follow-up', createdAt: '08:05', calledAt: '08:32',
  },
  {
    id: 'q2', ticketNumber: 'A002', patientName: 'Juan Magtanggol', patientAge: 34, phone: '09281234567',
    priority: 'P3_APPOINTMENT', status: 'WAITING', doctorId: 'd1',
    chiefComplaint: 'Fever and cough for 3 days', createdAt: '08:10',
  },
  {
    id: 'q3', ticketNumber: 'A003', patientName: 'Lolita Bernardo', patientAge: 28, phone: '09391234567',
    priority: 'P2_VULNERABLE', status: 'WAITING', doctorId: 'd1',
    chiefComplaint: 'Prenatal checkup – 7 months', createdAt: '08:15',
  },
  {
    id: 'q4', ticketNumber: 'A004', patientName: 'Elpidio Soriano', patientAge: 45, phone: '09501234567',
    priority: 'P4_WALK_IN', status: 'WAITING', doctorId: 'd1',
    chiefComplaint: 'Back pain', createdAt: '08:22',
  },
  {
    id: 'q5', ticketNumber: 'A005', patientName: 'Cristina Abad', patientAge: 61, phone: '09611234567',
    priority: 'P2_VULNERABLE', status: 'ON_HOLD', doctorId: 'd1',
    chiefComplaint: 'Diabetes maintenance', createdAt: '07:50', holdReason: 'Awaiting lab results', isOnHold: true,
  },
  {
    id: 'q6', ticketNumber: 'B001', patientName: 'Gloria Navarro', patientAge: 25, phone: '09721234567',
    priority: 'P3_APPOINTMENT', status: 'IN_CONSULTATION', doctorId: 'd2',
    chiefComplaint: 'Prenatal checkup – 5 months', createdAt: '08:00', calledAt: '08:28',
  },
  {
    id: 'q7', ticketNumber: 'B002', patientName: 'Maricel Tuazon', patientAge: 31, phone: '09831234567',
    priority: 'P3_APPOINTMENT', status: 'WAITING', doctorId: 'd2',
    chiefComplaint: 'Post-partum checkup', createdAt: '08:12',
  },
  {
    id: 'q8', ticketNumber: 'C001', patientName: 'Rogelio Mendez Jr.', patientAge: 7, phone: '09941234567',
    priority: 'P4_WALK_IN', status: 'WAITING', doctorId: 'd3',
    chiefComplaint: 'Fever and rash', createdAt: '08:30',
  },
  {
    id: 'q9', ticketNumber: 'A006', patientName: 'Victorino Padilla', patientAge: 52, phone: '09051234568',
    priority: 'P4_WALK_IN', status: 'WAITING', doctorId: 'd1',
    chiefComplaint: 'Chest pain', createdAt: '08:35',
  },
  {
    id: 'q10', ticketNumber: 'A007', patientName: 'Natividad Espiritu', patientAge: 19, phone: '09161234568',
    priority: 'P4_WALK_IN', status: 'WAITING', doctorId: 'd1',
    chiefComplaint: 'Urinary tract infection symptoms', createdAt: '08:40',
  },
];

export const APPOINTMENTS: Appointment[] = [
  { id: 'ap1', patientId: 'p1', doctorId: 'd1', slotTime: '09:00', date: '2026-07-31', status: 'CONFIRMED' },
  { id: 'ap2', patientId: 'p2', doctorId: 'd2', slotTime: '09:30', date: '2026-07-31', status: 'CONFIRMED' },
  { id: 'ap3', patientId: 'p3', doctorId: 'd1', slotTime: '10:00', date: '2026-07-31', status: 'CONFIRMED' },
];

export const TIME_SLOTS = [
  '08:00', '08:30', '09:00', '09:30', '10:00', '10:30',
  '11:00', '11:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30',
];

export const PRIORITY_CONFIG = {
  P1_EMERGENCY: { label: 'Emergency', color: 'bg-red-600', text: 'text-red-600', badge: 'bg-red-100 text-red-700 border-red-300', border: 'border-l-red-600', dot: 'bg-red-500', order: 1 },
  P2_VULNERABLE: { label: 'Priority', color: 'bg-purple-600', text: 'text-purple-600', badge: 'bg-purple-100 text-purple-700 border-purple-300', border: 'border-l-purple-500', dot: 'bg-purple-500', order: 2 },
  P3_APPOINTMENT: { label: 'Appointment', color: 'bg-sky-600', text: 'text-sky-600', badge: 'bg-sky-100 text-sky-700 border-sky-300', border: 'border-l-sky-500', dot: 'bg-sky-500', order: 3 },
  P4_WALK_IN: { label: 'Walk-in', color: 'bg-slate-500', text: 'text-slate-500', badge: 'bg-slate-100 text-slate-600 border-slate-300', border: 'border-l-slate-400', dot: 'bg-slate-400', order: 4 },
};

export const STATUS_CONFIG = {
  WAITING: { label: 'Waiting', bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-500' },
  TRIAGED: { label: 'Triaged', bg: 'bg-blue-50', text: 'text-blue-700', dot: 'bg-blue-500' },
  IN_CONSULTATION: { label: 'In Consultation', bg: 'bg-teal-50', text: 'text-teal-700', dot: 'bg-teal-500' },
  ON_HOLD: { label: 'On Hold', bg: 'bg-orange-50', text: 'text-orange-700', dot: 'bg-orange-400' },
  COMPLETED: { label: 'Completed', bg: 'bg-green-50', text: 'text-green-700', dot: 'bg-green-500' },
  NO_SHOW: { label: 'No-Show', bg: 'bg-rose-50', text: 'text-rose-700', dot: 'bg-rose-400' },
  CANCELLED: { label: 'Cancelled', bg: 'bg-slate-50', text: 'text-slate-500', dot: 'bg-slate-300' },
};
