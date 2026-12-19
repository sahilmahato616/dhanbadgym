import React, { useMemo } from 'react';
import {
  Activity,
  AlertCircle,
  Calendar,
  CreditCard,
  Dumbbell,
  Inbox,
  TrendingUp,
  UserPlus,
  Users,
} from 'lucide-react';
import {
  ActivityLog,
  AttendanceRecord,
  EnquiryRecord,
  MemberRecord,
  PaymentRecord,
  TrainerRecord,
} from '../../types';

interface AdminOverviewTabProps {
  members: MemberRecord[];
  trainers: TrainerRecord[];
  attendance: AttendanceRecord[];
  enquiries: EnquiryRecord[];
  payments: PaymentRecord[];
  activityLogs: ActivityLog[];
  onQuickJump: (tab: string) => void;
}

export const AdminOverviewTab: React.FC<AdminOverviewTabProps> = ({
  members,
  trainers,
  attendance,
  enquiries,
  payments,
  activityLogs,
  onQuickJump,
}) => {
  const todayIso = new Date().toISOString().slice(0, 10);
  const currentMonth = todayIso.slice(0, 7);

  const stats = useMemo(() => {
    const activeMembers = members.filter((m) => m.status === 'Active').length;
    const expiredMembers = members.filter(
      (m) => m.status === 'Expired' || m.status === 'Expiring Soon' || (m.expiryDate && m.expiryDate < todayIso)
    ).length;

    const newRegistrations = members.filter((m) => {
      if (m.status === 'Pending') return true;
      if (m.startDate && m.startDate.slice(0, 7) === currentMonth) return true;
      return false;
    }).length;

    const todayPresent = attendance.filter(
      (a) => a.date === todayIso && a.status === 'Present'
    ).length;

    const newEnquiries = enquiries.filter((e) => e.status === 'New').length;

    const verifiedRevenue = payments
      .filter((p) => p.status === 'Verified Paid' && p.verifiedConfirmed)
      .reduce((sum, p) => sum + (Number(p.amountInr) || 0), 0);

    return {
      totalMembers: members.length,
      activeMembers,
      expiredMembers,
      newRegistrations,
      totalTrainers: trainers.filter((t) => t.active).length,
      todayPresent,
      totalEnquiries: enquiries.length,
      newEnquiries,
      totalPayments: payments.length,
      verifiedRevenue,
    };
  }, [members, trainers, attendance, enquiries, payments, todayIso, currentMonth]);

  // Last 7 days attendance bar chart data from real attendance records
  const last7DaysChart = useMemo(() => {
    const days: { date: string; label: string; count: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const iso = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' });
      const count = attendance.filter((a) => a.date === iso && a.status === 'Present').length;
      days.push({ date: iso, label, count });
    }
    const maxCount = Math.max(1, ...days.map((d) => d.count));
    return { days, maxCount };
  }, [attendance]);

  // Last 6 months verified payments bar chart from real payment records
  const last6MonthsRevenue = useMemo(() => {
    const months: { ym: string; label: string; amount: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const ym = d.toISOString().slice(0, 7);
      const label = d.toLocaleDateString('en-IN', { month: 'short' });
      const amount = payments
        .filter((p) => p.status === 'Verified Paid' && p.verifiedConfirmed && p.paymentDate.startsWith(ym))
        .reduce((sum, p) => sum + (Number(p.amountInr) || 0), 0);
      months.push({ ym, label, amount });
    }
    const maxAmount = Math.max(1, ...months.map((m) => m.amount));
    return { months, maxAmount };
  }, [payments]);

  const expiringAlerts = useMemo(() => {
    return members
      .filter((m) => {
        if (m.status === 'Expired' || m.status === 'Expiring Soon') return true;
        if (!m.expiryDate) return false;
        const diffDays = (new Date(m.expiryDate).getTime() - new Date(todayIso).getTime()) / 86400000;
        return diffDays <= 14;
      })
      .slice(0, 6);
  }, [members, todayIso]);

  return (
    <div className="space-y-8">
      {/* Live Database KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#111111] border border-white/15 p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-[#C7C7C7] uppercase tracking-wider">
            <span>Total Members</span>
            <Users className="w-4 h-4 text-[#E50920]" />
          </div>
          <p className="font-mono-tabular text-3xl font-bold text-white">{stats.totalMembers}</p>
          <p className="text-xs text-[#C7C7C7]">
            <span className="text-white font-semibold">{stats.activeMembers}</span> Active ·{' '}
            <span className="text-[#E50920] font-semibold">{stats.expiredMembers}</span> Expired/Alert
          </p>
        </div>

        <div className="bg-[#111111] border border-white/15 p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-[#C7C7C7] uppercase tracking-wider">
            <span>New Registrations</span>
            <UserPlus className="w-4 h-4 text-[#E50920]" />
          </div>
          <p className="font-mono-tabular text-3xl font-bold text-white">{stats.newRegistrations}</p>
          <p className="text-xs text-[#C7C7C7]">Joined this month or pending activation</p>
        </div>

        <div className="bg-[#111111] border border-white/15 p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-[#C7C7C7] uppercase tracking-wider">
            <span>Today&apos;s Attendance</span>
            <Calendar className="w-4 h-4 text-[#E50920]" />
          </div>
          <p className="font-mono-tabular text-3xl font-bold text-white">{stats.todayPresent}</p>
          <p className="text-xs text-[#C7C7C7]">
            Active Trainers: <span className="text-white font-semibold">{stats.totalTrainers}</span>
          </p>
        </div>

        <div className="bg-[#111111] border border-white/15 p-5 space-y-2">
          <div className="flex items-center justify-between text-xs text-[#C7C7C7] uppercase tracking-wider">
            <span>Verified Revenue</span>
            <CreditCard className="w-4 h-4 text-[#E50920]" />
          </div>
          <p className="font-mono-tabular text-3xl font-bold text-white">
            INR {stats.verifiedRevenue.toLocaleString('en-IN')}
          </p>
          <p className="text-xs text-[#C7C7C7]">
            {stats.totalPayments} payment records · {stats.newEnquiries} new enquiries
          </p>
        </div>
      </div>

      {/* Quick Action Metrics Strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <button
          type="button"
          onClick={() => onQuickJump('visual-editor')}
          className="bg-[#111111] border border-white/15 hover:border-[#E50920] p-4 text-left transition-colors"
        >
          <p className="text-xs text-[#E50920] font-semibold uppercase tracking-wider">Visual Builder</p>
          <p className="text-sm text-white font-medium mt-1">Edit Homepage Sections</p>
        </button>
        <button
          type="button"
          onClick={() => onQuickJump('members')}
          className="bg-[#111111] border border-white/15 hover:border-[#E50920] p-4 text-left transition-colors"
        >
          <p className="text-xs text-[#E50920] font-semibold uppercase tracking-wider">Memberships</p>
          <p className="text-sm text-white font-medium mt-1">
            {stats.expiredMembers} Renewals Needed
          </p>
        </button>
        <button
          type="button"
          onClick={() => onQuickJump('payments')}
          className="bg-[#111111] border border-white/15 hover:border-[#E50920] p-4 text-left transition-colors"
        >
          <p className="text-xs text-[#E50920] font-semibold uppercase tracking-wider">Payments</p>
          <p className="text-sm text-white font-medium mt-1">Verify &amp; Issue Receipts</p>
        </button>
        <button
          type="button"
          onClick={() => onQuickJump('enquiries')}
          className="bg-[#111111] border border-white/15 hover:border-[#E50920] p-4 text-left transition-colors"
        >
          <p className="text-xs text-[#E50920] font-semibold uppercase tracking-wider">Inbox</p>
          <p className="text-sm text-white font-medium mt-1">
            {stats.newEnquiries} Unread Enquiries
          </p>
        </button>
      </div>

      {/* Real Database Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* 7-Day Attendance SVG Chart */}
        <div className="bg-[#111111] border border-white/15 p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <Dumbbell className="w-4 h-4 text-[#E50920]" />
              <h2 className="font-display text-lg uppercase text-white">7-Day Attendance Trend</h2>
            </div>
            <span className="text-xs text-[#C7C7C7] font-mono-tabular">
              Total Logged: {attendance.length}
            </span>
          </div>

          <div className="grid grid-cols-7 gap-2 items-end h-44 pt-4">
            {last7DaysChart.days.map((d) => {
              const pct = Math.max(4, Math.round((d.count / last7DaysChart.maxCount) * 100));
              return (
                <div key={d.date} className="flex flex-col items-center justify-end h-full gap-1.5">
                  <span className="text-[11px] font-mono-tabular text-white">{d.count}</span>
                  <div className="w-full max-w-[34px] bg-[#080808] border border-white/10 h-28 flex items-end">
                    <div
                      className="w-full bg-[#E50920] transition-all"
                      style={{ height: `${d.count === 0 ? 3 : pct}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-[#C7C7C7] text-center leading-tight">
                    {d.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* 6-Month Verified Revenue SVG Chart */}
        <div className="bg-[#111111] border border-white/15 p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-[#E50920]" />
              <h2 className="font-display text-lg uppercase text-white">Monthly Verified Revenue</h2>
            </div>
            <span className="text-xs text-[#C7C7C7] font-mono-tabular">Last 6 Months</span>
          </div>

          <div className="grid grid-cols-6 gap-2 items-end h-44 pt-4">
            {last6MonthsRevenue.months.map((m) => {
              const pct = Math.max(4, Math.round((m.amount / last6MonthsRevenue.maxAmount) * 100));
              return (
                <div key={m.ym} className="flex flex-col items-center justify-end h-full gap-1.5">
                  <span className="text-[10px] font-mono-tabular text-white truncate max-w-full">
                    {m.amount > 0 ? `${Math.round(m.amount / 1000)}k` : '0'}
                  </span>
                  <div className="w-full max-w-[38px] bg-[#080808] border border-white/10 h-28 flex items-end">
                    <div
                      className="w-full bg-white transition-all"
                      style={{ height: `${m.amount === 0 ? 3 : pct}%` }}
                    />
                  </div>
                  <span className="text-[11px] text-[#C7C7C7] uppercase">{m.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Expiry Alerts + Recent Admin Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[#111111] border border-white/15 p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-[#E50920]" />
              <h2 className="font-display text-lg uppercase text-white">
                Expiry &amp; Renewal Watchlist
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onQuickJump('members')}
              className="text-xs uppercase font-semibold text-[#E50920] hover:text-white"
            >
              Manage All
            </button>
          </div>
          {expiringAlerts.length === 0 ? (
            <p className="text-sm text-[#C7C7C7]">
              All active members are within valid membership windows.
            </p>
          ) : (
            <div className="divide-y divide-white/10">
              {expiringAlerts.map((m) => (
                <div key={m.id} className="py-3 flex items-center justify-between gap-3 text-sm">
                  <div>
                    <p className="text-white font-semibold">{m.fullName}</p>
                    <p className="text-xs text-[#C7C7C7]">
                      {m.planName} · {m.email}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs font-mono-tabular text-[#E50920] font-semibold">
                      Exp: {m.expiryDate}
                    </p>
                    <p className="text-[11px] text-[#C7C7C7] uppercase">{m.status}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-[#111111] border border-white/15 p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <Activity className="w-4 h-4 text-[#E50920]" />
              <h2 className="font-display text-lg uppercase text-white">Recent Admin Activities</h2>
            </div>
            <button
              type="button"
              onClick={() => onQuickJump('security')}
              className="text-xs uppercase font-semibold text-[#E50920] hover:text-white"
            >
              Full Audit Log
            </button>
          </div>
          {activityLogs.length === 0 ? (
            <div className="flex items-center gap-3 text-sm text-[#C7C7C7]">
              <Inbox className="w-4 h-4 text-[#E50920]" />
              <span>Admin actions across CMS, members, and payments appear here automatically.</span>
            </div>
          ) : (
            <div className="divide-y divide-white/10 max-h-72 overflow-y-auto">
              {activityLogs.slice(0, 8).map((log) => (
                <div key={log.id} className="py-2.5 text-xs space-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-white font-semibold uppercase">{log.action}</span>
                    <span className="text-[#E50920] uppercase font-semibold">{log.module}</span>
                  </div>
                  <p className="text-[#C7C7C7]">{log.details}</p>
                  <p className="text-[11px] text-white/50">By {log.actorEmail}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
