export type ConsultationType = 'in_person' | 'online_video';

export type AppointmentStatus = 'pending' | 'confirmed' | 'completed' | 'cancelled' | 'rejected';

export type VideoRoomStatus =
  | 'not_applicable'
  | 'pending_approval'
  | 'ready'
  | 'live'
  | 'ended'
  | 'revoked';

export interface MedicalService {
  slug: string;
  title: string;
  shortDescription: string;
  overview: string;
  whenToSeekAdvice: string[];
  imageUrl: string;
}

export interface SiteConfig {
  doctor: {
    name: string;
    qualifications: string;
    specialization: string;
    location: string;
    phone: string;
    whatsappNumber: string;
    email: string;
    yearsExperience: string;
    hospitalAffiliations: string;
    registrationNumber: string;
    awards: string;
    shortBio: string;
    detailedBio: string;
    communicationPhilosophy: string;
  };
  clinic: {
    clinicName: string;
    clinicAddress: string;
    clinicHoursNote: string;
    consultationFeeInPerson: string;
    consultationFeeVideo: string;
    googleMapsEmbedUrl: string;
    cancellationPolicy: string;
    reschedulingPolicy: string;
  };
  consultations: {
    inPersonOverview: string;
    onlineOverview: string;
  };
  services: MedicalService[];
}

export interface HealthArticle {
  id: number;
  slug: string;
  title: string;
  category: string;
  summary: string;
  content: string;
  imageUrl: string;
  readTime: string;
  featured: boolean;
  published?: boolean;
  reviewStatus: string;
  createdAt?: string;
}

export interface SlotInfo {
  time: string;
  label: string;
  available: boolean;
  reason?: 'booked' | 'blocked' | 'past';
}

export interface CalendarDayStatus {
  date: string;
  available: boolean;
  availableCount: number;
  reason?: string;
}

export interface AppointmentRecord {
  id?: number;
  bookingRef: string;
  consultationType: ConsultationType;
  appointmentDate: string;
  timeSlot: string;
  patientName: string;
  patientPhone: string;
  patientEmail: string;
  patientAge: number;
  patientGender: string;
  reason: string;
  visitType: string;
  status: AppointmentStatus;
  notes?: string;
  videoRoomCode?: string;
  videoPatientToken?: string;
  videoRoomStatus?: VideoRoomStatus;
  paymentStatus?: 'unpaid' | 'paid' | 'refund_pending' | 'refunded' | 'not_required';
  paymentAmountInr?: number;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  lookupSig?: string;
  createdAt?: string;
}

export interface PaymentPublicConfig {
  enabled: boolean;
  mode: 'test' | 'live' | 'disabled';
  keyId: string | null;
  currency: 'INR';
  inPersonFeeInr: number;
  videoFeeInr: number;
  clinicName: string;
}

export interface AvailabilitySetting {
  mode: ConsultationType;
  enabledDays: number[];
  startTime: string;
  endTime: string;
  slotDurationMinutes: number;
}

export interface BlockedDateRecord {
  id: number;
  date: string;
  mode: string;
  reason: string;
}

export interface BlockedSlotRecord {
  id: number;
  date: string;
  time_slot: string;
  mode: string;
  reason: string;
}

export interface ContactMessageRecord {
  id: number;
  name: string;
  phone: string;
  email: string;
  message: string;
  status: 'unread' | 'read';
  created_at: string;
}

export interface AdminOverviewStats {
  total: number;
  today: number;
  upcoming: number;
  pending: number;
  completed: number;
  cancelled: number;
}

export interface RegisteredPatientRecord {
  id: number;
  email: string;
  fullName: string;
  phone: string;
  age: number;
  gender: string;
  bloodGroup: string;
  city: string;
  createdAt: string;
}
