import React, { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  Clock,
  Eye,
  EyeOff,
  FileEdit,
  LayoutDashboard,
  Loader2,
  Lock,
  LogOut,
  Mail,
  Sliders,
  Sparkles,
  Users,
  Video,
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

export const AdminPage: React.FC = () => {
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [adminUser, setAdminUser] = useState<{ username: string; role: string } | null>(null);

  const [username, setUsername] = useState('dr.sudheer');
  const [password, setPassword] = useState('kolors123');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loggingIn, setLoggingIn] = useState(false);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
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
      fetchDashboardData().catch(() => { });
    }
  }, [adminUser, fetchDashboardData]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoggingIn(true);
    try {
      const res = await api.adminLogin(username.trim(), password);
      setAdminUser(res.admin);
      setPassword('');
    } catch (err) {
      setLoginError(err instanceof Error ? err.message : 'Login failed.');
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await api.adminLogout();
    setAdminUser(null);
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-[#123C3A]" />
      </div>
    );
  }

  // Protected Admin Login Gate
  if (!adminUser) {
    return (
      <>
        <SEOHead
          title="Doctor Admin Portal | Dr. Kanugula Sudheer"
          description="Protected practice administration portal."
        />
        <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-8 shadow-lg border border-slate-200 space-y-6">
            <div className="flex items-center gap-3">
              <BrandMonogram variant="dark" size="md" />
              <div>
                <h1 className="font-heading text-xl font-bold text-slate-900">
                  Doctor Admin Portal
                </h1>
                <p className="text-xs text-slate-500">Dr. Kanugula Sudheer • Practice Console</p>
              </div>
            </div>

            {loginError && (
              <div className="rounded-xl bg-red-50 border border-red-200 p-3 text-xs text-red-700 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0" />
                <span>{loginError}</span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                  Username
                </label>
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="Enter admin username"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm focus:border-[#1C7770] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 pr-10 text-sm focus:border-[#1C7770] focus:outline-none"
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
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#123C3A] px-5 py-3 text-sm font-semibold text-white hover:bg-[#1C7770] disabled:opacity-60 transition-colors"
              >
                <Lock className="h-4 w-4 text-[#B9E4D8]" />
                <span>{loggingIn ? 'Signing in...' : 'Sign In to Dashboard'}</span>
              </button>
            </form>

            {/* Pre-populated Test Credentials Helper */}
            <div className="rounded-xl bg-[#F8FAF9] border border-[#123C3A]/12 p-4 space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-bold uppercase tracking-wider text-[#123C3A] flex items-center gap-1.5">
                  <Sparkles className="h-3.5 w-3.5 text-[#1C7770]" />
                  Test Doctor Credentials
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setUsername('dr.sudheer');
                    setPassword('kolors123');
                  }}
                  className="font-semibold text-[#1C7770] hover:underline"
                >
                  Fill Credentials
                </button>
              </div>
              <div className="grid grid-cols-2 gap-2 text-slate-600">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-slate-400 block">
                    Username
                  </span>
                  <code className="font-mono font-semibold text-[#123C3A]">dr.sudheer</code>
                </div>
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-slate-400 block">
                    Password
                  </span>
                  <code className="font-mono font-semibold text-[#123C3A]">kolors123</code>
                </div>
              </div>
              <p className="text-[11px] text-slate-500">
                Pre-filled for easy testing. Update <code className="font-mono">ADMIN_PASSWORD</code> in <code className="font-mono">.env</code> before production.
              </p>
            </div>

            <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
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

  return (
    <>
      <SEOHead
        title="Practice Dashboard | Dr. Kanugula Sudheer"
        description="Manage appointments, schedule availability, video rooms, and clinic website content."
      />

      <div className="min-h-screen bg-slate-100 flex flex-col lg:flex-row">
        {/* Sidebar */}
        <aside className="lg:w-64 bg-[#0F2F2E] text-white flex flex-col justify-between shrink-0">
          <div className="p-5 space-y-6">
            <div className="flex items-center gap-3 pb-4 border-b border-white/10">
              <BrandMonogram variant="light" size="sm" />
              <div>
                <p className="font-heading text-sm font-bold text-white">Practice Console</p>
                <p className="text-[11px] text-[#B9E4D8]">{adminUser.username}</p>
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
                    className={`flex items-center justify-between gap-2.5 rounded-xl px-3.5 py-2.5 text-xs font-semibold whitespace-nowrap transition-colors ${active
                      ? 'bg-[#1C7770] text-white'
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

          <div className="p-4 border-t border-white/10 flex items-center justify-between gap-2 text-xs">
            <Link to="/" className="text-white/75 hover:text-white">
              View Public Site
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 px-3 py-1.5 font-semibold text-white hover:bg-white/20"
            >
              <LogOut className="h-3.5 w-3.5" /> Logout
            </button>
          </div>
        </aside>

        {/* Main Workspace */}
        <main className="flex-1 p-5 sm:p-8 space-y-6 overflow-x-hidden">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="font-heading text-2xl font-bold text-slate-900 capitalize">
                {activeTab === 'overview'
                  ? 'Practice Overview'
                  : activeTab === 'video'
                    ? 'Video Consultation Rooms'
                    : activeTab === 'patients'
                      ? 'Registered Mobile App Patients'
                      : activeTab === 'content'
                      ? 'Website Content Management'
                      : activeTab === 'messages'
                        ? 'Patient Contact Messages'
                        : `${activeTab} Management`}
              </h1>
              <p className="text-xs text-slate-500">Dr. Kanugula Sudheer • MD (General Medicine), FIAMS</p>
            </div>
          </div>

          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
                {[
                  { label: 'Total Appointments', value: stats.total, icon: <CalendarCheck className="h-4 w-4 text-slate-500" /> },
                  { label: "Today's Appointments", value: stats.today, icon: <Clock className="h-4 w-4 text-teal-600" /> },
                  { label: 'Upcoming', value: stats.upcoming, icon: <CalendarClock className="h-4 w-4 text-sky-600" /> },
                  { label: 'Pending Approval', value: stats.pending, icon: <AlertCircle className="h-4 w-4 text-amber-600" /> },
                  { label: 'Completed', value: stats.completed, icon: <CheckCircle2 className="h-4 w-4 text-emerald-600" /> },
                  { label: 'Cancelled / Rejected', value: stats.cancelled, icon: <XCircle className="h-4 w-4 text-rose-600" /> },
                ].map((metric) => (
                  <div
                    key={metric.label}
                    className="rounded-2xl bg-white p-4 border border-slate-200 space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-medium text-slate-500">{metric.label}</span>
                      {metric.icon}
                    </div>
                    <p className="font-heading text-2xl font-extrabold text-slate-900">
                      {metric.value}
                    </p>
                  </div>
                ))}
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
            <div className="rounded-2xl bg-white border border-slate-200 overflow-hidden">
              <div className="p-5 border-b border-slate-100 flex items-center justify-between">
                <div>
                  <h2 className="font-heading text-base font-bold text-slate-900">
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
            <div className="rounded-2xl bg-white border border-slate-200 divide-y divide-slate-100">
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
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${msg.status === 'unread'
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
    </>
  );
};
