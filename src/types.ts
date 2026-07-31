export type Role = 'patient' | 'admin' | 'doctor';

export type QueueStatus =
  | 'WAITING'
  | 'TRIAGED'
  | 'IN_CONSULTATION'
  | 'ON_HOLD'
  | 'COMPLETED'
  | 'NO_SHOW'
  | 'CANCELLED';

export type PriorityLevel = 'P1_EMERGENCY' | 'P2_VULNERABLE' | 'P3_APPOINTMENT' | 'P4_WALK_IN';

export type Specialty = 'General Medicine' | 'Maternal Health' | 'Pediatrics' | 'Dental';

export interface Doctor {
  id: string;
  name: string;
  specialty: Specialty;
  roomNumber: string;
  available: boolean;
}

export interface Appointment {
  id: string;
  patientId: string;
  doctorId: string;
  slotTime: string;
  date: string;
  status: 'CONFIRMED' | 'CANCELLED' | 'COMPLETED';
}

export interface QueueTicket {
  id: string;
  ticketNumber: string;
  patientName: string;
  patientAge: number;
  phone: string;
  priority: PriorityLevel;
  status: QueueStatus;
  doctorId: string;
  appointmentId?: string;
  chiefComplaint?: string;
  calledAt?: string;
  createdAt: string;
  isOnHold?: boolean;
  holdReason?: string;
}

export interface TimeSlot {
  time: string;
  available: boolean;
  bookedCount: number;
  maxCapacity: number;
}
