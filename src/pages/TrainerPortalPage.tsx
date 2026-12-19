import React, { useEffect, useState } from 'react';
import { CheckCircle2, ClipboardCheck, Dumbbell, ShieldAlert } from 'lucide-react';
import {
  addDoc,
  collection,
  getDocs,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { useApp } from '../context/AppContext';
import { AttendanceRecord, MemberRecord, ProgressLog } from '../types';

export const TrainerPortalPage: React.FC = () => {
  const { user, isTrainer, authReady, navigate } = useApp();
  const [members, setMembers] = useState<MemberRecord[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(false);

  const [selectedMemberId, setSelectedMemberId] = useState('');
  const [attDate, setAttDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [attTime, setAttTime] = useState('06:30');
  const [attSession, setAttSession] = useState('Strength Training');
  const [attStatus, setAttStatus] = useState<'Present' | 'Absent' | 'Excused'>('Present');

  const [progMemberId, setProgMemberId] = useState('');
  const [progDate, setProgDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [weightKg, setWeightKg] = useState('');
  const [bodyFatPct, setBodyFatPct] = useState('');
  const [benchKg, setBenchKg] = useState('');
  const [squatKg, setSquatKg] = useState('');
  const [deadliftKg, setDeadliftKg] = useState('');
  const [progNotes, setProgNotes] = useState('');
  const [feedback, setFeedback] = useState('');

  useEffect(() => {
    if (!authReady || !isTrainer) return;
    const loadData = async () => {
      setLoading(true);
      try {
        const [memSnap, attSnap] = await Promise.all([
          getDocs(collection(db, 'members')),
          getDocs(collection(db, 'attendance')),
        ]);
        const memList = memSnap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<MemberRecord, 'id'>),
        }));
        setMembers(memList);
        if (memList.length > 0) {
          setSelectedMemberId(memList[0].id);
          setProgMemberId(memList[0].id);
        }
        setAttendance(
          attSnap.docs
            .slice(0, 25)
            .map((d) => ({ id: d.id, ...(d.data() as Omit<AttendanceRecord, 'id'>) }))
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.LIST, 'members');
      } finally {
        setLoading(false);
      }
    };
    loadData();
  }, [authReady, isTrainer]);

  const handleMarkAttendance = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !selectedMemberId) return;
    const member = members.find((m) => m.id === selectedMemberId);
    if (!member) return;
    setFeedback('');

    try {
      const docData = {
        memberId: member.id,
        memberName: member.fullName,
        memberUid: member.uid || '',
        memberEmail: member.email,
        date: attDate,
        checkInTime: attTime,
        sessionType: attSession,
        status: attStatus,
        markedBy: user.uid,
        createdAt: serverTimestamp(),
      };
      const ref = await addDoc(collection(db, 'attendance'), docData);
      setAttendance((prev) => [{ id: ref.id, ...docData } as AttendanceRecord, ...prev]);
      setFeedback(`Attendance marked for ${member.fullName}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'attendance');
    }
  };

  const handleLogProgress = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !progMemberId || !weightKg) return;
    const member = members.find((m) => m.id === progMemberId);
    if (!member) return;
    setFeedback('');

    try {
      const payload: Omit<ProgressLog, 'id'> = {
        memberId: member.id,
        memberName: member.fullName,
        memberUid: member.uid || '',
        memberEmail: member.email,
        trainerId: user.uid,
        trainerName: user.displayName || user.email || 'Coach',
        date: progDate,
        weightKg: Number(weightKg),
        ...(bodyFatPct ? { bodyFatPct: Number(bodyFatPct) } : {}),
        ...(benchKg ? { benchPressKg: Number(benchKg) } : {}),
        ...(squatKg ? { squatKg: Number(squatKg) } : {}),
        ...(deadliftKg ? { deadliftKg: Number(deadliftKg) } : {}),
        notes: progNotes.trim(),
        createdAt: serverTimestamp(),
      };
      await addDoc(collection(db, 'progressLogs'), payload);
      setWeightKg('');
      setBodyFatPct('');
      setBenchKg('');
      setSquatKg('');
      setDeadliftKg('');
      setProgNotes('');
      setFeedback(`Workout progress logged for ${member.fullName}.`);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, 'progressLogs');
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-[60vh] bg-[#080808] flex items-center justify-center text-sm text-[#C7C7C7]">
        Verifying trainer permissions...
      </div>
    );
  }

  if (!user || !isTrainer) {
    return (
      <div className="min-h-[65vh] bg-[#080808] text-white flex items-center justify-center px-6 py-16">
        <div className="max-w-md w-full bg-[#111111] border border-white/15 p-8 text-center space-y-4">
          <ShieldAlert className="w-8 h-8 text-[#E50920] mx-auto" />
          <h1 className="font-display text-3xl uppercase">Trainer Access Required</h1>
          <p className="text-sm text-[#C7C7C7]">
            Only authorized trainers and administrators can log member attendance and workout
            benchmarks.
          </p>
          <button
            type="button"
            onClick={() => navigate('login', 'trainer')}
            className="w-full py-3 bg-[#E50920] hover:bg-[#A80016] text-white text-xs font-semibold uppercase tracking-wider"
          >
            Go to Trainer Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#080808] text-white">
      <section className="border-b border-white/10 bg-[#111111]">
        <div className="max-w-[1200px] min-[1440px]:max-w-[1440px] mx-auto px-4 sm:px-6 min-[1440px]:px-8 py-12 sm:py-14">
          <p className="text-xs font-semibold tracking-[0.24em] text-[#E50920] uppercase mb-2">
            Coaching Console
          </p>
          <h1 className="font-display text-3xl sm:text-4xl uppercase text-white">Trainer Dashboard</h1>
          <p className="text-sm text-[#C7C7C7] mt-2">
            Mark session attendance and record member strength benchmarks.
          </p>
        </div>
      </section>

      <div className="max-w-[1200px] min-[1440px]:max-w-[1440px] mx-auto px-4 sm:px-6 min-[1440px]:px-8 py-10 sm:py-12 space-y-8 sm:space-y-10">
        {feedback && (
          <div className="bg-[#111111] border border-[#E50920] px-5 py-3.5 flex items-center gap-2 text-sm text-white">
            <CheckCircle2 className="w-4 h-4 text-[#E50920]" />
            <span>{feedback}</span>
          </div>
        )}

        {loading ? (
          <p className="text-sm text-[#C7C7C7]">Loading assigned athletes...</p>
        ) : members.length === 0 ? (
          <div className="bg-[#111111] border border-white/10 p-8 text-sm text-[#C7C7C7]">
            No member records exist yet. Ask Administration to add members in the Admin Dashboard.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {/* Mark Attendance */}
            <div className="bg-[#111111] border border-white/10 p-6 sm:p-8">
              <div className="flex items-center gap-3 border-b border-white/10 pb-4 mb-6">
                <ClipboardCheck className="w-5 h-5 text-[#E50920]" />
                <h2 className="font-display text-2xl uppercase text-white">Mark Attendance</h2>
              </div>
              <form onSubmit={handleMarkAttendance} className="space-y-4">
                <div>
                  <label className="block text-xs uppercase text-[#C7C7C7] mb-1.5">Member</label>
                  <select
                    value={selectedMemberId}
                    onChange={(e) => setSelectedMemberId(e.target.value)}
                    className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#E50920] focus:outline-none"
                  >
                    {members.map((m) => (
                      <option key={m.id} value={m.id}>
                        {m.fullName} ({m.planName})
                      </option>
                    ))}
                  </select>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase text-[#C7C7C7] mb-1.5">Date</label>
                    <input
                      type="date"
                      value={attDate}
                      onChange={(e) => setAttDate(e.target.value)}
                      className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#E50920] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase text-[#C7C7C7] mb-1.5">
                      Check-In Time
                    </label>
                    <input
                      type="text"
                      value={attTime}
                      onChange={(e) => setAttTime(e.target.value)}
                      className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#E50920] focus:outline-none"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase text-[#C7C7C7] mb-1.5">
                      Session Type
                    </label>
                    <input
                      type="text"
                      value={attSession}
                      onChange={(e) => setAttSession(e.target.value)}
                      className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#E50920] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase text-[#C7C7C7] mb-1.5">Status</label>
                    <select
                      value={attStatus}
                      onChange={(e) =>
                        setAttStatus(e.target.value as 'Present' | 'Absent' | 'Excused')
                      }
                      className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#E50920] focus:outline-none"
                    >
                      <option value="Present">Present</option>
                      <option value="Absent">Absent</option>
                      <option value="Excused">Excused</option>
                    </select>
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full min-h-[48px] py-3 bg-[#E50920] hover:bg-[#A80016] text-white text-xs font-semibold uppercase tracking-wider"
                >
                  Save Attendance Log
                </button>
              </form>
            </div>

            {/* Log Strength & Body Progress */}
            <div className="bg-[#111111] border border-white/10 p-6 sm:p-8">
              <div className="flex items-center gap-3 border-b border-white/10 pb-4 mb-6">
                <Dumbbell className="w-5 h-5 text-[#E50920]" />
                <h2 className="font-display text-2xl uppercase text-white">
                  Log Fitness Progress
                </h2>
              </div>
              <form onSubmit={handleLogProgress} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs uppercase text-[#C7C7C7] mb-1.5">Member</label>
                    <select
                      value={progMemberId}
                      onChange={(e) => setProgMemberId(e.target.value)}
                      className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#E50920] focus:outline-none"
                    >
                      {members.map((m) => (
                        <option key={m.id} value={m.id}>
                          {m.fullName}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs uppercase text-[#C7C7C7] mb-1.5">Date</label>
                    <input
                      type="date"
                      value={progDate}
                      onChange={(e) => setProgDate(e.target.value)}
                      className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#E50920] focus:outline-none"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <input
                    type="number"
                    step="0.1"
                    required
                    placeholder="Weight (kg)*"
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    className="bg-[#080808] border border-white/15 px-3 py-2 text-sm text-white focus:border-[#E50920] focus:outline-none"
                  />
                  <input
                    type="number"
                    step="0.1"
                    placeholder="Body Fat %"
                    value={bodyFatPct}
                    onChange={(e) => setBodyFatPct(e.target.value)}
                    className="bg-[#080808] border border-white/15 px-3 py-2 text-sm text-white focus:border-[#E50920] focus:outline-none"
                  />
                  <input
                    type="number"
                    step="0.5"
                    placeholder="Bench (kg)"
                    value={benchKg}
                    onChange={(e) => setBenchKg(e.target.value)}
                    className="bg-[#080808] border border-white/15 px-3 py-2 text-sm text-white focus:border-[#E50920] focus:outline-none"
                  />
                  <input
                    type="number"
                    step="0.5"
                    placeholder="Squat (kg)"
                    value={squatKg}
                    onChange={(e) => setSquatKg(e.target.value)}
                    className="bg-[#080808] border border-white/15 px-3 py-2 text-sm text-white focus:border-[#E50920] focus:outline-none"
                  />
                  <input
                    type="number"
                    step="0.5"
                    placeholder="Deadlift (kg)"
                    value={deadliftKg}
                    onChange={(e) => setDeadliftKg(e.target.value)}
                    className="bg-[#080808] border border-white/15 px-3 py-2 text-sm text-white focus:border-[#E50920] focus:outline-none"
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="Coaching notes & technique feedback..."
                  value={progNotes}
                  onChange={(e) => setProgNotes(e.target.value)}
                  className="w-full bg-[#080808] border border-white/15 px-3.5 py-2 text-sm text-white focus:border-[#E50920] focus:outline-none"
                />
                <button
                  type="submit"
                  className="w-full min-h-[48px] py-3 bg-[#E50920] hover:bg-[#A80016] text-white text-xs font-semibold uppercase tracking-wider"
                >
                  Save Progress Assessment
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Recent Attendance Table */}
        <div className="bg-[#111111] border border-white/10 p-6 sm:p-8">
          <h2 className="font-display text-2xl uppercase text-white mb-4">
            Recent Floor Attendance
          </h2>
          {attendance.length === 0 ? (
            <p className="text-sm text-[#C7C7C7]">No attendance logged yet.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-white/15 text-xs uppercase text-[#C7C7C7]">
                    <th className="py-3 pr-4">Member</th>
                    <th className="py-3 pr-4">Date</th>
                    <th className="py-3 pr-4">Time</th>
                    <th className="py-3 pr-4">Session</th>
                    <th className="py-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {attendance.map((row) => (
                    <tr key={row.id}>
                      <td className="py-3 pr-4 font-semibold text-white">{row.memberName}</td>
                      <td className="py-3 pr-4 font-mono-tabular text-[#C7C7C7]">{row.date}</td>
                      <td className="py-3 pr-4 font-mono-tabular text-[#C7C7C7]">
                        {row.checkInTime}
                      </td>
                      <td className="py-3 pr-4 text-[#C7C7C7]">{row.sessionType}</td>
                      <td className="py-3 text-right text-white font-semibold">{row.status}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
