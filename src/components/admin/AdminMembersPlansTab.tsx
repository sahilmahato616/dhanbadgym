import React, { useMemo, useState } from 'react';
import {
  Download,
  Edit3,
  Eye,
  Plus,
  RefreshCw,
  Search,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../../firebase';
import {
  AttendanceRecord,
  MemberRecord,
  MembershipPlan,
  PaymentRecord,
  TrainerRecord,
} from '../../types';
import { addMonthsIso, logAdminActivity, triggerCsvDownload } from '../../utils/uploadHelper';
import { AdminConfirmModal } from './AdminConfirmModal';

interface AdminMembersPlansTabProps {
  mode: 'members' | 'plans';
  members: MemberRecord[];
  plans: MembershipPlan[];
  trainers: TrainerRecord[];
  attendance: AttendanceRecord[];
  payments: PaymentRecord[];
  onRefreshAll: () => Promise<void>;
  setNotice: (msg: string) => void;
  setErrorMsg: (msg: string) => void;
}

export const AdminMembersPlansTab: React.FC<AdminMembersPlansTabProps> = ({
  mode,
  members,
  plans,
  trainers,
  attendance,
  payments,
  onRefreshAll,
  setNotice,
  setErrorMsg,
}) => {
  const todayIso = new Date().toISOString().slice(0, 10);

  // Member Search & Filter
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [busy, setBusy] = useState(false);

  // Member Add/Edit Form
  const [editingMember, setEditingMember] = useState<MemberRecord | null>(null);
  const [memName, setMemName] = useState('');
  const [memEmail, setMemEmail] = useState('');
  const [memPhone, setMemPhone] = useState('');
  const [memPlanName, setMemPlanName] = useState(plans[0]?.name || 'Monthly Membership');
  const [memStatus, setMemStatus] = useState<MemberRecord['status']>('Active');
  const [memStart, setMemStart] = useState(todayIso);
  const [memExpiry, setMemExpiry] = useState(() => addMonthsIso(todayIso, 1));
  const [memTrainerId, setMemTrainerId] = useState('');
  const [memGoal, setMemGoal] = useState('');

  // Member Profile & Renewal Modals
  const [profileMember, setProfileMember] = useState<MemberRecord | null>(null);
  const [renewMember, setRenewMember] = useState<MemberRecord | null>(null);
  const [renewPlanName, setRenewPlanName] = useState(plans[0]?.name || 'Monthly Membership');
  const [renewStartDate, setRenewStartDate] = useState(todayIso);
  const [deleteMemberTarget, setDeleteMemberTarget] = useState<MemberRecord | null>(null);

  // Plan Create / Edit Form
  const [editingPlanId, setEditingPlanId] = useState<string>('');
  const [planName, setPlanName] = useState('');
  const [planDurationLabel, setPlanDurationLabel] = useState('1 Month');
  const [planMonths, setPlanMonths] = useState(1);
  const [planPrice, setPlanPrice] = useState('');
  const [planDesc, setPlanDesc] = useState('');
  const [planBenefitsText, setPlanBenefitsText] = useState('');
  const [planFeatured, setPlanFeatured] = useState(false);
  const [planActive, setPlanActive] = useState(true);
  const [deletePlanTarget, setDeletePlanTarget] = useState<MembershipPlan | null>(null);

  const filteredMembers = useMemo(() => {
    const q = search.trim().toLowerCase();
    return members.filter((m) => {
      const matchQuery =
        !q ||
        m.fullName.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q) ||
        (m.phone || '').toLowerCase().includes(q) ||
        m.planName.toLowerCase().includes(q);
      const matchStatus =
        statusFilter === 'All' ||
        (statusFilter === 'Expiring Soon'
          ? m.status === 'Expiring Soon' ||
            (m.expiryDate && m.expiryDate >= todayIso && m.expiryDate <= addMonthsIso(todayIso, 0) === false &&
              (new Date(m.expiryDate).getTime() - new Date(todayIso).getTime()) / 86400000 <= 14)
          : m.status === statusFilter);
      return matchQuery && matchStatus;
    });
  }, [members, search, statusFilter, todayIso]);

  const resetMemberForm = () => {
    setEditingMember(null);
    setMemName('');
    setMemEmail('');
    setMemPhone('');
    setMemPlanName(plans[0]?.name || 'Monthly Membership');
    setMemStatus('Active');
    setMemStart(todayIso);
    setMemExpiry(addMonthsIso(todayIso, 1));
    setMemTrainerId('');
    setMemGoal('');
  };

  const handleSelectPlanForMember = (selectedName: string, currentStart: string) => {
    setMemPlanName(selectedName);
    const matched = plans.find((p) => p.name === selectedName);
    if (matched) {
      setMemExpiry(addMonthsIso(currentStart || todayIso, matched.durationMonths || 1));
    }
  };

  const startEditMember = (m: MemberRecord) => {
    setEditingMember(m);
    setMemName(m.fullName);
    setMemEmail(m.email);
    setMemPhone(m.phone || '');
    setMemPlanName(m.planName);
    setMemStatus(m.status);
    setMemStart(m.startDate);
    setMemExpiry(m.expiryDate);
    setMemTrainerId(m.assignedTrainerId || '');
    setMemGoal(m.fitnessGoal || '');
  };

  const handleSaveMember = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (memName.trim().length < 2 || !memEmail.includes('@') || !memStart || !memExpiry) {
      setErrorMsg('Please enter valid Full Name, Email, Start Date, and Expiry Date.');
      return;
    }
    setBusy(true);
    const trainer = trainers.find((t) => t.id === memTrainerId);
    const planObj = plans.find((p) => p.name === memPlanName);

    try {
      if (editingMember) {
        await updateDoc(doc(db, 'members', editingMember.id), {
          fullName: memName.trim(),
          email: memEmail.trim().toLowerCase(),
          phone: memPhone.trim(),
          uid: editingMember.uid || '',
          planId: planObj?.id || editingMember.planId || '',
          planName: memPlanName,
          status: memStatus,
          startDate: memStart,
          expiryDate: memExpiry,
          assignedTrainerId: trainer?.id || '',
          assignedTrainerName: trainer?.name || '',
          fitnessGoal: memGoal.trim(),
          updatedAt: serverTimestamp(),
        });
        await logAdminActivity('Updated Member', 'Members', `Updated ${memName} (${memPlanName})`);
        setNotice(`Updated member record for ${memName}.`);
      } else {
        await addDoc(collection(db, 'members'), {
          fullName: memName.trim(),
          email: memEmail.trim().toLowerCase(),
          phone: memPhone.trim(),
          uid: '',
          planId: planObj?.id || '',
          planName: memPlanName,
          status: memStatus,
          startDate: memStart,
          expiryDate: memExpiry,
          assignedTrainerId: trainer?.id || '',
          assignedTrainerName: trainer?.name || '',
          fitnessGoal: memGoal.trim(),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await logAdminActivity('Added Member', 'Members', `Added ${memName} on ${memPlanName}`);
        setNotice(`Added member ${memName} (${memPlanName}).`);
      }
      resetMemberForm();
      await onRefreshAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save member record.');
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmDeleteMember = async () => {
    if (!deleteMemberTarget) return;
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'members', deleteMemberTarget.id));
      await logAdminActivity(
        'Deleted Member',
        'Members',
        `Deleted ${deleteMemberTarget.fullName} (${deleteMemberTarget.email})`
      );
      setNotice(`Deleted member ${deleteMemberTarget.fullName}.`);
      setDeleteMemberTarget(null);
      await onRefreshAll();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `members/${deleteMemberTarget.id}`);
    } finally {
      setBusy(false);
    }
  };

  const handleRenewMembership = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renewMember) return;
    const planObj = plans.find((p) => p.name === renewPlanName);
    const months = planObj?.durationMonths || 1;
    const newExpiry = addMonthsIso(renewStartDate, months);
    setBusy(true);
    try {
      await updateDoc(doc(db, 'members', renewMember.id), {
        planId: planObj?.id || renewMember.planId || '',
        planName: renewPlanName,
        status: 'Active',
        startDate: renewStartDate,
        expiryDate: newExpiry,
        updatedAt: serverTimestamp(),
      });
      await logAdminActivity(
        'Renewed Membership',
        'Memberships',
        `Renewed ${renewMember.fullName} to ${renewPlanName} until ${newExpiry}`
      );
      setNotice(`Renewed ${renewMember.fullName} until ${newExpiry}.`);
      setRenewMember(null);
      await onRefreshAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to renew membership.');
    } finally {
      setBusy(false);
    }
  };

  const handleExportMembersCsv = () => {
    triggerCsvDownload(
      `DHANBAD_GYM_Members_${todayIso}.csv`,
      ['Full Name', 'Email', 'Phone', 'Plan', 'Status', 'Start Date', 'Expiry Date', 'Trainer', 'Goal'],
      filteredMembers.map((m) => [
        m.fullName,
        m.email,
        m.phone || '',
        m.planName,
        m.status,
        m.startDate,
        m.expiryDate,
        m.assignedTrainerName || '',
        m.fitnessGoal || '',
      ])
    );
    setNotice(`Exported ${filteredMembers.length} member records to CSV.`);
  };

  // Plans Handlers
  const startEditPlan = (p: MembershipPlan) => {
    setEditingPlanId(p.id);
    setPlanName(p.name);
    setPlanDurationLabel(p.durationLabel);
    setPlanMonths(p.durationMonths);
    setPlanPrice(p.priceDisplay);
    setPlanDesc(p.description || '');
    setPlanBenefitsText((p.benefits || []).join('\n'));
    setPlanFeatured(Boolean(p.featured));
    setPlanActive(p.active);
  };

  const resetPlanForm = () => {
    setEditingPlanId('');
    setPlanName('');
    setPlanDurationLabel('1 Month');
    setPlanMonths(1);
    setPlanPrice('');
    setPlanDesc('');
    setPlanBenefitsText('');
    setPlanFeatured(false);
    setPlanActive(true);
  };

  const handleSavePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;
    if (planName.trim().length < 2 || planPrice.trim().length < 1) {
      setErrorMsg('Please enter valid Plan Name and Price.');
      return;
    }
    setBusy(true);
    const benefits = planBenefitsText
      .split('\n')
      .map((l) => l.trim())
      .filter(Boolean)
      .slice(0, 12);

    const payload = {
      name: planName.trim().slice(0, 120),
      durationLabel: planDurationLabel.trim().slice(0, 80) || `${planMonths} Months`,
      durationMonths: Math.max(1, Number(planMonths) || 1),
      priceDisplay: planPrice.trim().slice(0, 80),
      description: planDesc.trim().slice(0, 600),
      benefits,
      featured: planFeatured,
      active: planActive,
      order: editingPlanId
        ? plans.find((p) => p.id === editingPlanId)?.order || plans.length + 1
        : plans.length + 1,
      updatedAt: serverTimestamp(),
    };

    try {
      if (editingPlanId) {
        await setDoc(doc(db, 'membershipPlans', editingPlanId), payload);
        await logAdminActivity('Updated Membership Plan', 'Plans', `Updated plan ${planName}`);
        setNotice(`Updated plan "${planName}".`);
      } else {
        const newId = `plan-${Date.now()}`;
        await setDoc(doc(db, 'membershipPlans', newId), payload);
        await logAdminActivity('Created Membership Plan', 'Plans', `Created plan ${planName}`);
        setNotice(`Created new membership plan "${planName}".`);
      }
      resetPlanForm();
      await onRefreshAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save membership plan.');
    } finally {
      setBusy(false);
    }
  };

  const handleTogglePlanActive = async (p: MembershipPlan) => {
    setBusy(true);
    try {
      await updateDoc(doc(db, 'membershipPlans', p.id), {
        active: !p.active,
        updatedAt: serverTimestamp(),
      });
      await logAdminActivity(
        !p.active ? 'Activated Plan' : 'Deactivated Plan',
        'Plans',
        `${p.name} set to ${!p.active ? 'Active' : 'Inactive'}`
      );
      setNotice(`${p.name} is now ${!p.active ? 'Active' : 'Inactive'}.`);
      await onRefreshAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to update plan status.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeletePlan = async () => {
    if (!deletePlanTarget) return;
    setBusy(true);
    try {
      await deleteDoc(doc(db, 'membershipPlans', deletePlanTarget.id));
      await logAdminActivity('Deleted Plan', 'Plans', `Deleted plan ${deletePlanTarget.name}`);
      setNotice(`Deleted plan ${deletePlanTarget.name}.`);
      setDeletePlanTarget(null);
      await onRefreshAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to delete plan.');
    } finally {
      setBusy(false);
    }
  };

  if (mode === 'plans') {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Create / Edit Plan Form */}
          <form
            onSubmit={handleSavePlan}
            className="lg:col-span-5 bg-[#111111] border border-white/15 p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="font-display text-xl uppercase text-white">
                {editingPlanId ? 'Edit Membership Plan' : 'Create Membership Plan'}
              </h2>
              {editingPlanId && (
                <button
                  type="button"
                  onClick={resetPlanForm}
                  className="text-xs text-[#C7C7C7] hover:text-white uppercase"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            <div>
              <label className="block text-xs uppercase text-[#C7C7C7] mb-1">Plan Name</label>
              <input
                type="text"
                required
                value={planName}
                onChange={(e) => setPlanName(e.target.value)}
                placeholder="e.g., Quarterly Elite"
                className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-sm text-white"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs uppercase text-[#C7C7C7] mb-1">
                  Duration Label
                </label>
                <input
                  type="text"
                  required
                  value={planDurationLabel}
                  onChange={(e) => setPlanDurationLabel(e.target.value)}
                  placeholder="3 Months"
                  className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-sm text-white"
                />
              </div>
              <div>
                <label className="block text-xs uppercase text-[#C7C7C7] mb-1">Months</label>
                <input
                  type="number"
                  min={1}
                  max={60}
                  required
                  value={planMonths}
                  onChange={(e) => setPlanMonths(Number(e.target.value))}
                  className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-sm text-white"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase text-[#C7C7C7] mb-1">
                Display Price (INR)
              </label>
              <input
                type="text"
                required
                value={planPrice}
                onChange={(e) => setPlanPrice(e.target.value)}
                placeholder="e.g., INR 4,500"
                className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs uppercase text-[#C7C7C7] mb-1">Description</label>
              <textarea
                rows={2}
                value={planDesc}
                onChange={(e) => setPlanDesc(e.target.value)}
                className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-sm text-white"
              />
            </div>

            <div>
              <label className="block text-xs uppercase text-[#C7C7C7] mb-1">
                Benefits (one per line, max 12)
              </label>
              <textarea
                rows={4}
                value={planBenefitsText}
                onChange={(e) => setPlanBenefitsText(e.target.value)}
                placeholder="Full floor access&#10;Body composition check-in&#10;Trainer orientation"
                className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-xs text-white"
              />
            </div>

            <div className="flex items-center gap-6 text-xs text-white">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={planActive}
                  onChange={(e) => setPlanActive(e.target.checked)}
                />
                <span>Active (Visible Publicly)</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={planFeatured}
                  onChange={(e) => setPlanFeatured(e.target.checked)}
                />
                <span>Highlight as Popular</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={busy}
              className="w-full min-h-[44px] py-2.5 bg-[#E50920] hover:bg-[#A80016] text-white text-xs font-semibold uppercase tracking-wider"
            >
              {busy ? 'Saving...' : editingPlanId ? 'Update Membership Plan' : 'Create Membership Plan'}
            </button>
          </form>

          {/* Plans List & Expiry Tracker */}
          <div className="lg:col-span-7 space-y-6">
            <div className="bg-[#111111] border border-white/15 p-6 space-y-4">
              <h2 className="font-display text-xl uppercase text-white border-b border-white/10 pb-3">
                Membership Plans ({plans.length})
              </h2>
              <div className="space-y-3">
                {plans.map((p) => (
                  <div
                    key={p.id}
                    className={`bg-[#080808] border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                      p.featured ? 'border-[#E50920]' : 'border-white/15'
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-display text-lg uppercase text-white">{p.name}</h3>
                        <span
                          className={`text-[10px] uppercase font-semibold px-2 py-0.5 border ${
                            p.active
                              ? 'border-white/30 text-white'
                              : 'border-[#E50920]/50 text-[#E50920]'
                          }`}
                        >
                          {p.active ? 'Active' : 'Inactive'}
                        </span>
                      </div>
                      <p className="text-xs text-[#C7C7C7]">
                        {p.durationLabel} ({p.durationMonths} mo) ·{' '}
                        <span className="text-white font-semibold">{p.priceDisplay}</span>
                      </p>
                      <p className="text-xs text-[#C7C7C7]">{p.description}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => startEditPlan(p)}
                        className="px-3 py-1.5 border border-white/25 hover:border-white text-xs text-white uppercase font-semibold inline-flex items-center gap-1"
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => handleTogglePlanActive(p)}
                        className="px-3 py-1.5 border border-white/25 hover:border-white text-xs text-[#C7C7C7] hover:text-white uppercase font-semibold"
                      >
                        {p.active ? 'Deactivate' : 'Activate'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletePlanTarget(p)}
                        className="p-2 text-[#C7C7C7] hover:text-[#E50920]"
                        aria-label={`Delete plan ${p.name}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <AdminConfirmModal
          open={Boolean(deletePlanTarget)}
          title="Delete Membership Plan?"
          message={`Permanently delete plan "${deletePlanTarget?.name}"? Existing member records keep their stored plan name, but this tier will no longer appear on the website.`}
          confirmLabel="Delete Plan"
          busy={busy}
          onCancel={() => setDeletePlanTarget(null)}
          onConfirm={handleDeletePlan}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Add / Edit Member Form */}
        <form
          onSubmit={handleSaveMember}
          className="xl:col-span-4 bg-[#111111] border border-white/15 p-6 space-y-4"
        >
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h2 className="font-display text-xl uppercase text-white">
              {editingMember ? 'Edit Member' : 'Add Gym Member'}
            </h2>
            {editingMember && (
              <button
                type="button"
                onClick={resetMemberForm}
                className="text-xs text-[#C7C7C7] hover:text-white uppercase"
              >
                Cancel
              </button>
            )}
          </div>

          <input
            type="text"
            required
            placeholder="Full Name"
            value={memName}
            onChange={(e) => setMemName(e.target.value)}
            className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-sm text-white"
          />
          <input
            type="email"
            required
            placeholder="Email Address (for Student Zone sync)"
            value={memEmail}
            onChange={(e) => setMemEmail(e.target.value)}
            className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-sm text-white"
          />
          <input
            type="tel"
            placeholder="Phone Number"
            value={memPhone}
            onChange={(e) => setMemPhone(e.target.value)}
            className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-sm text-white"
          />

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] uppercase text-[#C7C7C7] mb-1">Plan</label>
              <select
                value={memPlanName}
                onChange={(e) => handleSelectPlanForMember(e.target.value, memStart)}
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
              <label className="block text-[11px] uppercase text-[#C7C7C7] mb-1">Status</label>
              <select
                value={memStatus}
                onChange={(e) => setMemStatus(e.target.value as MemberRecord['status'])}
                className="w-full bg-[#080808] border border-white/15 px-2.5 py-2 text-xs text-white"
              >
                <option value="Active">Active</option>
                <option value="Pending">Pending</option>
                <option value="Expiring Soon">Expiring Soon</option>
                <option value="Expired">Expired</option>
                <option value="Suspended">Suspended</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[11px] uppercase text-[#C7C7C7] mb-1">Start Date</label>
              <input
                type="date"
                required
                value={memStart}
                onChange={(e) => {
                  setMemStart(e.target.value);
                  handleSelectPlanForMember(memPlanName, e.target.value);
                }}
                className="w-full bg-[#080808] border border-white/15 px-2.5 py-2 text-xs text-white"
              />
            </div>
            <div>
              <label className="block text-[11px] uppercase text-[#C7C7C7] mb-1">Expiry Date</label>
              <input
                type="date"
                required
                value={memExpiry}
                onChange={(e) => setMemExpiry(e.target.value)}
                className="w-full bg-[#080808] border border-white/15 px-2.5 py-2 text-xs text-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] uppercase text-[#C7C7C7] mb-1">
              Assigned Trainer
            </label>
            <select
              value={memTrainerId}
              onChange={(e) => setMemTrainerId(e.target.value)}
              className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-xs text-white"
            >
              <option value="">General Floor Team</option>
              {trainers.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name} ({t.specialty})
                </option>
              ))}
            </select>
          </div>

          <input
            type="text"
            placeholder="Fitness Goal (optional)"
            value={memGoal}
            onChange={(e) => setMemGoal(e.target.value)}
            className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-sm text-white"
          />

          <button
            type="submit"
            disabled={busy}
            className="w-full min-h-[44px] py-2.5 bg-[#E50920] hover:bg-[#A80016] text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            <span>{busy ? 'Saving...' : editingMember ? 'Save Member Changes' : 'Add Member'}</span>
          </button>
        </form>

        {/* Member Directory Table */}
        <div className="xl:col-span-8 bg-[#111111] border border-white/15 p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
            <h2 className="font-display text-xl uppercase text-white">
              Member Directory ({filteredMembers.length})
            </h2>
            <button
              type="button"
              onClick={handleExportMembersCsv}
              className="min-h-[40px] px-4 py-2 border border-white/25 hover:border-white text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 self-start"
            >
              <Download className="w-3.5 h-3.5 text-[#E50920]" />
              <span>Export CSV</span>
            </button>
          </div>

          {/* Search & Status Filter */}
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
            <div className="sm:col-span-8 relative">
              <Search className="w-4 h-4 text-[#C7C7C7] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search by name, email, phone, or plan..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-[#080808] border border-white/15 pl-9 pr-3 py-2 text-sm text-white"
              />
            </div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="sm:col-span-4 bg-[#080808] border border-white/15 px-3 py-2 text-xs uppercase text-white"
            >
              <option value="All">All Statuses</option>
              <option value="Active">Active</option>
              <option value="Pending">Pending</option>
              <option value="Expiring Soon">Expiring Soon</option>
              <option value="Expired">Expired</option>
              <option value="Suspended">Suspended</option>
            </select>
          </div>

          {filteredMembers.length === 0 ? (
            <p className="text-sm text-[#C7C7C7] py-6">No matching members found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead>
                  <tr className="border-b border-white/15 text-xs uppercase text-[#C7C7C7]">
                    <th className="py-2.5 pr-3">Member</th>
                    <th className="py-2.5 pr-3">Plan</th>
                    <th className="py-2.5 pr-3">Validity</th>
                    <th className="py-2.5 pr-3">Status</th>
                    <th className="py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/10">
                  {filteredMembers.map((m) => (
                    <tr key={m.id} className="hover:bg-white/5">
                      <td className="py-3 pr-3">
                        <p className="text-white font-semibold">{m.fullName}</p>
                        <p className="text-xs text-[#C7C7C7]">{m.email}</p>
                      </td>
                      <td className="py-3 pr-3 text-[#C7C7C7]">
                        <p className="text-white">{m.planName}</p>
                        <p className="text-[11px]">{m.assignedTrainerName || 'Floor Team'}</p>
                      </td>
                      <td className="py-3 pr-3 font-mono-tabular text-xs">
                        <p className="text-[#C7C7C7]">{m.startDate}</p>
                        <p className="text-[#E50920] font-semibold">Exp: {m.expiryDate}</p>
                      </td>
                      <td className="py-3 pr-3 font-semibold text-xs uppercase">
                        <span className={m.status === 'Active' ? 'text-white' : 'text-[#E50920]'}>
                          {m.status}
                        </span>
                      </td>
                      <td className="py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => setProfileMember(m)}
                            title="View Member Profile"
                            className="p-1.5 text-[#C7C7C7] hover:text-white"
                          >
                            <Eye className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setRenewMember(m);
                              setRenewPlanName(m.planName || plans[0]?.name || 'Monthly Membership');
                              setRenewStartDate(m.expiryDate > todayIso ? m.expiryDate : todayIso);
                            }}
                            title="Renew Membership"
                            className="p-1.5 text-[#C7C7C7] hover:text-[#E50920]"
                          >
                            <RefreshCw className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => startEditMember(m)}
                            title="Edit Member"
                            className="p-1.5 text-[#C7C7C7] hover:text-white"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteMemberTarget(m)}
                            title="Delete Member"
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

      {/* Member Profile Modal */}
      {profileMember && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-[#111111] border border-white/25 max-w-2xl w-full p-6 space-y-5 relative max-h-[85vh] overflow-y-auto">
            <button
              type="button"
              onClick={() => setProfileMember(null)}
              className="absolute top-3 right-3 p-2 text-[#C7C7C7] hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-3 border-b border-white/10 pb-4">
              <UserCheck className="w-6 h-6 text-[#E50920]" />
              <div>
                <h3 className="font-display text-2xl uppercase text-white">
                  {profileMember.fullName}
                </h3>
                <p className="text-xs text-[#C7C7C7]">
                  {profileMember.email} · {profileMember.phone || 'No phone on file'}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs bg-[#080808] border border-white/10 p-4">
              <div>
                <p className="text-[#C7C7C7] uppercase">Plan</p>
                <p className="text-white font-semibold mt-1">{profileMember.planName}</p>
              </div>
              <div>
                <p className="text-[#C7C7C7] uppercase">Start / Expiry</p>
                <p className="text-white font-mono-tabular mt-1">
                  {profileMember.startDate} → {profileMember.expiryDate}
                </p>
              </div>
              <div>
                <p className="text-[#C7C7C7] uppercase">Trainer</p>
                <p className="text-white mt-1">
                  {profileMember.assignedTrainerName || 'Floor Team'}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="font-display text-sm uppercase text-white">
                Linked Payment History
              </h4>
              {payments.filter((p) => p.memberId === profileMember.id).length === 0 ? (
                <p className="text-xs text-[#C7C7C7]">No payment records linked to this member.</p>
              ) : (
                <div className="divide-y divide-white/10 border border-white/10 bg-[#080808] px-3">
                  {payments
                    .filter((p) => p.memberId === profileMember.id)
                    .map((p) => (
                      <div key={p.id} className="py-2 flex justify-between text-xs">
                        <span className="text-white">
                          {p.receiptNumber} · {p.paymentDate} ({p.paymentMethod})
                        </span>
                        <span className="text-[#E50920] font-semibold">
                          INR {p.amountInr.toLocaleString('en-IN')} · {p.status}
                        </span>
                      </div>
                    ))}
                </div>
              )}
            </div>

            <div className="space-y-2">
              <h4 className="font-display text-sm uppercase text-white">Recent Attendance Logs</h4>
              {attendance.filter((a) => a.memberId === profileMember.id).length === 0 ? (
                <p className="text-xs text-[#C7C7C7]">No attendance recorded yet.</p>
              ) : (
                <div className="divide-y divide-white/10 border border-white/10 bg-[#080808] px-3 max-h-40 overflow-y-auto">
                  {attendance
                    .filter((a) => a.memberId === profileMember.id)
                    .slice(0, 10)
                    .map((a) => (
                      <div key={a.id} className="py-2 flex justify-between text-xs">
                        <span className="text-white font-mono-tabular">
                          {a.date} ({a.checkInTime})
                        </span>
                        <span className="text-[#C7C7C7]">{a.status}</span>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Renewal Management Modal */}
      {renewMember && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleRenewMembership}
            className="bg-[#111111] border border-white/25 max-w-md w-full p-6 space-y-4 relative"
          >
            <button
              type="button"
              onClick={() => setRenewMember(null)}
              className="absolute top-3 right-3 p-2 text-[#C7C7C7] hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
            <h3 className="font-display text-xl uppercase text-white">
              Renew Membership: {renewMember.fullName}
            </h3>
            <div>
              <label className="block text-xs uppercase text-[#C7C7C7] mb-1">
                Select Renewal Plan
              </label>
              <select
                value={renewPlanName}
                onChange={(e) => setRenewPlanName(e.target.value)}
                className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-sm text-white"
              >
                {plans.map((p) => (
                  <option key={p.id} value={p.name}>
                    {p.name} ({p.durationLabel} - {p.priceDisplay})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs uppercase text-[#C7C7C7] mb-1">
                New Cycle Start Date
              </label>
              <input
                type="date"
                required
                value={renewStartDate}
                onChange={(e) => setRenewStartDate(e.target.value)}
                className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-sm text-white"
              />
            </div>
            <p className="text-xs text-[#C7C7C7]">
              New Expiry Date:{' '}
              <span className="text-[#E50920] font-semibold font-mono-tabular">
                {addMonthsIso(
                  renewStartDate,
                  plans.find((p) => p.name === renewPlanName)?.durationMonths || 1
                )}
              </span>
            </p>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRenewMember(null)}
                className="px-4 py-2 border border-white/25 text-xs uppercase text-white"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="px-5 py-2 bg-[#E50920] hover:bg-[#A80016] text-xs font-semibold uppercase text-white"
              >
                Confirm Renewal
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Confirm Delete Member */}
      <AdminConfirmModal
        open={Boolean(deleteMemberTarget)}
        title="Delete Member Record?"
        message={`Remove ${deleteMemberTarget?.fullName} (${deleteMemberTarget?.email}) permanently from the Member Directory?`}
        confirmLabel="Delete Member"
        busy={busy}
        onCancel={() => setDeleteMemberTarget(null)}
        onConfirm={handleConfirmDeleteMember}
      />
    </div>
  );
};
