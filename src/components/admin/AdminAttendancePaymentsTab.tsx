import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  Download,
  FileText,
  Plus,
  RotateCcw,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  updateDoc,
} from 'firebase/firestore';
import { auth, db } from '../../firebase';
import {
  AttendanceRecord,
  MemberRecord,
  MembershipPlan,
  PaymentMethod,
  PaymentRecord,
  PaymentStatus,
  SiteSettings,
} from '../../types';
import {
  buildPaymentReceiptText,
  logAdminActivity,
  triggerCsvDownload,
  triggerTextDownload,
} from '../../utils/uploadHelper';
import { AdminConfirmModal } from './AdminConfirmModal';

interface AdminAttendancePaymentsTabProps {
  mode: 'attendance' | 'payments';
  members: MemberRecord[];
  plans: MembershipPlan[];
  attendance: AttendanceRecord[];
  payments: PaymentRecord[];
  siteSettings: SiteSettings;
  onRefreshAll: () => Promise<void>;
  setNotice: (msg: string) => void;
  setErrorMsg: (msg: string) => void;
}

export const AdminAttendancePaymentsTab: React.FC<AdminAttendancePaymentsTabProps> = ({
  mode,
  members,
  plans,
  attendance,
  payments,
  siteSettings,
  onRefreshAll,
  setNotice,
  setErrorMsg,
}) => {
  const todayIso = new Date().toISOString().slice(0, 10);
  const [busy, setBusy] = useState(false);

  // Attendance state
  const [attMemberId, setAttMemberId] = useState('');
  const [attDate, setAttDate] = useState(todayIso);
  const [attTime, setAttTime] = useState(() => new Date().toTimeString().slice(0, 5));
  const [attSession, setAttSession] = useState('Strength & Floor');
  const [attStatus, setAttStatus] = useState<AttendanceRecord['status']>('Present');
  const [attFilterDate, setAttFilterDate] = useState(todayIso);
  const [attMonth, setAttMonth] = useState(todayIso.slice(0, 7));
  const [attSearch, setAttSearch] = useState('');

  // Payments state
  const [payMemberId, setPayMemberId] = useState('');
  const [payPlanName, setPayPlanName] = useState(plans[0]?.name || 'Monthly Membership');
  const [payAmount, setPayAmount] = useState<string>('1500');
  const [payMethod, setPayMethod] = useState<PaymentMethod>('UPI Verified');
  const [payTxRef, setPayTxRef] = useState('');
  const [payDate, setPayDate] = useState(todayIso);
  const [payStatus, setPayStatus] = useState<PaymentStatus>('Pending Verification');
  const [payVerifiedChecked, setPayVerifiedChecked] = useState(false);
  const [payNotes, setPayNotes] = useState('');

  const [paySearch, setPaySearch] = useState('');
  const [payStatusFilter, setPayStatusFilter] = useState('All');

  // Verify modal / Refund modal / Delete confirmation
  const [verifyTarget, setVerifyTarget] = useState<PaymentRecord | null>(null);
  const [verifyRefInput, setVerifyRefInput] = useState('');
  const [verifyCheckbox, setVerifyCheckbox] = useState(false);

  const [refundTarget, setRefundTarget] = useState<PaymentRecord | null>(null);
  const [refundAmount, setRefundAmount] = useState('');
  const [refundReason, setRefundReason] = useState('');
  const [deletePayTarget, setDeletePayTarget] = useState<PaymentRecord | null>(null);

  // Filtered Daily / Search Attendance
  const filteredAttendance = useMemo(() => {
    const q = attSearch.trim().toLowerCase();
    return attendance.filter((a) => {
      const matchDate = !attFilterDate || a.date === attFilterDate;
      const matchSearch =
        !q ||
        a.memberName.toLowerCase().includes(q) ||
        (a.memberEmail || '').toLowerCase().includes(q);
      return matchDate && matchSearch;
    });
  }, [attendance, attFilterDate, attSearch]);

  // Monthly Attendance Summary Report
  const monthlyAttendanceSummary = useMemo(() => {
    const monthRows = attendance.filter((a) => a.date.startsWith(attMonth));
    const map = new Map<
      string,
      { memberName: string; present: number; absent: number; excused: number }
    >();
    for (const r of monthRows) {
      const curr = map.get(r.memberId) || {
        memberName: r.memberName,
        present: 0,
        absent: 0,
        excused: 0,
      };
      if (r.status === 'Present') curr.present += 1;
      else if (r.status === 'Absent') curr.absent += 1;
      else curr.excused += 1;
      map.set(r.memberId, curr);
    }
    return Array.from(map.values());
  }, [attendance, attMonth]);

  const handleRecordAttendance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;
    const member = members.find((m) => m.id === attMemberId);
    if (!member) {
      setErrorMsg('Please select a member to record attendance.');
      return;
    }
    setBusy(true);
    try {
      await addDoc(collection(db, 'attendance'), {
        memberId: member.id,
        memberName: member.fullName,
        memberUid: member.uid || '',
        memberEmail: member.email,
        date: attDate,
        checkInTime: attTime,
        sessionType: attSession.trim(),
        status: attStatus,
        markedBy: auth.currentUser.uid,
        createdAt: serverTimestamp(),
      });
      await logAdminActivity(
        'Recorded Attendance',
        'Attendance',
        `${member.fullName} marked ${attStatus} on ${attDate}`
      );
      setNotice(`Attendance recorded for ${member.fullName} (${attStatus}).`);
      await onRefreshAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to record attendance.');
    } finally {
      setBusy(false);
    }
  };

  const handleExportMonthlyAttendance = () => {
    triggerCsvDownload(
      `DHANBAD_GYM_Attendance_${attMonth}.csv`,
      ['Member Name', 'Month', 'Present Days', 'Absent Days', 'Excused Days'],
      monthlyAttendanceSummary.map((r) => [r.memberName, attMonth, r.present, r.absent, r.excused])
    );
    setNotice(`Exported monthly attendance report for ${attMonth}.`);
  };

  // Payments Logic (Strict Verification Enforcement)
  const filteredPayments = useMemo(() => {
    const q = paySearch.trim().toLowerCase();
    return payments.filter((p) => {
      const matchQuery =
        !q ||
        p.memberName.toLowerCase().includes(q) ||
        p.receiptNumber.toLowerCase().includes(q) ||
        p.transactionRef.toLowerCase().includes(q);
      const matchStatus = payStatusFilter === 'All' || p.status === payStatusFilter;
      return matchQuery && matchStatus;
    });
  }, [payments, paySearch, payStatusFilter]);

  const handleRecordPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;
    setErrorMsg('');
    const member = members.find((m) => m.id === payMemberId);
    if (!member) {
      setErrorMsg('Please select a registered member for this payment.');
      return;
    }
    const amt = Number(payAmount);
    if (!Number.isFinite(amt) || amt <= 0) {
      setErrorMsg('Enter a valid positive payment amount in INR.');
      return;
    }

    if (payStatus === 'Verified Paid' && (!payVerifiedChecked || payTxRef.trim().length < 3)) {
      setErrorMsg(
        'To mark a payment as Verified Paid, enter a Transaction Reference (min 3 chars) AND check the verified payment confirmation.'
      );
      return;
    }

    setBusy(true);
    const planObj = plans.find((p) => p.name === payPlanName);
    const receiptNo = `DG-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;

    try {
      await addDoc(collection(db, 'payments'), {
        receiptNumber: receiptNo,
        memberId: member.id,
        memberName: member.fullName,
        memberEmail: member.email,
        memberUid: member.uid || '',
        planId: planObj?.id || '',
        planName: payPlanName,
        amountInr: amt,
        paymentMethod: payMethod,
        transactionRef: payTxRef.trim(),
        verifiedConfirmed: payStatus === 'Verified Paid' ? payVerifiedChecked : false,
        status: payStatus,
        paymentDate: payDate,
        notes: payNotes.trim(),
        recordedBy: auth.currentUser.email || auth.currentUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await logAdminActivity(
        'Recorded Payment',
        'Payments',
        `${receiptNo} for ${member.fullName} (INR ${amt}) — ${payStatus}`
      );
      setNotice(`Saved payment receipt ${receiptNo} (${payStatus}).`);
      setPayTxRef('');
      setPayVerifiedChecked(false);
      setPayNotes('');
      await onRefreshAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to record payment.');
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmVerifyPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!verifyTarget) return;
    if (!verifyCheckbox || verifyRefInput.trim().length < 3) {
      setErrorMsg('Transaction Reference (min 3 chars) and confirmation checkbox are required.');
      return;
    }
    setBusy(true);
    try {
      await updateDoc(doc(db, 'payments', verifyTarget.id), {
        transactionRef: verifyRefInput.trim(),
        verifiedConfirmed: true,
        status: 'Verified Paid',
        updatedAt: serverTimestamp(),
      });
      await logAdminActivity(
        'Verified Payment',
        'Payments',
        `Verified receipt ${verifyTarget.receiptNumber} (Ref: ${verifyRefInput.trim()})`
      );
      setNotice(`Receipt ${verifyTarget.receiptNumber} marked Verified Paid.`);
      setVerifyTarget(null);
      await onRefreshAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to verify payment.');
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmRefund = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!refundTarget) return;
    const refAmt = Number(refundAmount);
    if (!Number.isFinite(refAmt) || refAmt <= 0 || refundReason.trim().length < 3) {
      setErrorMsg('Provide valid refund amount and reason.');
      return;
    }
    setBusy(true);
    try {
      await updateDoc(doc(db, 'payments', refundTarget.id), {
        status: 'Refunded',
        refundAmountInr: refAmt,
        refundReason: refundReason.trim(),
        refundDate: todayIso,
        updatedAt: serverTimestamp(),
      });
      await logAdminActivity(
        'Issued Refund',
        'Payments',
        `Refunded INR ${refAmt} on ${refundTarget.receiptNumber} (${refundReason.trim()})`
      );
      setNotice(`Refund recorded for ${refundTarget.receiptNumber}.`);
      setRefundTarget(null);
      await onRefreshAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to process refund record.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeletePayment = async () => {
    if (!deletePayTarget) return;
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'payments', deletePayTarget.id));
      await logAdminActivity(
        'Deleted Payment Record',
        'Payments',
        `Deleted ${deletePayTarget.receiptNumber}`
      );
      setNotice(`Deleted payment record ${deletePayTarget.receiptNumber}.`);
      setDeletePayTarget(null);
      await onRefreshAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to delete payment record.');
    } finally {
      setBusy(false);
    }
  };

  if (mode === 'attendance') {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Record Attendance */}
          <form
            onSubmit={handleRecordAttendance}
            className="lg:col-span-4 bg-[#111111] border border-white/15 p-6 space-y-4"
          >
            <h2 className="font-display text-xl uppercase text-white border-b border-white/10 pb-3">
              Record Daily Attendance
            </h2>
            <div>
              <label className="block text-xs uppercase text-[#C7C7C7] mb-1">Select Member</label>
              <select
                required
                value={attMemberId}
                onChange={(e) => setAttMemberId(e.target.value)}
                className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-sm text-white"
              >
                <option value="">-- Choose Member --</option>
                {members.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.fullName} ({m.planName})
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs uppercase text-[#C7C7C7] mb-1">Date</label>
                <input
                  type="date"
                  required
                  value={attDate}
                  onChange={(e) => setAttDate(e.target.value)}
                  className="w-full bg-[#080808] border border-white/15 px-2.5 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs uppercase text-[#C7C7C7] mb-1">Time</label>
                <input
                  type="time"
                  required
                  value={attTime}
                  onChange={(e) => setAttTime(e.target.value)}
                  className="w-full bg-[#080808] border border-white/15 px-2.5 py-2 text-xs text-white"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs uppercase text-[#C7C7C7] mb-1">Session Type</label>
                <input
                  type="text"
                  value={attSession}
                  onChange={(e) => setAttSession(e.target.value)}
                  className="w-full bg-[#080808] border border-white/15 px-2.5 py-2 text-xs text-white"
                />
              </div>
              <div>
                <label className="block text-xs uppercase text-[#C7C7C7] mb-1">Status</label>
                <select
                  value={attStatus}
                  onChange={(e) => setAttStatus(e.target.value as AttendanceRecord['status'])}
                  className="w-full bg-[#080808] border border-white/15 px-2.5 py-2 text-xs text-white"
                >
                  <option value="Present">Present</option>
                  <option value="Absent">Absent</option>
                  <option value="Excused">Excused</option>
                </select>
              </div>
            </div>
            <button
              type="submit"
              disabled={busy}
              className="w-full min-h-[44px] py-2.5 bg-[#E50920] hover:bg-[#A80016] text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>{busy ? 'Recording...' : 'Mark Attendance'}</span>
            </button>
          </form>

          {/* Daily Attendance + Search History */}
          <div className="lg:col-span-8 bg-[#111111] border border-white/15 p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-3">
              <h2 className="font-display text-xl uppercase text-white">
                Attendance Log ({filteredAttendance.length})
              </h2>
              <div className="flex items-center gap-2">
                <input
                  type="date"
                  value={attFilterDate}
                  onChange={(e) => setAttFilterDate(e.target.value)}
                  className="bg-[#080808] border border-white/15 px-2.5 py-1.5 text-xs text-white"
                />
                {attFilterDate && (
                  <button
                    type="button"
                    onClick={() => setAttFilterDate('')}
                    className="px-2.5 py-1.5 border border-white/20 text-xs text-[#C7C7C7] hover:text-white"
                  >
                    Show All Dates
                  </button>
                )}
              </div>
            </div>

            <div className="relative">
              <Search className="w-4 h-4 text-[#C7C7C7] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search member attendance history..."
                value={attSearch}
                onChange={(e) => setAttSearch(e.target.value)}
                className="w-full bg-[#080808] border border-white/15 pl-9 pr-3 py-2 text-sm text-white"
              />
            </div>

            <div className="overflow-x-auto max-h-80 overflow-y-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-white/15 text-xs uppercase text-[#C7C7C7]">
                    <th className="py-2 pr-3">Member</th>
                    <th className="py-2 pr-3">Date</th>
                    <th className="py-2 pr-3">Time</th>
                    <th className="py-2 pr-3">Session</th>
                    <th className="py-2 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {filteredAttendance.map((row) => (
                    <tr key={row.id} className="hover:bg-white/5">
                      <td className="py-2.5 pr-3 text-white font-semibold">{row.memberName}</td>
                      <td className="py-2.5 pr-3 font-mono-tabular text-[#C7C7C7]">{row.date}</td>
                      <td className="py-2.5 pr-3 font-mono-tabular text-[#C7C7C7]">
                        {row.checkInTime}
                      </td>
                      <td className="py-2.5 pr-3 text-[#C7C7C7]">{row.sessionType || 'Gym'}</td>
                      <td
                        className={`py-2.5 text-right font-semibold ${
                          row.status === 'Present' ? 'text-white' : 'text-[#E50920]'
                        }`}
                      >
                        {row.status}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Monthly Attendance Report */}
        <div className="bg-[#111111] border border-white/15 p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-3">
            <div>
              <h3 className="font-display text-xl uppercase text-white">
                Monthly Attendance Report ({attMonth})
              </h3>
              <p className="text-xs text-[#C7C7C7]">
                Aggregated directly from verified attendance records.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="month"
                value={attMonth}
                onChange={(e) => setAttMonth(e.target.value)}
                className="bg-[#080808] border border-white/15 px-3 py-1.5 text-xs text-white"
              />
              <button
                type="button"
                onClick={handleExportMonthlyAttendance}
                className="min-h-[38px] px-4 py-1.5 border border-white/25 hover:border-white text-xs font-semibold uppercase text-white inline-flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5 text-[#E50920]" />
                <span>Export CSV</span>
              </button>
            </div>
          </div>

          {monthlyAttendanceSummary.length === 0 ? (
            <p className="text-sm text-[#C7C7C7]">No attendance entries logged for {attMonth}.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {monthlyAttendanceSummary.map((item) => (
                <div key={item.memberName} className="bg-[#080808] border border-white/10 p-4">
                  <p className="text-sm font-semibold text-white">{item.memberName}</p>
                  <p className="text-xs text-[#C7C7C7] mt-1 font-mono-tabular">
                    Present: <span className="text-white font-semibold">{item.present}</span> · Absent:{' '}
                    <span className="text-[#E50920] font-semibold">{item.absent}</span> · Excused:{' '}
                    {item.excused}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Record Payment Form */}
        <form
          onSubmit={handleRecordPayment}
          className="xl:col-span-4 bg-[#111111] border border-white/15 p-6 space-y-4"
        >
          <div className="flex items-center gap-2 border-b border-white/10 pb-3">
            <CreditCard className="w-5 h-5 text-[#E50920]" />
            <h2 className="font-display text-xl uppercase text-white">Record Membership Payment</h2>
          </div>

          <div>
            <label className="block text-xs uppercase text-[#C7C7C7] mb-1">Member</label>
            <select
              required
              value={payMemberId}
              onChange={(e) => {
                setPayMemberId(e.target.value);
                const m = members.find((x) => x.id === e.target.value);
                if (m) setPayPlanName(m.planName);
              }}
              className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-sm text-white"
            >
              <option value="">-- Select Member --</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.fullName} ({m.email})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs uppercase text-[#C7C7C7] mb-1">Plan</label>
              <select
                value={payPlanName}
                onChange={(e) => setPayPlanName(e.target.value)}
                className="w-full bg-[#080808] border border-white/15 px-2.5 py-2 text-xs text-white"
              >
                {plans.map((p) => (
                  <option key={p.id} value={p.name}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs uppercase text-[#C7C7C7] mb-1">Amount (INR)</label>
              <input
                type="number"
                min={1}
                required
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
                className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-sm text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs uppercase text-[#C7C7C7] mb-1">Method</label>
              <select
                value={payMethod}
                onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}
                className="w-full bg-[#080808] border border-white/15 px-2.5 py-2 text-xs text-white"
              >
                <option value="UPI Verified">UPI Verified</option>
                <option value="Card Terminal">Card Terminal</option>
                <option value="Cash at Desk">Cash at Desk</option>
                <option value="Bank Transfer">Bank Transfer</option>
              </select>
            </div>
            <div>
              <label className="block text-xs uppercase text-[#C7C7C7] mb-1">Payment Date</label>
              <input
                type="date"
                required
                value={payDate}
                onChange={(e) => setPayDate(e.target.value)}
                className="w-full bg-[#080808] border border-white/15 px-2.5 py-2 text-xs text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase text-[#C7C7C7] mb-1">
              Transaction Reference / Receipt Slip #
            </label>
            <input
              type="text"
              value={payTxRef}
              onChange={(e) => setPayTxRef(e.target.value)}
              placeholder="Required (>= 3 chars) to mark Verified Paid"
              className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-sm text-white"
            />
          </div>

          <div>
            <label className="block text-xs uppercase text-[#C7C7C7] mb-1">Payment Status</label>
            <select
              value={payStatus}
              onChange={(e) => {
                const val = e.target.value as PaymentStatus;
                setPayStatus(val);
                if (val !== 'Verified Paid') setPayVerifiedChecked(false);
              }}
              className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-xs text-white"
            >
              <option value="Pending Verification">Pending Verification</option>
              <option value="Verified Paid">Verified Paid (Requires Confirmation)</option>
              <option value="Failed">Failed</option>
            </select>
          </div>

          {payStatus === 'Verified Paid' && (
            <label className="flex items-start gap-2 bg-[#E50920]/10 border border-[#E50920]/40 p-3 text-xs text-white cursor-pointer">
              <input
                type="checkbox"
                checked={payVerifiedChecked}
                onChange={(e) => setPayVerifiedChecked(e.target.checked)}
                className="mt-0.5"
              />
              <span>
                I confirm funds are verified via bank/UPI/card terminal or signed cash desk voucher.
              </span>
            </label>
          )}

          <input
            type="text"
            placeholder="Optional Payment Notes"
            value={payNotes}
            onChange={(e) => setPayNotes(e.target.value)}
            className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-sm text-white"
          />

          <button
            type="submit"
            disabled={busy}
            className="w-full min-h-[44px] py-2.5 bg-[#E50920] hover:bg-[#A80016] text-white text-xs font-semibold uppercase tracking-wider"
          >
            {busy ? 'Saving...' : 'Save Payment Record'}
          </button>
        </form>

        {/* Payment Records Table */}
        <div className="xl:col-span-8 bg-[#111111] border border-white/15 p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-3">
            <h2 className="font-display text-xl uppercase text-white">
              Payment Records &amp; Receipts ({filteredPayments.length})
            </h2>
            <button
              type="button"
              onClick={() =>
                triggerCsvDownload(
                  `DHANBAD_GYM_Payments_${todayIso}.csv`,
                  ['Receipt #', 'Member', 'Plan', 'Amount INR', 'Method', 'Tx Ref', 'Status', 'Date'],
                  filteredPayments.map((p) => [
                    p.receiptNumber,
                    p.memberName,
                    p.planName,
                    p.amountInr,
                    p.paymentMethod,
                    p.transactionRef,
                    p.status,
                    p.paymentDate,
                  ])
                )
              }
              className="min-h-[38px] px-3.5 py-1.5 border border-white/25 hover:border-white text-xs font-semibold uppercase text-white inline-flex items-center gap-1.5 self-start"
            >
              <Download className="w-3.5 h-3.5 text-[#E50920]" />
              <span>Export CSV</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-8 relative">
              <Search className="w-4 h-4 text-[#C7C7C7] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search receipt #, member, or transaction ref..."
                value={paySearch}
                onChange={(e) => setPaySearch(e.target.value)}
                className="w-full bg-[#080808] border border-white/15 pl-9 pr-3 py-2 text-sm text-white"
              />
            </div>
            <select
              value={payStatusFilter}
              onChange={(e) => setPayStatusFilter(e.target.value)}
              className="sm:col-span-4 bg-[#080808] border border-white/15 px-3 py-2 text-xs uppercase text-white"
            >
              <option value="All">All Statuses</option>
              <option value="Pending Verification">Pending Verification</option>
              <option value="Verified Paid">Verified Paid</option>
              <option value="Refunded">Refunded</option>
              <option value="Failed">Failed</option>
            </select>
          </div>

          {filteredPayments.length === 0 ? (
            <p className="text-sm text-[#C7C7C7] py-6">No payment records recorded yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-white/15 text-xs uppercase text-[#C7C7C7]">
                    <th className="py-2.5 pr-3">Receipt</th>
                    <th className="py-2.5 pr-3">Member &amp; Plan</th>
                    <th className="py-2.5 pr-3">Method &amp; Ref</th>
                    <th className="py-2.5 pr-3 text-right">Amount</th>
                    <th className="py-2.5 pr-3">Status</th>
                    <th className="py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {filteredPayments.map((p) => (
                    <tr key={p.id} className="hover:bg-white/5">
                      <td className="py-3 pr-3 font-mono-tabular">
                        <p className="text-white font-semibold">{p.receiptNumber}</p>
                        <p className="text-[11px] text-[#C7C7C7]">{p.paymentDate}</p>
                      </td>
                      <td className="py-3 pr-3">
                        <p className="text-white font-semibold">{p.memberName}</p>
                        <p className="text-xs text-[#C7C7C7]">{p.planName}</p>
                      </td>
                      <td className="py-3 pr-3 text-xs">
                        <p className="text-white">{p.paymentMethod}</p>
                        <p className="text-[#C7C7C7] font-mono-tabular">
                          {p.transactionRef || 'Awaiting Ref'}
                        </p>
                      </td>
                      <td className="py-3 pr-3 text-right font-mono-tabular text-white font-semibold">
                        INR {p.amountInr.toLocaleString('en-IN')}
                      </td>
                      <td className="py-3 pr-3 text-xs font-semibold uppercase">
                        <span
                          className={
                            p.status === 'Verified Paid' ? 'text-white' : 'text-[#E50920]'
                          }
                        >
                          {p.status}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          {p.status === 'Pending Verification' && (
                            <button
                              type="button"
                              onClick={() => {
                                setVerifyTarget(p);
                                setVerifyRefInput(p.transactionRef || '');
                                setVerifyCheckbox(false);
                              }}
                              title="Confirm & Verify Payment"
                              className="p-1.5 text-[#E50920] hover:text-white"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </button>
                          )}
                          {p.status === 'Verified Paid' && (
                            <button
                              type="button"
                              onClick={() => {
                                setRefundTarget(p);
                                setRefundAmount(String(p.amountInr));
                                setRefundReason('');
                              }}
                              title="Record Refund"
                              className="p-1.5 text-[#C7C7C7] hover:text-[#E50920]"
                            >
                              <RotateCcw className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              triggerTextDownload(
                                `${p.receiptNumber}_Receipt.txt`,
                                buildPaymentReceiptText(p, siteSettings)
                              )
                            }
                            title="Download Official Receipt"
                            className="p-1.5 text-[#C7C7C7] hover:text-white"
                          >
                            <FileText className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeletePayTarget(p)}
                            title="Delete Payment"
                            className="p-1.5 text-[#C7C7C7] hover:text-[#E50920]"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Verify Pending Payment Modal */}
      {verifyTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleConfirmVerifyPayment}
            className="bg-[#111111] border border-white/25 max-w-md w-full p-6 space-y-4 relative"
          >
            <button
              type="button"
              onClick={() => setVerifyTarget(null)}
              className="absolute top-3 right-3 p-2 text-[#C7C7C7] hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="font-display text-xl uppercase text-white">
              Verify Payment: {verifyTarget.receiptNumber}
            </h3>
            <p className="text-xs text-[#C7C7C7]">
              Member: {verifyTarget.memberName} · Amount: INR{' '}
              {verifyTarget.amountInr.toLocaleString('en-IN')}
            </p>
            <div>
              <label className="block text-xs uppercase text-[#C7C7C7] mb-1">
                Verified Transaction Reference (min 3 chars)
              </label>
              <input
                type="text"
                required
                minLength={3}
                value={verifyRefInput}
                onChange={(e) => setVerifyRefInput(e.target.value)}
                placeholder="UPI Ref / Terminal Auth Code"
                className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-sm text-white"
              />
            </div>
            <label className="flex items-start gap-2 bg-[#E50920]/10 border border-[#E50920]/40 p-3 text-xs text-white cursor-pointer">
              <input
                type="checkbox"
                checked={verifyCheckbox}
                onChange={(e) => setVerifyCheckbox(e.target.checked)}
                className="mt-0.5"
              />
              <span>I confirm payment settlement has been verified and matched.</span>
            </label>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setVerifyTarget(null)}
                className="px-4 py-2 border border-white/25 text-xs uppercase text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="px-5 py-2 bg-[#E50920] hover:bg-[#A80016] text-xs font-semibold uppercase text-white"
              >
                Confirm Verified Paid
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Refund Record Modal */}
      {refundTarget && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleConfirmRefund}
            className="bg-[#111111] border border-white/25 max-w-md w-full p-6 space-y-4 relative"
          >
            <button
              type="button"
              onClick={() => setRefundTarget(null)}
              className="absolute top-3 right-3 p-2 text-[#C7C7C7] hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="font-display text-xl uppercase text-white">
              Process Refund: {refundTarget.receiptNumber}
            </h3>
            <div>
              <label className="block text-xs uppercase text-[#C7C7C7] mb-1">
                Refund Amount (INR)
              </label>
              <input
                type="number"
                min={1}
                max={refundTarget.amountInr}
                required
                value={refundAmount}
                onChange={(e) => setRefundAmount(e.target.value)}
                className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs uppercase text-[#C7C7C7] mb-1">
                Refund Reason
              </label>
              <textarea
                rows={3}
                required
                minLength={3}
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                placeholder="Duplicate billing / approved cancellation reason..."
                className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-sm text-white"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setRefundTarget(null)}
                className="px-4 py-2 border border-white/25 text-xs uppercase text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="px-5 py-2 bg-[#E50920] hover:bg-[#A80016] text-xs font-semibold uppercase text-white"
              >
                Confirm Refund
              </button>
            </div>
          </form>
        </div>
      )}

      <AdminConfirmModal
        open={Boolean(deletePayTarget)}
        title="Delete Payment Record?"
        message={`Remove receipt ${deletePayTarget?.receiptNumber} (${deletePayTarget?.memberName}) from payment history?`}
        confirmLabel="Delete Payment"
        busy={busy}
        onCancel={() => setDeletePayTarget(null)}
        onConfirm={handleDeletePayment}
      />
    </div>
  );
};
