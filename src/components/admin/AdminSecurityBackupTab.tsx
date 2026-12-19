import React, { useMemo, useState } from 'react';
import {
  Activity,
  Database,
  Download,
  RefreshCw,
  Search,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { collection, doc, getDocs, limit, serverTimestamp, setDoc } from 'firebase/firestore';
import { db } from '../../firebase';
import { ActivityLog, AdminRecord, SiteSettings } from '../../types';
import { logAdminActivity, triggerJsonDownload } from '../../utils/uploadHelper';
import { AdminConfirmModal } from './AdminConfirmModal';
import { buildFirestoreSiteSettingsPayload } from './cmsPublishHelper';

interface AdminSecurityBackupTabProps {
  activityLogs: ActivityLog[];
  adminsList: AdminRecord[];
  onRefreshAll: () => Promise<void>;
  onSeedCatalog: () => Promise<void>;
  setNotice: (msg: string) => void;
  setErrorMsg: (msg: string) => void;
}

interface BackupBundle {
  exportedAt: string;
  brand: string;
  siteSettings?: SiteSettings;
  courses?: Array<{ id: string } & Record<string, unknown>>;
  membershipPlans?: Array<{ id: string } & Record<string, unknown>>;
  trainers?: Array<{ id: string } & Record<string, unknown>>;
  members?: Array<{ id: string } & Record<string, unknown>>;
  payments?: Array<{ id: string } & Record<string, unknown>>;
  blogPosts?: Array<{ id: string } & Record<string, unknown>>;
  gallery?: Array<{ id: string } & Record<string, unknown>>;
  downloads?: Array<{ id: string } & Record<string, unknown>>;
}

export const AdminSecurityBackupTab: React.FC<AdminSecurityBackupTabProps> = ({
  activityLogs,
  adminsList,
  onRefreshAll,
  onSeedCatalog,
  setNotice,
  setErrorMsg,
}) => {
  const [logSearch, setLogSearch] = useState('');
  const [busy, setBusy] = useState(false);
  const [pendingRestore, setPendingRestore] = useState<BackupBundle | null>(null);
  const [confirmSeedOpen, setConfirmSeedOpen] = useState(false);

  const filteredLogs = useMemo(() => {
    const q = logSearch.trim().toLowerCase();
    return activityLogs.filter(
      (l) =>
        !q ||
        l.action.toLowerCase().includes(q) ||
        l.module.toLowerCase().includes(q) ||
        l.details.toLowerCase().includes(q) ||
        l.actorEmail.toLowerCase().includes(q)
    );
  }, [activityLogs, logSearch]);

  const handleExportFullBackup = async () => {
    setBusy(true);
    setErrorMsg('');
    try {
      const fetchCol = async (colName: string) => {
        const snap = await getDocs(collection(db, colName));
        return snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      };

      const [
        siteSnap,
        courses,
        membershipPlans,
        trainers,
        members,
        payments,
        blogPosts,
        gallery,
        downloads,
      ] = await Promise.all([
        getDocs(collection(db, 'siteSettings')),
        fetchCol('courses'),
        fetchCol('membershipPlans'),
        fetchCol('trainers'),
        fetchCol('members'),
        fetchCol('payments'),
        fetchCol('blogPosts'),
        fetchCol('gallery'),
        fetchCol('downloads'),
      ]);

      const generalDoc = siteSnap.docs.find((d) => d.id === 'general')?.data();
      const bundle: BackupBundle = {
        exportedAt: new Date().toISOString(),
        brand: 'DHANBAD GYM – WORLD CLASS',
        siteSettings: generalDoc as SiteSettings | undefined,
        courses,
        membershipPlans,
        trainers,
        members,
        payments,
        blogPosts,
        gallery,
        downloads,
      };

      const dateTag = new Date().toISOString().slice(0, 10);
      triggerJsonDownload(`DHANBAD_GYM_Backup_${dateTag}.json`, bundle);
      await logAdminActivity(
        'Exported Full Database Backup',
        'Security & Backup',
        `Exported JSON backup (${members.length} members, ${payments.length} payments)`
      );
      setNotice('Full database JSON backup downloaded.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to export database backup.');
    } finally {
      setBusy(false);
    }
  };

  const handleSelectBackupFile = async (file: File | undefined) => {
    if (!file) return;
    setErrorMsg('');
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as BackupBundle;
      if (!parsed || typeof parsed !== 'object' || !parsed.exportedAt) {
        setErrorMsg('Invalid backup JSON file format.');
        return;
      }
      setPendingRestore(parsed);
    } catch {
      setErrorMsg('Unable to parse JSON backup file.');
    }
  };

  const handleConfirmRestore = async () => {
    if (!pendingRestore) return;
    setBusy(true);
    setErrorMsg('');
    try {
      if (pendingRestore.siteSettings) {
        const cleanSite = buildFirestoreSiteSettingsPayload(pendingRestore.siteSettings);
        await setDoc(doc(db, 'siteSettings', 'general'), {
          ...cleanSite,
          updatedAt: serverTimestamp(),
        });
      }

      const restoreCollection = async (
        colName: string,
        rows?: Array<{ id: string } & Record<string, unknown>>,
        hasCreatedAt = true
      ) => {
        if (!Array.isArray(rows)) return;
        for (const row of rows) {
          const { id, ...rest } = row;
          if (!id || !/^[a-zA-Z0-9_-]+$/.test(id)) continue;
          const payload: Record<string, unknown> = { ...rest, updatedAt: serverTimestamp() };
          if (hasCreatedAt) payload.createdAt = serverTimestamp();
          if (colName === 'gallery' || colName === 'downloads') delete payload.updatedAt;
          await setDoc(doc(db, colName, id), payload);
        }
      };

      await restoreCollection('courses', pendingRestore.courses, true);
      await restoreCollection('membershipPlans', pendingRestore.membershipPlans, false);
      await restoreCollection('trainers', pendingRestore.trainers, true);
      await restoreCollection('blogPosts', pendingRestore.blogPosts, true);
      await restoreCollection('gallery', pendingRestore.gallery, true);

      await logAdminActivity(
        'Restored Database Backup',
        'Security & Backup',
        `Restored catalog & CMS backup from ${pendingRestore.exportedAt}`
      );
      setNotice('Backup restored successfully to live database.');
      setPendingRestore(null);
      await onRefreshAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Restore failed during write.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Database Backup & Restore */}
        <div className="lg:col-span-5 bg-[#111111] border border-white/15 p-6 space-y-5">
          <div className="flex items-center gap-2 border-b border-white/10 pb-3">
            <Database className="w-5 h-5 text-[#E50920]" />
            <h2 className="font-display text-xl uppercase text-white">
              Database Backup &amp; Restore
            </h2>
          </div>

          <p className="text-xs text-[#C7C7C7] leading-relaxed">
            Export an offline JSON snapshot of your entire website CMS, courses, membership plans,
            trainers, members, payments, blog articles, and gallery metadata.
          </p>

          <button
            type="button"
            disabled={busy}
            onClick={handleExportFullBackup}
            className="w-full min-h-[46px] py-3 bg-[#E50920] hover:bg-[#A80016] text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>{busy ? 'Preparing Backup...' : 'Download Full JSON Backup'}</span>
          </button>

          <div className="border-t border-white/10 pt-4 space-y-3">
            <label className="w-full min-h-[46px] border border-white/25 hover:border-white bg-[#080808] px-4 py-3 text-xs font-semibold uppercase tracking-wider text-white inline-flex items-center justify-center gap-2 cursor-pointer">
              <Upload className="w-4 h-4 text-[#E50920]" />
              <span>Restore From Backup JSON</span>
              <input
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => handleSelectBackupFile(e.target.files?.[0])}
              />
            </label>

            <button
              type="button"
              disabled={busy}
              onClick={() => setConfirmSeedOpen(true)}
              className="w-full min-h-[44px] border border-white/15 hover:border-white text-xs uppercase tracking-wider text-[#C7C7C7] hover:text-white inline-flex items-center justify-center gap-2"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#E50920]" />
              <span>Initialize / Repair Default Website Catalog</span>
            </button>
          </div>

          {/* Authorized Admins */}
          <div className="border-t border-white/10 pt-4 space-y-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#E50920]" />
              <h3 className="font-display text-sm uppercase text-white">
                Authorized Admin Accounts ({adminsList.length + 1})
              </h3>
            </div>
            <div className="bg-[#080808] border border-white/10 p-3 text-xs space-y-1.5">
              <p className="text-white font-semibold">Primary Owner Admin (Bootstrap Verified)</p>
              {adminsList.map((a) => (
                <p key={a.uid} className="text-[#C7C7C7]">
                  {a.name} · {a.email}
                </p>
              ))}
            </div>
          </div>
        </div>

        {/* Immutable Admin Activity Audit Logs */}
        <div className="lg:col-span-7 bg-[#111111] border border-white/15 p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-[#E50920]" />
              <h2 className="font-display text-xl uppercase text-white">
                Immutable Admin Activity Logs ({filteredLogs.length})
              </h2>
            </div>
            <span className="text-[11px] uppercase text-[#C7C7C7]">Append-Only Audit Trail</span>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-[#C7C7C7] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Filter audit logs by action, module, or admin email..."
              value={logSearch}
              onChange={(e) => setLogSearch(e.target.value)}
              className="w-full bg-[#080808] border border-white/15 pl-9 pr-3 py-2 text-sm text-white"
            />
          </div>

          <div className="divide-y divide-white/10 max-h-[520px] overflow-y-auto">
            {filteredLogs.length === 0 ? (
              <p className="text-sm text-[#C7C7C7] py-4">No activity records match your filter.</p>
            ) : (
              filteredLogs.map((log) => (
                <div key={log.id} className="py-3 space-y-1 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-white font-semibold uppercase">{log.action}</span>
                    <span className="text-[#E50920] font-semibold uppercase">{log.module}</span>
                  </div>
                  <p className="text-[#C7C7C7]">{log.details}</p>
                  <p className="text-[11px] text-white/50">Actor: {log.actorEmail}</p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Confirm Restore Modal with Backup Summary Preview */}
      <AdminConfirmModal
        open={Boolean(pendingRestore)}
        title="Restore Website Database Backup?"
        message={
          pendingRestore
            ? `Backup exported at ${pendingRestore.exportedAt}. Ready to restore: ${
                pendingRestore.siteSettings ? 'Website CMS Settings, ' : ''
              }${pendingRestore.courses?.length || 0} Courses, ${
                pendingRestore.membershipPlans?.length || 0
              } Plans, ${pendingRestore.trainers?.length || 0} Trainers, ${
                pendingRestore.blogPosts?.length || 0
              } Blog Posts, and ${pendingRestore.gallery?.length || 0} Gallery Items.`
            : ''
        }
        confirmLabel="Confirm & Restore"
        busy={busy}
        onCancel={() => setPendingRestore(null)}
        onConfirm={handleConfirmRestore}
      />

      <AdminConfirmModal
        open={confirmSeedOpen}
        title="Initialize Default Catalog?"
        message="This writes default DHANBAD GYM settings, 7 courses, 4 membership plans, default trainers, blog articles, and gallery items if not yet initialized."
        confirmLabel="Initialize Catalog"
        danger={false}
        busy={busy}
        onCancel={() => setConfirmSeedOpen(false)}
        onConfirm={async () => {
          setBusy(true);
          await onSeedCatalog();
          setConfirmSeedOpen(false);
          setBusy(false);
          setNotice('Default catalog initialized in Firestore.');
        }}
      />
    </div>
  );
};
