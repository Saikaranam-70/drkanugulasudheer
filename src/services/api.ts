import {
  AdminOverviewStats,
  AppointmentRecord,
  AvailabilitySetting,
  BlockedDateRecord,
  BlockedSlotRecord,
  CalendarDayStatus,
  ConsultationType,
  ContactMessageRecord,
  HealthArticle,
  RegisteredPatientRecord,
  SiteConfig,
  SlotInfo,
  PaymentPublicConfig,
} from '../types';

const ADMIN_TOKEN_KEY = 'ks_admin_jwt';
const API_BASE = (import.meta.env.VITE_API_URL || '').replace(/\/+$/, '');

export function getStoredAdminToken(): string | null {
  return localStorage.getItem(ADMIN_TOKEN_KEY);
}

export function setStoredAdminToken(token: string | null): void {
  if (token) {
    localStorage.setItem(ADMIN_TOKEN_KEY, token);
  } else {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
  }
}

async function request<T>(url: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredAdminToken();
  const headers = new Headers(options.headers);
  if (!headers.has('Content-Type') && options.body) {
    headers.set('Content-Type', 'application/json');
  }
  if (token && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${token}`);
  }

    const targetUrl = url.startsWith('http') ? url : `${API_BASE}${url}`;
    const response = await fetch(targetUrl, {
      ...options,
      headers,
      credentials: 'include',
    });

    const data = await response.json().catch(() => ({}));
    if(!response.ok) {
      throw new Error((data as { error?: string }).error || `Request failed (${response.status})`);
}
return data as T;
}

export const api = {
  // Public
  getPublicConfig: () => request<{ config: SiteConfig }>('/api/public/config'),

  getArticles: (params?: { category?: string; search?: string }) => {
    const qs = new URLSearchParams();
    if (params?.category && params.category !== 'All') qs.set('category', params.category);
    if (params?.search) qs.set('search', params.search);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request<{ articles: HealthArticle[] }>(`/api/public/articles${suffix}`);
  },

  getArticleBySlug: (slug: string) =>
    request<{ article: HealthArticle; related: HealthArticle[] }>(`/api/public/articles/${encodeURIComponent(slug)}`),

  getCalendarMonth: (month: string, type: ConsultationType) =>
    request<{ month: string; mode: ConsultationType; days: CalendarDayStatus[] }>(
      `/api/appointments/calendar-month?month=${encodeURIComponent(month)}&type=${encodeURIComponent(type)}`
    ),

  getSlotAvailability: (date: string, type: ConsultationType) =>
    request<{ date: string; mode: ConsultationType; isAvailableDay: boolean; blockedReason?: string; slots: SlotInfo[] }>(
      `/api/appointments/availability?date=${encodeURIComponent(date)}&type=${encodeURIComponent(type)}`
    ),

  createAppointment: (payload: {
    consultationType: ConsultationType;
    appointmentDate: string;
    timeSlot: string;
    patientName: string;
    patientPhone: string;
    patientEmail?: string;
    patientAge: number;
    patientGender: string;
    reason: string;
    visitType: string;
  }) =>
    request<{ appointment: AppointmentRecord }>('/api/appointments', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getPaymentConfig: () => request<PaymentPublicConfig>('/api/payments/config'),

  createPaymentOrder: (payload: {
    consultationType: ConsultationType;
    appointmentDate: string;
    timeSlot: string;
    patientName: string;
    patientPhone: string;
    patientEmail?: string;
  }) =>
    request<{
      orderId: string;
      amountPaise: number;
      amountInr: number;
      currency: string;
      keyId: string;
      clinicName: string;
      mode: string;
    }>('/api/payments/create-order', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  verifyAndBookPayment: (payload: {
    consultationType: ConsultationType;
    appointmentDate: string;
    timeSlot: string;
    patientName: string;
    patientPhone: string;
    patientEmail?: string;
    patientAge: number;
    patientGender: string;
    reason: string;
    visitType: string;
    razorpayOrderId: string;
    razorpayPaymentId: string;
    razorpaySignature: string;
  }) =>
    request<{ appointment: AppointmentRecord }>('/api/payments/verify-and-book', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  requestPatientOtp: (email: string) =>
    request<{ ok: boolean; email: string; deliveredVia: string; devOtp?: string; message: string }>(
      '/api/patient/auth/request-otp',
      {
        method: 'POST',
        body: JSON.stringify({ email }),
      }
    ),

  verifyPatientOtp: (email: string, otp: string) =>
    request<{ isNewUser: boolean; token?: string; email?: string }>(
      '/api/patient/auth/verify-otp',
      {
        method: 'POST',
        body: JSON.stringify({ email, otp }),
      }
    ),

  deletePatientAccountWithToken: (token: string) =>
    request<{ ok: boolean; message: string }>('/api/patient/me', {
      method: 'DELETE',
      headers: { Authorization: `Bearer ${token}` },
    }),

  getAppointmentConfirmation: (params: { ref: string; sig?: string; phone?: string }) => {
    const qs = new URLSearchParams({ ref: params.ref });
    if (params.sig) qs.set('sig', params.sig);
    if (params.phone) qs.set('phone', params.phone);
    return request<{ appointment: AppointmentRecord }>(`/api/appointments/confirmation?${qs.toString()}`);
  },

  verifyVideoRoom: (payload: {
    bookingRef?: string;
    phone?: string;
    roomCode?: string;
    token?: string;
    role?: 'patient' | 'doctor';
  }) =>
    request<{
      verified: boolean;
      role: 'patient' | 'doctor';
      wsToken: string;
      room: {
        roomCode: string;
        bookingRef: string;
        patientName: string;
        appointmentDate: string;
        timeSlot: string;
        reason?: string;
        status: string;
        videoRoomStatus: string;
      };
    }>('/api/video/verify', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  submitContact: (payload: { name: string; phone: string; email?: string; message: string }) =>
    request<{ ok: boolean; message: string }>('/api/contact', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  // Admin
  adminLogin: async (username: string, password: string) => {
    const res = await request<{ token: string; admin: { username: string; role: string } }>('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    setStoredAdminToken(res.token);
    return res;
  },

  adminRequestPasswordReset: (email: string) =>
    request<{ ok: boolean; email: string; deliveredVia: string; devOtp?: string; message: string }>(
      '/api/admin/forgot-password/request',
      {
        method: 'POST',
        body: JSON.stringify({ email }),
      }
    ),

  adminResetPassword: (payload: { email: string; otp: string; newPassword: string }) =>
    request<{ ok: boolean; message: string }>('/api/admin/forgot-password/reset', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  adminChangePassword: (payload: { currentPassword: string; newPassword: string }) =>
    request<{ ok: boolean; message: string }>('/api/admin/change-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  adminLogout: async () => {
    try {
      await request('/api/admin/logout', { method: 'POST' });
    } finally {
      setStoredAdminToken(null);
    }
  },

  adminMe: () => request<{ admin: { username: string; role: string } }>('/api/admin/me'),

  adminOverview: () => request<{ stats: AdminOverviewStats; unreadMessages: number }>('/api/admin/overview'),

  adminAppointments: (filters?: { search?: string; date?: string; type?: string; status?: string }) => {
    const qs = new URLSearchParams();
    if (filters?.search) qs.set('search', filters.search);
    if (filters?.date) qs.set('date', filters.date);
    if (filters?.type && filters.type !== 'all') qs.set('type', filters.type);
    if (filters?.status && filters.status !== 'all') qs.set('status', filters.status);
    const suffix = qs.toString() ? `?${qs.toString()}` : '';
    return request<{ appointments: AppointmentRecord[] }>(`/api/admin/appointments${suffix}`);
  },

  adminUpdateAppointment: (
    id: number,
    payload: {
      status?: string;
      appointmentDate?: string;
      timeSlot?: string;
      notes?: string;
      videoRoomStatus?: string;
      createVideoRoom?: boolean;
    }
  ) =>
    request<{ appointment: AppointmentRecord }>(`/api/admin/appointments/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(payload),
    }),

  adminGetAvailability: () =>
    request<{
      settings: AvailabilitySetting[];
      blockedDates: BlockedDateRecord[];
      blockedSlots: BlockedSlotRecord[];
    }>('/api/admin/availability'),

  adminSaveAvailability: (payload: AvailabilitySetting) =>
    request<{ ok: boolean }>('/api/admin/availability', {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  adminAddBlockedDate: (payload: { date: string; mode: string; reason: string }) =>
    request<{ ok: boolean }>('/api/admin/blocked-dates', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  adminRemoveBlockedDate: (id: number) =>
    request<{ ok: boolean }>(`/api/admin/blocked-dates/${id}`, { method: 'DELETE' }),

  adminAddBlockedSlot: (payload: { date: string; timeSlot: string; mode: string; reason: string }) =>
    request<{ ok: boolean }>('/api/admin/blocked-slots', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  adminRemoveBlockedSlot: (id: number) =>
    request<{ ok: boolean }>(`/api/admin/blocked-slots/${id}`, { method: 'DELETE' }),

  adminUpdateConfig: (config: SiteConfig) =>
    request<{ ok: boolean; config: SiteConfig }>('/api/admin/config', {
      method: 'PUT',
      body: JSON.stringify({ config }),
    }),

  adminGetArticles: () => request<{ articles: HealthArticle[] }>('/api/admin/articles'),

  adminCreateArticle: (payload: Omit<HealthArticle, 'id' | 'slug'>) =>
    request<{ ok: boolean; slug: string }>('/api/admin/articles', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  adminUpdateArticle: (id: number, payload: Omit<HealthArticle, 'id' | 'slug'>) =>
    request<{ ok: boolean }>(`/api/admin/articles/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  adminDeleteArticle: (id: number) =>
    request<{ ok: boolean }>(`/api/admin/articles/${id}`, { method: 'DELETE' }),

  adminGetMessages: () => request<{ messages: ContactMessageRecord[] }>('/api/admin/messages'),

  adminGetPatients: () => request<{ patients: RegisteredPatientRecord[] }>('/api/admin/patients'),

  adminUpdateMessageStatus: (id: number, status: 'read' | 'unread') =>
    request<{ ok: boolean }>(`/api/admin/messages/${id}`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    }),
};
