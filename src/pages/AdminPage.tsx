import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowLeft,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  Clock,
  ExternalLink,
  Eye,
  EyeOff,
  FileEdit,
  KeyRound,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  Mail,
  RefreshCw,
  ShieldCheck,
  Sliders,
  Users,
  Video,
  X,
  XCircle,
} from 'lucide-react';
import { BrandMonogram } from '../components/BrandMonogram';
import { SEOHead } from '../components/SEOHead';
import { AdminAppointmentsPanel } from '../components/admin/AdminAppointmentsPanel';
import { AdminAvailabilityPanel } from '../components/admin/AdminAvailabilityPanel';
import { AdminContentPanel } from '../components/admin/AdminContentPanel';
import { AdminVideoPanel } from '../components/admin/AdminVideoPanel';
import { api } from '../services/api';
import { AdminOverviewStats, AppointmentRecord, ContactMessageRecord, RegisteredPatientRecord } from '../types';

type AdminTab = 'overview' | 'appointments' | 'patients' | 'availability' | 'video' | 'content' | 'messages';
type AuthView = 'login' | 'forgot_request' | 'forgot_verify';

export const AdminPage: React.FC = () => {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [adminUser, setAdminUser] = useState<{ username: string; role: string } | null>(null);

  // Auth / Login state
  const [authView, setAuthView] = useState<AuthView>('login');
  const [emailInput, setEmailInput] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginNotice, setLoginNotice] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  // Forgot-password state
  const [resetEmail, setResetEmail] = useState('');
  const [resetOtp, setResetOtp] = useState('');
  const [resetNewPassword, setResetNewPassword] = useState('');
  const [resetConfirmPassword, setResetConfirmPassword] = useState('');
  const [showResetPassword, setShowResetPassword] = useState(false);
  const [resetDevOtp, setResetDevOtp] = useState<string | null>(null);
  const [resetBusy, setResetBusy] = useState(false);

  // Change-password modal state (authenticated)
  const [showChangePwdModal, setShowChangePwdModal] = useState(false);
  const [currentPwd, setCurrentPwd] = useState('');
  const [newPwd, setNewPwd] = useState('');
  const [confirmNewPwd, setConfirmNewPwd] = useState('');
  const [pwdFeedback, setPwdFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);
  const [changingPwd, setChangingPwd] = useState(false);

  // Dashboard state
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState<AdminOverviewStats>({
    total: 0,
    today: 0,
    upcoming: 0,
    pending: 0,
    completed: 0,
    cancelled: 0,
  });
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [appointments, setAppointments] = useState<AppointmentRecord[]>([]);
  const [patients, setPatients] = useState<RegisteredPatientRecord[]>([]);
  const [messages, setMessages] = useState<ContactMessageRecord[]>([]);

  const [search, setSearch] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  const fetchDashboardData = useCallback(async () => {
    setRefreshing(true);
    try {
      const [ov, appts, msgs, pats] = await Promise.all([
        api.adminOverview(),
        api.adminAppointments({
          search,
          date: dateFilter,
          type: typeFilter,
          status: statusFilter,
        }),
        api.adminGetMessages(),
        api.adminGetPatients(),
      ]);
      setStats(ov.stats);
      setUnreadMessages(ov.unreadMessages);
      setAppointments(appts.appointments);
      setMessages(msgs.messages);
      setPatients(pats.patients);
    } finally {
      setRefreshing(false);
    }
  }, [search, dateFilter, typeFilter, statusFilter]);

  useEffect(() => {
    api
      .adminMe()
      .then((res) => {
        setAdminUser(res.admin);
      })
      .catch(() => {
        setAdminUser(null);
      })
      .finally(() => setCheckingAuth(false));
  }, []);

  useEffect(() => {
    if (adminUser) {
      fetchDashboardData().catch(() => {});
    }
  }, [adminUser, fetchDashboardData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginNotice(null);
    setLoggingIn(true);
    try {
      const res = await api.adminLogin(emailInput.trim(), password);
      setAdminUser(res.admin);
      setPassword('');
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Invalid credentials.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleRequestResetOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginNotice(null);
    setResetBusy(true);
    try {
      const targetEmail = resetEmail.trim().toLowerCase();
      const res = await api.adminRequestPasswordReset(targetEmail);
      setResetEmail(res.email);
      setResetDevOtp(res.devOtp || null);
      setLoginNotice(res.message);
      setAuthView('forgot_verify');
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Unable to send password reset code.');
    } finally {
      setResetBusy(false);
    }
  };

  const handleConfirmPasswordReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    if (resetNewPassword.length < 8) {
      setLoginError('New password must be at least 8 characters.');
      return;
    }
    if (resetNewPassword !== resetConfirmPassword) {
      setLoginError('Passwords do not match.');
      return;
    }
    setResetBusy(true);
    try {
      const res = await api.adminResetPassword({
        email: resetEmail.trim().toLowerCase(),
        otp: resetOtp.trim(),
        newPassword: resetNewPassword,
      });
      setEmailInput(resetEmail.trim().toLowerCase());
      setPassword('');
      setResetOtp('');
      setResetNewPassword('');
      setResetConfirmPassword('');
      setResetDevOtp(null);
      setAuthView('login');
      setLoginNotice(res.message);
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Unable to reset password.');
    } finally {
      setResetBusy(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdFeedback(null);
    if (newPwd.length < 8) {
      setPwdFeedback({ type: 'err', text: 'New password must be at least 8 characters.' });
      return;
    }
    if (newPwd !== confirmNewPwd) {
      setPwdFeedback({ type: 'err', text: 'New passwords do not match.' });
      return;
    }
    setChangingPwd(true);
    try {
      const res = await api.adminChangePassword({
        currentPassword: currentPwd,
        newPassword: newPwd,
      });
      setPwdFeedback({ type: 'ok', text: res.message });
      setCurrentPwd('');
      setNewPwd('');
      setConfirmNewPwd('');
    } catch (err) {
      setPwdFeedback({
        type: 'err',
        text: err instanceof Error ? err.message : 'Unable to update password.',
      });
    } finally {
      setChangingPwd(false);
    }
  };

  const handleLogout = async () => {
    await api.adminLogout();
    setAdminUser(null);
    setEmailInput('');
    setPassword('');
    setAuthView('login');
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-[#F4F7F6] flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#123C3A]" />
      </div>
    );
  }

  // Protected Admin Login & Password Recovery Gate
  if (!adminUser) {
    return (
      <>
        <SEOHead
          title="Doctor Admin Portal | Plus Sixty — Dr. Kanugula Sudheer"
          description="Protected clinical administration portal for Plus Sixty."
          canonicalPath="/admin"
          noindex
        />
        <div className="min-h-screen bg-gradient-to-br from-[#F4F7F6] via-[#EDF5F3] to-[#E3F0EC] flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl shadow-[#123C3A]/8 border border-[#123C3A]/10 space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <BrandMonogram variant="dark" size="md" />
                <div>
                  <h1 className="font-heading text-xl font-bold text-[#123C3A]">
                    Plus Sixty Console
                  </h1>
                  <p className="text-xs text-[#71817E]">Dr. Kanugula Sudheer • Admin Portal</p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-full bg-[#E8F5F1] px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-[#123C3A]">
                <ShieldCheck className="h-3 w-3 text-[#1C7770]" />
                Secure
              </span>
            </div>

            {loginError && (
              <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700 flex items-start gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{loginError}</span>
              </div>
            )}

            {loginNotice && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-3 text-xs text-emerald-800 flex items-start gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5 text-emerald-600" />
                <div>
                  <p>{loginNotice}</p>
                  {resetDevOtp && (
                    <p className="mt-1 font-mono font-bold text-[#123C3A]">
                      Demo Reset Code: {resetDevOtp}
                    </p>
                  )}
                </div>
              </div>
            )}

            {authView === 'login' && (
              <form onSubmit={handleLogin} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                    Admin Email
                  </label>
                  <input
                    type="email"
                    required
                    autoComplete="username"
                    value={emailInput}
                    onChange={(e) => setEmailInput(e.target.value)}
                    placeholder="plussixty9@gmail.com"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#1C7770] focus:outline-none"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600">
                      Password
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setLoginError(null);
                        setLoginNotice(null);
                        setResetEmail(emailInput.includes('@') ? emailInput : 'plussixty9@gmail.com');
                        setAuthView('forgot_request');
                      }}
                      className="text-xs font-semibold text-[#1C7770] hover:underline"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      autoComplete="current-password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter your password"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 pr-10 text-sm text-slate-900 focus:bg-white focus:border-[#1C7770] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={loggingIn}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#123C3A] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1C7770] disabled:opacity-60 transition-colors shadow-sm"
                >
                  <Lock className="h-4 w-4 text-[#B9E4D8]" />
                  <span>{loggingIn ? 'Signing in...' : 'Sign In to Dashboard'}</span>
                </button>
              </form>
            )}

            {authView === 'forgot_request' && (
              <form onSubmit={handleRequestResetOtp} className="space-y-4">
                <div className="space-y-1">
                  <h2 className="font-heading text-base font-bold text-[#123C3A]">
                    Reset Admin Password
                  </h2>
                  <p className="text-xs text-slate-500">
                    We will send a 6-digit verification code to your registered admin email via Brevo.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                    Registered Admin Email
                  </label>
                  <input
                    type="email"
                    required
                    value={resetEmail}
                    onChange={(e) => setResetEmail(e.target.value)}
                    placeholder="plussixty9@gmail.com"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#1C7770] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={resetBusy}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#123C3A] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1C7770] disabled:opacity-60 transition-colors"
                >
                  <Mail className="h-4 w-4 text-[#B9E4D8]" />
                  <span>{resetBusy ? 'Sending reset code...' : 'Send Reset Code to Email'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setLoginError(null);
                    setLoginNotice(null);
                    setAuthView('login');
                  }}
                  className="w-full inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#123C3A]"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Back to Sign In
                </button>
              </form>
            )}

            {authView === 'forgot_verify' && (
              <form onSubmit={handleConfirmPasswordReset} className="space-y-4">
                <div className="space-y-1">
                  <h2 className="font-heading text-base font-bold text-[#123C3A]">
                    Enter Code & New Password
                  </h2>
                  <p className="text-xs text-slate-500">
                    Enter the 6-digit code sent to <strong className="text-slate-700">{resetEmail}</strong>.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                    6-Digit Verification Code
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={resetOtp}
                    onChange={(e) => setResetOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                    placeholder="6-digit code"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm font-mono tracking-widest text-slate-900 focus:bg-white focus:border-[#1C7770] focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                    New Password (min 8 chars)
                  </label>
                  <div className="relative">
                    <input
                      type={showResetPassword ? 'text' : 'password'}
                      required
                      minLength={8}
                      value={resetNewPassword}
                      onChange={(e) => setResetNewPassword(e.target.value)}
                      placeholder="Create a strong password"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 pr-10 text-sm text-slate-900 focus:bg-white focus:border-[#1C7770] focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => setShowResetPassword((v) => !v)}
                      aria-label={showResetPassword ? 'Hide password' : 'Show password'}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                    >
                      {showResetPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                    Confirm New Password
                  </label>
                  <input
                    type={showResetPassword ? 'text' : 'password'}
                    required
                    minLength={8}
                    value={resetConfirmPassword}
                    onChange={(e) => setResetConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 text-sm text-slate-900 focus:bg-white focus:border-[#1C7770] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={resetBusy}
                  className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#123C3A] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1C7770] disabled:opacity-60 transition-colors"
                >
                  <KeyRound className="h-4 w-4 text-[#B9E4D8]" />
                  <span>{resetBusy ? 'Updating password...' : 'Update Password'}</span>
                </button>

                <div className="flex items-center justify-between text-xs pt-1">
                  <button
                    type="button"
                    onClick={() => setAuthView('forgot_request')}
                    className="font-semibold text-[#1C7770] hover:underline"
                  >
                    Resend code
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setLoginError(null);
                      setLoginNotice(null);
                      setAuthView('login');
                    }}
                    className="font-semibold text-slate-600 hover:text-[#123C3A]"
                  >
                    Back to Sign In
                  </button>
                </div>
              </form>
            )}

            <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
              <span>Authorized clinical personnel only</span>
              <Link to="/" className="font-semibold text-[#1C7770] hover:underline">
                ← Public Website
              </Link>
            </div>
          </div>
        </div>
      </>
    );
  }

  const NAV_TABS: Array<{ id: AdminTab; label: string; icon: React.ReactNode; badge?: number }> = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
    {
      id: 'appointments',
      label: 'Appointments',
      icon: <CalendarCheck className="h-4 w-4" />,
      badge: stats.pending || undefined,
    },
    {
      id: 'patients',
      label: 'App Patients',
      icon: <Users className="h-4 w-4" />,
      badge: patients.length || undefined,
    },
    { id: 'availability', label: 'Availability', icon: <Sliders className="h-4 w-4" /> },
    { id: 'video', label: 'Video Consultations', icon: <Video className="h-4 w-4" /> },
    { id: 'content', label: 'Website Content', icon: <FileEdit className="h-4 w-4" /> },
    {
      id: 'messages',
      label: 'Contact Inbox',
      icon: <Mail className="h-4 w-4" />,
      badge: unreadMessages || undefined,
    },
  ];

  const TAB_HEADINGS: Record<AdminTab, { title: string; subtitle: string }> = {
    overview: {
      title: 'Practice Overview',
      subtitle: 'Live appointment summary, recent bookings, and quick schedule actions',
    },
    appointments: {
      title: 'Appointments',
      subtitle: 'Search, filter, approve, reschedule, or manage patient visits',
    },
    patients: {
      title: 'Registered App Patients',
      subtitle: 'Patients verified via Email OTP on the Plus Sixty Android & iOS apps',
    },
    availability: {
      title: 'Clinic & Video Availability',
      subtitle: 'Configure consultation days, hours, slot intervals, and blocked dates',
    },
    video: {
      title: 'Video Consultation Rooms',
      subtitle: 'Launch encrypted doctor video rooms and manage joining links',
    },
    content: {
      title: 'Website Content & Fees',
      subtitle: 'Update doctor profile, Visakhapatnam clinic info, consultation fees, and articles',
    },
    messages: {
      title: 'Contact Inbox',
      subtitle: 'Review enquiries submitted through plussixty.in',
    },
  };

  return (
    <>
      <SEOHead
        title="Practice Dashboard | Plus Sixty — Dr. Kanugula Sudheer"
        description="Manage appointments, schedule availability, video rooms, and clinic website content."
        canonicalPath="/admin"
        noindex
      />

      <div className="min-h-screen bg-[#F4F7F6] flex flex-col lg:flex-row">
        {/* Sidebar */}
        <aside className="lg:w-64 bg-[#0F2F2E] text-white flex flex-col justify-between shrink-0 lg:sticky lg:top-0 lg:h-screen">
          <div className="p-5 space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-white/10">
              <BrandMonogram variant="light" size="sm" />
              <div className="min-w-0">
                <p className="font-heading text-sm font-bold text-white truncate">Plus Sixty Console</p>
                <p className="text-[11px] text-[#B9E4D8] truncate">{adminUser.username}</p>
              </div>
            </div>

            <nav className="flex lg:flex-col gap-1 overflow-x-auto pb-1 lg:pb-0">
              {NAV_TABS.map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold whitespace-nowrap transition-all ${
                      active
                        ? 'bg-[#1C7770] text-white shadow-sm'
                        : 'text-white/75 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5">
                      {tab.icon}
                      <span>{tab.label}</span>
                    </span>
                    {tab.badge ? (
                      <span className="rounded-full bg-[#B9E4D8] text-[#123C3A] px-2 py-0.5 text-[10px] font-bold">
                        {tab.badge}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </nav>
          </div>

          <div className="p-4 border-t border-white/10 space-y-2.5">
            <button
              type="button"
              onClick={() => {
                setPwdFeedback(null);
                setShowChangePwdModal(true);
              }}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-white/8 px-3 py-2 text-xs font-semibold text-white/90 hover:bg-white/15 transition-colors"
            >
              <KeyRound className="h-3.5 w-3.5 text-[#B9E4D8]" />
              <span>Change Password</span>
            </button>
            <div className="flex items-center justify-between gap-2 text-xs pt-1">
              <Link
                to="/"
                className="inline-flex items-center gap-1 text-white/75 hover:text-white"
              >
                <span>Public Site</span>
                <ExternalLink className="h-3 w-3" />
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 font-semibold text-white hover:bg-white/20"
              >
                <LogOut className="h-3.5 w-3.5" /> Logout
              </button>
            </div>
          </div>
        </aside>

        {/* Main Workspace */}
        <div className="flex-1 flex flex-col min-w-0">
          <header className="sticky top-0 z-20 bg-white/90 backdrop-blur border-b border-slate-200/80 px-5 sm:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="font-heading text-xl sm:text-2xl font-bold text-[#123C3A]">
                {TAB_HEADINGS[activeTab].title}
              </h1>
              <p className="text-xs text-[#71817E]">{TAB_HEADINGS[activeTab].subtitle}</p>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => fetchDashboardData().catch(() => {})}
                disabled={refreshing}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 disabled:opacity-60"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin text-[#1C7770]' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>
          </header>

          <main className="flex-1 p-5 sm:p-8 space-y-6 overflow-x-hidden">
            {activeTab === 'overview' && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
                  {[
                    {
                      label: 'Total',
                      value: stats.total,
                      icon: <CalendarCheck className="h-4 w-4 text-[#123C3A]" />,
                      accent: 'bg-[#EDF5F3]',
                    },
                    {
                      label: "Today's",
                      value: stats.today,
                      icon: <Clock className="h-4 w-4 text-teal-700" />,
                      accent: 'bg-teal-50',
                    },
                    {
                      label: 'Upcoming',
                      value: stats.upcoming,
                      icon: <CalendarClock className="h-4 w-4 text-sky-700" />,
                      accent: 'bg-sky-50',
                    },
                    {
                      label: 'Pending',
                      value: stats.pending,
                      icon: <AlertCircle className="h-4 w-4 text-amber-700" />,
                      accent: 'bg-amber-50',
                    },
                    {
                      label: 'Completed',
                      value: stats.completed,
                      icon: <CheckCircle2 className="h-4 w-4 text-emerald-700" />,
                      accent: 'bg-emerald-50',
                    },
                    {
                      label: 'Cancelled',
                      value: stats.cancelled,
                      icon: <XCircle className="h-4 w-4 text-rose-700" />,
                      accent: 'bg-rose-50',
                    },
                  ].map((metric) => (
                    <div
                      key={metric.label}
                      className="rounded-2xl bg-white p-4 border border-slate-200/80 shadow-xs space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-slate-500">{metric.label}</span>
                        <span className={`h-8 w-8 rounded-xl ${metric.accent} flex items-center justify-center`}>
                          {metric.icon}
                        </span>
                      </div>
                      <p className="font-heading text-2xl font-extrabold text-[#123C3A]">
                        {metric.value}
                      </p>
                    </div>
                  ))}
                </div>

                {/* Quick Actions Strip */}
                <div className="rounded-2xl bg-white p-4 border border-slate-200/80 flex flex-wrap items-center justify-between gap-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    Quick Practice Actions
                  </span>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab('video')}
                      className="inline-flex items-center gap-1.5 rounded-xl bg-[#123C3A] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#1C7770]"
                    >
                      <Video className="h-3.5 w-3.5 text-[#B9E4D8]" /> Open Video Rooms
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('availability')}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      <Sliders className="h-3.5 w-3.5" /> Edit Schedule & Block Dates
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('content')}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                    >
                      <FileEdit className="h-3.5 w-3.5" /> Edit Consultation Fees & Content
                    </button>
                  </div>
                </div>

                <AdminAppointmentsPanel
                  appointments={appointments.slice(0, 10)}
                  onRefresh={fetchDashboardData}
                  search={search}
                  setSearch={setSearch}
                  dateFilter={dateFilter}
                  setDateFilter={setDateFilter}
                  typeFilter={typeFilter}
                  setTypeFilter={setTypeFilter}
                  statusFilter={statusFilter}
                  setStatusFilter={setStatusFilter}
                />
              </div>
            )}

            {activeTab === 'appointments' && (
              <AdminAppointmentsPanel
                appointments={appointments}
                onRefresh={fetchDashboardData}
                search={search}
                setSearch={setSearch}
                dateFilter={dateFilter}
                setDateFilter={setDateFilter}
                typeFilter={typeFilter}
                setTypeFilter={setTypeFilter}
                statusFilter={statusFilter}
                setStatusFilter={setStatusFilter}
              />
            )}

            {activeTab === 'patients' && (
              <div className="rounded-2xl bg-white border border-slate-200/80 overflow-hidden shadow-xs">
                <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                  <div>
                    <h2 className="font-heading text-base font-bold text-[#123C3A]">
                      Registered Patient Accounts
                    </h2>
                    <p className="text-xs text-slate-500">
                      Patients registered via Email + OTP on the Native Android & iOS apps
                    </p>
                  </div>
                  <span className="rounded-full bg-[#EDF5F3] px-3 py-1 text-xs font-bold text-[#123C3A]">
                    {patients.length} total
                  </span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-sm">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500">
                        <th className="py-3 px-4 font-semibold">Patient</th>
                        <th className="py-3 px-4 font-semibold">Email & Phone</th>
                        <th className="py-3 px-4 font-semibold">Age / Gender</th>
                        <th className="py-3 px-4 font-semibold">Blood & City</th>
                        <th className="py-3 px-4 font-semibold">Joined</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {patients.length === 0 ? (
                        <tr>
                          <td colSpan={5} className="py-10 text-center text-slate-500 text-sm">
                            No patients registered via Email + OTP yet.
                          </td>
                        </tr>
                      ) : (
                        patients.map((p) => (
                          <tr key={p.id} className="hover:bg-slate-50/70">
                            <td className="py-3 px-4 font-semibold text-slate-900">{p.fullName}</td>
                            <td className="py-3 px-4">
                              <div className="text-slate-800">{p.email}</div>
                              <div className="text-xs text-slate-500">{p.phone}</div>
                            </td>
                            <td className="py-3 px-4 text-slate-700">
                              {p.age} yrs • {p.gender}
                            </td>
                            <td className="py-3 px-4 text-slate-700">
                              {p.bloodGroup || '—'} • {p.city || '—'}
                            </td>
                            <td className="py-3 px-4 text-xs text-slate-500">
                              {new Date(p.createdAt).toLocaleDateString()}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {activeTab === 'availability' && <AdminAvailabilityPanel />}

            {activeTab === 'video' && (
              <AdminVideoPanel appointments={appointments} onRefresh={fetchDashboardData} />
            )}

            {activeTab === 'content' && <AdminContentPanel />}

            {activeTab === 'messages' && (
              <div className="rounded-2xl bg-white border border-slate-200/80 divide-y divide-slate-100 shadow-xs">
                {messages.length === 0 ? (
                  <div className="p-10 text-center text-sm text-slate-500">
                    No patient contact messages received yet.
                  </div>
                ) : (
                  messages.map((msg) => (
                    <div key={msg.id} className="p-5 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-slate-900">{msg.name}</span>
                          <span
                            className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                              msg.status === 'unread'
                                ? 'bg-amber-100 text-amber-800'
                                : 'bg-slate-100 text-slate-600'
                            }`}
                          >
                            {msg.status}
                          </span>
                        </div>
                        <p className="text-xs text-slate-500">
                          {msg.phone}
                          {msg.email ? ` • ${msg.email}` : ''} • {new Date(msg.created_at).toLocaleString()}
                        </p>
                        <p className="text-sm text-slate-700 pt-1">{msg.message}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          api
                            .adminUpdateMessageStatus(msg.id, msg.status === 'unread' ? 'read' : 'unread')
                            .then(fetchDashboardData)
                        }
                        className="shrink-0 rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Mark {msg.status === 'unread' ? 'Read' : 'Unread'}
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Change Password Modal */}
      {showChangePwdModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl border border-slate-200 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="h-9 w-9 rounded-xl bg-[#EDF5F3] flex items-center justify-center">
                  <KeyRound className="h-4 w-4 text-[#1C7770]" />
                </span>
                <div>
                  <h2 className="font-heading text-base font-bold text-[#123C3A]">
                    Change Admin Password
                  </h2>
                  <p className="text-xs text-slate-500">{adminUser.username}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowChangePwdModal(false)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {pwdFeedback && (
              <div
                className={`rounded-xl border p-3 text-xs ${
                  pwdFeedback.type === 'ok'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-red-50 border-red-200 text-red-700'
                }`}
              >
                {pwdFeedback.text}
              </div>
            )}

            <form onSubmit={handleChangePassword} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                  Current Password
                </label>
                <input
                  type="password"
                  required
                  value={currentPwd}
                  onChange={(e) => setCurrentPwd(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#1C7770] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                  New Password (min 8 characters)
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={newPwd}
                  onChange={(e) => setNewPwd(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#1C7770] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  required
                  minLength={8}
                  value={confirmNewPwd}
                  onChange={(e) => setConfirmNewPwd(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#1C7770] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setShowChangePwdModal(false)}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                >
                  Close
                </button>
                <button
                  type="submit"
                  disabled={changingPwd}
                  className="rounded-xl bg-[#123C3A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1C7770] disabled:opacity-60"
                >
                  {changingPwd ? 'Updating...' : 'Save Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
};
