import React, { useEffect, useState } from 'react';
import { Calendar, CheckCircle2, CreditCard, Download, Dumbbell, ShieldAlert, User } from 'lucide-react';
import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { useApp } from '../context/AppContext';
import { AttendanceRecord, MemberRecord, PaymentRecord, ProgressLog } from '../types';
import { buildPaymentReceiptText, triggerTextDownload } from '../utils/uploadHelper';

export const StudentZonePage: React.FC = () => {
  const { user, authReady, navigate, subAnchor, siteSettings } = useApp();
  const [memberRecord, setMemberRecord] = useState<MemberRecord | null>(null);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [progress, setProgress] = useState<ProgressLog[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [loading, setLoading] = useState(false);

  const [phoneInput, setPhoneInput] = useState('');
  const [goalInput, setGoalInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');

  useEffect(() => {
    if (subAnchor) {
      document.getElementById(`sz-${subAnchor}`)?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [subAnchor]);

  useEffect(() => {
    if (!authReady || !user || !user.email || !user.emailVerified) return;
    let active = true;

    const loadMemberData = async () => {
      setLoading(true);
      try {
        const memSnap = await getDocs(
          query(collection(db, 'members'), where('email', '==', user.email), limit(1))
        );
        if (!active) return;

        if (!memSnap.empty) {
          const d = memSnap.docs[0];
          const rec = { id: d.id, ...(d.data() as Omit<MemberRecord, 'id'>) };
          setMemberRecord(rec);
          setPhoneInput(rec.phone || '');
          setGoalInput(rec.fitnessGoal || '');
        } else {
          setMemberRecord(null);
        }

        const [attSnap, progSnap, paySnap] = await Promise.all([
          getDocs(
            query(collection(db, 'attendance'), where('memberEmail', '==', user.email), limit(30))
          ),
          getDocs(
            query(collection(db, 'progressLogs'), where('memberEmail', '==', user.email), limit(20))
          ),
          getDocs(
            query(collection(db, 'payments'), where('memberEmail', '==', user.email), limit(20))
          ),
        ]);

        if (!active) return;
        setAttendance(
          attSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AttendanceRecord, 'id'>) }))
        );
        setProgress(
          progSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ProgressLog, 'id'>) }))
        );
        setPayments(
          paySnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PaymentRecord, 'id'>) }))
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'members');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadMemberData();
    return () => {
      active = false;
    };
  }, [authReady, user]);

  const handleUpdateGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberRecord || !user) return;
    setSaving(true);
    setSaveMessage('');
    try {
      await updateDoc(doc(db, 'members', memberRecord.id), {
        uid: user.uid,
        phone: phoneInput.trim(),
        fitnessGoal: goalInput.trim(),
        updatedAt: serverTimestamp(),
      });
      setMemberRecord({
        ...memberRecord,
        uid: user.uid,
        phone: phoneInput.trim(),
        fitnessGoal: goalInput.trim(),
      });
      setSaveMessage('Member goal and contact details saved.');
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `members/${memberRecord.id}`);
    } finally {
      setSaving(false);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-[60vh] bg-[#080808] flex items-center justify-center text-sm text-[#C7C7C7]">
        Loading member session...
      </div>
    );
  }

  if (!user || !user.emailVerified) {
    return (
      <div className="min-h-[65vh] bg-[#080808] text-white flex items-center justify-center px-6 py-16">
        <div className="max-w-md w-full bg-[#111111] border border-white/15 p-8 text-center space-y-4">
          <ShieldAlert className="w-8 h-8 text-[#E50920] mx-auto" />
          <h1 className="font-display text-3xl uppercase">Member Portal Locked</h1>
          <p className="text-sm text-[#C7C7C7]">
            {user && !user.emailVerified
              ? 'Please verify your email address on the Login screen to unlock your Member Portal.'
              : 'Sign in through the Member Login Portal to access your profile, membership validity, attendance logs, and payment receipts.'}
          </p>
          <button
            type="button"
            onClick={() => navigate('login', 'member')}
            className="w-full py-3 bg-[#E50920] hover:bg-[#A80016] text-white text-xs font-semibold uppercase tracking-wider"
          >
            Go to Member Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#080808] text-white">
      <section className="border-b border-white/10 bg-[#111111]">
        <div className="max-w-[1200px] min-[1440px]:max-w-[1440px] mx-auto px-4 sm:px-6 min-[1440px]:px-8 py-12 sm:py-14 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.24em] text-[#E50920] uppercase mb-2">
              Student / Member Zone
            </p>
            <h1 className="font-display text-3xl sm:text-4xl uppercase text-white">
              Welcome, {memberRecord?.fullName || user.displayName || user.email}
            </h1>
          </div>
          <button
            type="button"
            onClick={() => navigate('download')}
            className="min-h-[44px] px-5 py-2.5 border border-white/25 hover:border-white text-xs font-semibold uppercase tracking-wider text-white self-start sm:self-auto"
          >
            Workout &amp; Diet Downloads
          </button>
        </div>
      </section>

      <div className="max-w-[1200px] min-[1440px]:max-w-[1440px] mx-auto px-4 sm:px-6 min-[1440px]:px-8 py-10 sm:py-12 space-y-8 sm:space-y-10">
        {loading ? (
          <div className="bg-[#111111] border border-white/10 p-8 text-sm text-[#C7C7C7]">
            Fetching membership, attendance, payment receipts, and strength records...
          </div>
        ) : (
          <>
            {/* Profile & Membership Status */}
            <section id="sz-profile" className="grid grid-cols-1 md:grid-cols-12 gap-6">
              <div className="md:col-span-7 bg-[#111111] border border-white/10 p-6 sm:p-8 space-y-6">
                <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                  <User className="w-5 h-5 text-[#E50920]" />
                  <h2 className="font-display text-2xl uppercase text-white">
                    Member Profile &amp; Validity
                  </h2>
                </div>

                {memberRecord ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 text-sm">
                    <div>
                      <p className="text-xs text-[#C7C7C7] uppercase">Member Name</p>
                      <p className="text-white font-semibold mt-1">{memberRecord.fullName}</p>
                    </div>
                    <div>
                      <p className="text-xs text-[#C7C7C7] uppercase">Email</p>
                      <p className="text-white mt-1">{memberRecord.email}</p>
                    </div>
                    <div>
                      <p className="text-xs text-[#C7C7C7] uppercase">Membership Plan</p>
                      <p className="text-white font-semibold mt-1">{memberRecord.planName}</p>
                    </div>
                    <div>
                      <p className="text-xs text-[#C7C7C7] uppercase">Membership Status</p>
                      <p
                        className={`font-semibold mt-1 ${
                          memberRecord.status === 'Active' ? 'text-white' : 'text-[#E50920]'
                        }`}
                      >
                        {memberRecord.status}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-[#C7C7C7] uppercase">Start Date</p>
                      <p className="font-mono-tabular text-white mt-1">{memberRecord.startDate}</p>
                    </div>
                    <div>
                      <p className="text-xs text-[#C7C7C7] uppercase">Expiry Date</p>
                      <p className="font-mono-tabular text-[#E50920] font-semibold mt-1">
                        {memberRecord.expiryDate}
                      </p>
                    </div>
                    <div className="sm:col-span-2 pt-2 border-t border-white/10">
                      <p className="text-xs text-[#C7C7C7] uppercase">Assigned Trainer</p>
                      <p className="text-white font-semibold mt-1">
                        {memberRecord.assignedTrainerName || 'General Floor Coaching Team'}
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <p className="text-sm text-[#C7C7C7]">
                      Your account ({user.email}) is signed in, but no active gym membership file is
                      linked to this email yet. Register for a plan or ask the front desk to add your
                      email to the Member Directory.
                    </p>
                    <button
                      type="button"
                      onClick={() => navigate('plans', 'register')}
                      className="px-5 py-2.5 bg-[#E50920] text-white text-xs font-semibold uppercase tracking-wider"
                    >
                      Register for Membership
                    </button>
                  </div>
                )}
              </div>

              {/* Update Contact & Goal */}
              <div className="md:col-span-5 bg-[#111111] border border-white/10 p-6 sm:p-8">
                <h2 className="font-display text-xl uppercase text-white mb-4">
                  Personal Fitness Goal
                </h2>
                {memberRecord ? (
                  <form onSubmit={handleUpdateGoal} className="space-y-4">
                    <div>
                      <label className="block text-xs uppercase text-[#C7C7C7] mb-1.5">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={phoneInput}
                        onChange={(e) => setPhoneInput(e.target.value)}
                        className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#E50920] focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="block text-xs uppercase text-[#C7C7C7] mb-1.5">
                        Training Target
                      </label>
                      <textarea
                        rows={3}
                        value={goalInput}
                        onChange={(e) => setGoalInput(e.target.value)}
                        placeholder="e.g., 100kg bench press & lean recomposition"
                        className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#E50920] focus:outline-none"
                      />
                    </div>
                    {saveMessage && (
                      <p className="text-xs text-white flex items-center gap-1.5">
                        <CheckCircle2 className="w-4 h-4 text-[#E50920]" />
                        <span>{saveMessage}</span>
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={saving}
                      className="w-full min-h-[48px] py-2.5 bg-[#E50920] hover:bg-[#A80016] text-white text-xs font-semibold uppercase tracking-wider"
                    >
                      {saving ? 'Saving...' : 'Save Goal'}
                    </button>
                  </form>
                ) : (
                  <p className="text-sm text-[#C7C7C7]">
                    Goal updates become available once your membership record is activated by Admin.
                  </p>
                )}
              </div>
            </section>

            {/* Payment History & Official Receipts */}
            <section id="sz-payments" className="bg-[#111111] border border-white/10 p-6 sm:p-8">
              <div className="flex items-center gap-3 border-b border-white/10 pb-4 mb-6">
                <CreditCard className="w-5 h-5 text-[#E50920]" />
                <h2 className="font-display text-2xl uppercase text-white">
                  Membership Payment Receipts
                </h2>
              </div>

              {payments.length === 0 ? (
                <p className="text-sm text-[#C7C7C7]">
                  No payment receipts recorded for your account yet.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-white/15 text-xs uppercase text-[#C7C7C7]">
                        <th className="py-3 pr-4">Receipt #</th>
                        <th className="py-3 pr-4">Date</th>
                        <th className="py-3 pr-4">Plan</th>
                        <th className="py-3 pr-4">Method</th>
                        <th className="py-3 pr-4 text-right">Amount</th>
                        <th className="py-3 pr-4">Status</th>
                        <th className="py-3 text-right">Receipt</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {payments.map((pay) => (
                        <tr key={pay.id} className="hover:bg-white/5">
                          <td className="py-3 pr-4 font-mono-tabular text-white">
                            {pay.receiptNumber}
                          </td>
                          <td className="py-3 pr-4 font-mono-tabular text-[#C7C7C7]">
                            {pay.paymentDate}
                          </td>
                          <td className="py-3 pr-4 text-white">{pay.planName}</td>
                          <td className="py-3 pr-4 text-[#C7C7C7]">{pay.paymentMethod}</td>
                          <td className="py-3 pr-4 text-right font-mono-tabular text-white">
                            INR {pay.amountInr.toLocaleString('en-IN')}
                          </td>
                          <td
                            className={`py-3 pr-4 font-semibold ${
                              pay.status === 'Verified Paid' ? 'text-white' : 'text-[#E50920]'
                            }`}
                          >
                            {pay.status}
                          </td>
                          <td className="py-3 text-right">
                            <button
                              type="button"
                              onClick={() =>
                                triggerTextDownload(
                                  `${pay.receiptNumber}_Receipt.txt`,
                                  buildPaymentReceiptText(pay, siteSettings)
                                )
                              }
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-white/25 hover:border-white text-xs font-semibold uppercase tracking-wider text-white"
                            >
                              <Download className="w-3.5 h-3.5" />
                              <span>Receipt</span>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Attendance Records */}
            <section id="sz-attendance" className="bg-[#111111] border border-white/10 p-6 sm:p-8">
              <div className="flex items-center gap-3 border-b border-white/10 pb-4 mb-6">
                <Calendar className="w-5 h-5 text-[#E50920]" />
                <h2 className="font-display text-2xl uppercase text-white">Attendance Records</h2>
              </div>

              {attendance.length === 0 ? (
                <p className="text-sm text-[#C7C7C7]">
                  No attendance entries recorded yet. Check in with your trainer or front desk on
                  your next gym session.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-white/15 text-xs uppercase text-[#C7C7C7]">
                        <th className="py-3 pr-4">Date</th>
                        <th className="py-3 pr-4">Check-In</th>
                        <th className="py-3 pr-4">Session Type</th>
                        <th className="py-3 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {attendance.map((row) => (
                        <tr key={row.id} className="hover:bg-white/5">
                          <td className="py-3 pr-4 font-mono-tabular text-white">{row.date}</td>
                          <td className="py-3 pr-4 font-mono-tabular text-[#C7C7C7]">
                            {row.checkInTime}
                          </td>
                          <td className="py-3 pr-4 text-[#C7C7C7]">
                            {row.sessionType || 'Gym Floor'}
                          </td>
                          <td className="py-3 text-right font-semibold text-white">
                            {row.status}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>

            {/* Workout Progress */}
            <section id="sz-progress" className="bg-[#111111] border border-white/10 p-6 sm:p-8">
              <div className="flex items-center gap-3 border-b border-white/10 pb-4 mb-6">
                <Dumbbell className="w-5 h-5 text-[#E50920]" />
                <h2 className="font-display text-2xl uppercase text-white">Workout Progress</h2>
              </div>

              {progress.length === 0 ? (
                <p className="text-sm text-[#C7C7C7]">
                  No strength or body composition assessments logged yet. Your trainer will record
                  your baseline metrics here.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-sm">
                    <thead>
                      <tr className="border-b border-white/15 text-xs uppercase text-[#C7C7C7]">
                        <th className="py-3 pr-4">Date</th>
                        <th className="py-3 pr-4 text-right">Weight (kg)</th>
                        <th className="py-3 pr-4 text-right">Body Fat (%)</th>
                        <th className="py-3 pr-4 text-right">Bench (kg)</th>
                        <th className="py-3 pr-4 text-right">Squat (kg)</th>
                        <th className="py-3 pr-4 text-right">Deadlift (kg)</th>
                        <th className="py-3">Coach Notes</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/10">
                      {progress.map((log) => (
                        <tr key={log.id} className="hover:bg-white/5">
                          <td className="py-3 pr-4 font-mono-tabular text-white">{log.date}</td>
                          <td className="py-3 pr-4 text-right font-mono-tabular text-white">
                            {log.weightKg}
                          </td>
                          <td className="py-3 pr-4 text-right font-mono-tabular text-[#C7C7C7]">
                            {log.bodyFatPct ?? '—'}
                          </td>
                          <td className="py-3 pr-4 text-right font-mono-tabular text-[#C7C7C7]">
                            {log.benchPressKg ?? '—'}
                          </td>
                          <td className="py-3 pr-4 text-right font-mono-tabular text-[#C7C7C7]">
                            {log.squatKg ?? '—'}
                          </td>
                          <td className="py-3 pr-4 text-right font-mono-tabular text-[#C7C7C7]">
                            {log.deadliftKg ?? '—'}
                          </td>
                          <td className="py-3 text-[#C7C7C7]">{log.notes || '—'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </>
        )}
      </div>
    </div>
  );
};
