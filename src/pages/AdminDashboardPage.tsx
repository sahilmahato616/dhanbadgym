import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  BookOpen,
  Calendar,
  CheckCircle2,
  CreditCard,
  Download,
  Dumbbell,
  FileText,
  Image as ImageIcon,
  Inbox,
  Layout,
  LogOut,
  Settings,
  Shield,
  ShieldAlert,
  Users,
} from 'lucide-react';
import { collection, doc, getDoc, getDocs, limit, orderBy, query } from 'firebase/firestore';
import { db } from '../firebase';
import { useApp } from '../context/AppContext';
import {
  ActivityLog,
  AdminRecord,
  AttendanceRecord,
  BlogPost,
  CmsRevision,
  EnquiryRecord,
  MemberRecord,
  PaymentRecord,
  SiteSettings,
  TrainerContact,
  UserProfile,
} from '../types';
import { AdminOverviewTab } from '../components/admin/AdminOverviewTab';
import { AdminVisualEditorTab } from '../components/admin/AdminVisualEditorTab';
import { AdminCmsSettingsTab } from '../components/admin/AdminCmsSettingsTab';
import { AdminMembersPlansTab } from '../components/admin/AdminMembersPlansTab';
import { AdminAttendancePaymentsTab } from '../components/admin/AdminAttendancePaymentsTab';
import { AdminMediaContentTab } from '../components/admin/AdminMediaContentTab';
import { AdminSecurityBackupTab } from '../components/admin/AdminSecurityBackupTab';
import { publishCmsSettingsToDb, saveCmsDraftToDb } from '../components/admin/cmsPublishHelper';
import { logAdminActivity } from '../utils/uploadHelper';

type AdminTab =
  | 'overview'
  | 'visual-editor'
  | 'cms'
  | 'members'
  | 'plans'
  | 'attendance'
  | 'payments'
  | 'courses'
  | 'trainers'
  | 'blog'
  | 'gallery'
  | 'downloads'
  | 'enquiries'
  | 'security';

export const AdminDashboardPage: React.FC = () => {
  const {
    user,
    isAdmin,
    authReady,
    logout,
    navigate,
    siteSettings,
    courses,
    plans,
    trainers,
    blogPosts,
    gallery,
    downloads,
    refreshPublicData,
    seedInitialCatalog,
  } = useApp();

  const [tab, setTab] = useState<AdminTab>('overview');
  const [notice, setNotice] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [busy, setBusy] = useState(false);

  // Admin datasets
  const [members, setMembers] = useState<MemberRecord[]>([]);
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [enquiries, setEnquiries] = useState<EnquiryRecord[]>([]);
  const [usersList, setUsersList] = useState<UserProfile[]>([]);
  const [adminsList, setAdminsList] = useState<AdminRecord[]>([]);
  const [trainerContacts, setTrainerContacts] = useState<Record<string, TrainerContact>>({});
  const [allBlogPostsAdmin, setAllBlogPostsAdmin] = useState<BlogPost[]>(blogPosts);
  const [activityLogs, setActivityLogs] = useState<ActivityLog[]>([]);
  const [revisions, setRevisions] = useState<CmsRevision[]>([]);

  // Draft CMS state (isolated from live public siteSettings until Published!)
  const [draftSettings, setDraftSettings] = useState<SiteSettings>(siteSettings);
  const [draftLoadedFromDb, setDraftLoadedFromDb] = useState(false);

  const loadAdminDatasets = useCallback(async () => {
    if (!isAdmin || !user?.emailVerified) return;
    try {
      const [
        memSnap,
        attSnap,
        paySnap,
        enqSnap,
        usrSnap,
        admSnap,
        tcSnap,
        blogAdminSnap,
        logsSnap,
        revSnap,
        draftSnap,
      ] = await Promise.all([
        getDocs(query(collection(db, 'members'), limit(300))),
        getDocs(query(collection(db, 'attendance'), limit(400))),
        getDocs(query(collection(db, 'payments'), limit(300))),
        getDocs(query(collection(db, 'enquiries'), limit(200))),
        getDocs(query(collection(db, 'users'), limit(200))),
        getDocs(query(collection(db, 'admins'), limit(50))),
        getDocs(query(collection(db, 'trainerContacts'), limit(100))),
        getDocs(query(collection(db, 'blogPosts'), limit(100))),
        getDocs(query(collection(db, 'activityLogs'), orderBy('createdAt', 'desc'), limit(80))),
        getDocs(query(collection(db, 'cmsRevisions'), orderBy('createdAt', 'desc'), limit(20))),
        getDoc(doc(db, 'cmsDrafts', 'site')),
      ]);

      setMembers(memSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MemberRecord, 'id'>) })));
      setAttendance(
        attSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AttendanceRecord, 'id'>) }))
      );
      setPayments(
        paySnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PaymentRecord, 'id'>) }))
      );
      setEnquiries(
        enqSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<EnquiryRecord, 'id'>) }))
      );
      setUsersList(usrSnap.docs.map((d) => d.data() as UserProfile));
      setAdminsList(admSnap.docs.map((d) => d.data() as AdminRecord));

      const contactMap: Record<string, TrainerContact> = {};
      tcSnap.docs.forEach((d) => {
        contactMap[d.id] = d.data() as TrainerContact;
      });
      setTrainerContacts(contactMap);

      if (!blogAdminSnap.empty) {
        setAllBlogPostsAdmin(
          blogAdminSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BlogPost, 'id'>) }))
        );
      } else {
        setAllBlogPostsAdmin(blogPosts);
      }

      setActivityLogs(
        logsSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ActivityLog, 'id'>) }))
      );
      setRevisions(
        revSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CmsRevision, 'id'>) }))
      );

      if (!draftLoadedFromDb) {
        if (draftSnap.exists()) {
          const payload = draftSnap.data()?.payload as SiteSettings | undefined;
          if (payload) {
            setDraftSettings({ ...siteSettings, ...payload });
          }
        } else {
          setDraftSettings(siteSettings);
        }
        setDraftLoadedFromDb(true);
      }
    } catch (err) {
      console.error('Admin dataset load error:', err);
    }
  }, [isAdmin, user?.emailVerified, blogPosts, siteSettings, draftLoadedFromDb]);

  useEffect(() => {
    loadAdminDatasets();
  }, [loadAdminDatasets]);

  const handleRefreshAll = async () => {
    await refreshPublicData();
    await loadAdminDatasets();
  };

  const handleSaveDraft = async () => {
    setBusy(true);
    setErrorMsg('');
    try {
      await saveCmsDraftToDb(draftSettings);
      setNotice('Website changes saved privately as Draft (not yet published live).');
      await loadAdminDatasets();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save draft.');
    } finally {
      setBusy(false);
    }
  };

  const handlePublishLive = async (summary: string) => {
    setBusy(true);
    setErrorMsg('');
    try {
      await publishCmsSettingsToDb(draftSettings, summary);
      await handleRefreshAll();
      setNotice('Changes published live to the public website and saved to Version History.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to publish changes live.');
    } finally {
      setBusy(false);
    }
  };

  const handleRestoreRevision = async (rev: CmsRevision) => {
    setBusy(true);
    setErrorMsg('');
    try {
      const restored: SiteSettings = { ...siteSettings, ...rev.snapshot };
      setDraftSettings(restored);
      await publishCmsSettingsToDb(restored, `Restored previous version: ${rev.versionLabel}`);
      await logAdminActivity('Restored Version', 'Visual Editor', rev.versionLabel);
      await handleRefreshAll();
      setNotice(`Restored and published "${rev.versionLabel}".`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to restore version.');
    } finally {
      setBusy(false);
    }
  };

  if (!authReady) {
    return (
      <div className="min-h-[60vh] bg-[#080808] flex items-center justify-center text-sm text-[#C7C7C7]">
        Verifying Admin session...
      </div>
    );
  }

  if (!user || !user.emailVerified || !isAdmin) {
    return (
      <div className="min-h-[65vh] bg-[#080808] text-white flex items-center justify-center px-6 py-16">
        <div className="max-w-md w-full bg-[#111111] border border-white/15 p-8 text-center space-y-4">
          <ShieldAlert className="w-8 h-8 text-[#E50920] mx-auto" />
          <h1 className="font-display text-3xl uppercase">Admin Access Required</h1>
          <p className="text-sm text-[#C7C7C7]">
            Sign in through the Admin Login Portal using an authorized, email-verified Administrator
            account.
          </p>
          <button
            type="button"
            onClick={() => navigate('login', 'admin')}
            className="w-full py-3 bg-[#E50920] hover:bg-[#A80016] text-white text-xs font-semibold uppercase tracking-wider"
          >
            Go to Admin Login
          </button>
        </div>
      </div>
    );
  }

  const tabs: { id: AdminTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Dashboard', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'visual-editor', label: 'Visual Editor', icon: <Layout className="w-4 h-4" /> },
    { id: 'cms', label: 'Website CMS', icon: <Settings className="w-4 h-4" /> },
    { id: 'members', label: 'Members', icon: <Users className="w-4 h-4" /> },
    { id: 'plans', label: 'Plans', icon: <CreditCard className="w-4 h-4" /> },
    { id: 'attendance', label: 'Attendance', icon: <Calendar className="w-4 h-4" /> },
    { id: 'payments', label: 'Payments', icon: <FileText className="w-4 h-4" /> },
    { id: 'courses', label: 'Courses', icon: <Dumbbell className="w-4 h-4" /> },
    { id: 'trainers', label: 'Trainers & Roles', icon: <Users className="w-4 h-4" /> },
    { id: 'blog', label: 'Blog', icon: <BookOpen className="w-4 h-4" /> },
    { id: 'gallery', label: 'Gallery', icon: <ImageIcon className="w-4 h-4" /> },
    { id: 'downloads', label: 'Downloads', icon: <Download className="w-4 h-4" /> },
    { id: 'enquiries', label: 'Enquiries', icon: <Inbox className="w-4 h-4" /> },
    { id: 'security', label: 'Security & Backup', icon: <Shield className="w-4 h-4" /> },
  ];

  return (
    <div className="bg-[#080808] text-white min-h-screen">
      {/* Top Admin Header Strip */}
      <section className="border-b border-white/10 bg-[#111111]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.24em] text-[#E50920] uppercase mb-1">
              CMS &amp; Operations Control Center
            </p>
            <h1 className="font-display text-2xl sm:text-4xl uppercase text-white">
              DHANBAD GYM – Admin Panel
            </h1>
            <p className="text-xs text-[#C7C7C7] mt-1">
              Signed in as <span className="text-white font-semibold">{user.email}</span>
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => navigate('home')}
              className="min-h-[42px] px-4 py-2 border border-white/25 hover:border-white text-xs font-semibold uppercase tracking-wider text-white"
            >
              View Live Site
            </button>
            <button
              type="button"
              onClick={() => logout()}
              className="min-h-[42px] px-4 py-2 bg-[#E50920] hover:bg-[#A80016] text-xs font-semibold uppercase tracking-wider text-white inline-flex items-center gap-1.5"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Secure Logout</span>
            </button>
          </div>
        </div>

        {/* Navigation Strip */}
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 pb-4 flex flex-wrap gap-1.5">
          {tabs.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                setErrorMsg('');
                setNotice('');
              }}
              className={`min-h-[40px] px-3 py-2 text-xs font-semibold uppercase tracking-wider border inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 transition-colors ${
                tab === item.id
                  ? 'bg-[#E50920] border-[#E50920] text-white'
                  : 'bg-[#080808] border-white/15 text-[#C7C7C7] hover:text-white'
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </section>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {notice && (
          <div className="bg-[#111111] border border-white/25 p-4 flex items-center justify-between gap-3 text-sm text-white">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#E50920] shrink-0" />
              <span>{notice}</span>
            </div>
            <button
              type="button"
              onClick={() => setNotice('')}
              className="text-xs uppercase text-[#C7C7C7] hover:text-white"
            >
              Dismiss
            </button>
          </div>
        )}

        {errorMsg && (
          <div className="bg-[#E50920]/10 border border-[#E50920] p-4 flex items-center justify-between gap-3 text-sm text-white">
            <span>{errorMsg}</span>
            <button
              type="button"
              onClick={() => setErrorMsg('')}
              className="text-xs uppercase text-white underline"
            >
              Close
            </button>
          </div>
        )}

        {tab === 'overview' && (
          <AdminOverviewTab
            members={members}
            trainers={trainers}
            attendance={attendance}
            enquiries={enquiries}
            payments={payments}
            activityLogs={activityLogs}
            onQuickJump={(target) => setTab(target as AdminTab)}
          />
        )}

        {tab === 'visual-editor' && (
          <AdminVisualEditorTab
            draftSettings={draftSettings}
            setDraftSettings={setDraftSettings}
            revisions={revisions}
            onSaveDraft={handleSaveDraft}
            onPublishLive={handlePublishLive}
            onRestoreRevision={handleRestoreRevision}
            busy={busy}
            setNotice={setNotice}
            setErrorMsg={setErrorMsg}
          />
        )}

        {tab === 'cms' && (
          <AdminCmsSettingsTab
            draftSettings={draftSettings}
            setDraftSettings={setDraftSettings}
            onSaveDraft={handleSaveDraft}
            onPublishLive={handlePublishLive}
            onDiscardDraftToLive={() => {
              setDraftSettings(siteSettings);
              setNotice('Draft reset to match current live published site.');
            }}
            busy={busy}
            setNotice={setNotice}
            setErrorMsg={setErrorMsg}
          />
        )}

        {(tab === 'members' || tab === 'plans') && (
          <AdminMembersPlansTab
            mode={tab}
            members={members}
            plans={plans}
            trainers={trainers}
            attendance={attendance}
            payments={payments}
            onRefreshAll={handleRefreshAll}
            setNotice={setNotice}
            setErrorMsg={setErrorMsg}
          />
        )}

        {(tab === 'attendance' || tab === 'payments') && (
          <AdminAttendancePaymentsTab
            mode={tab}
            members={members}
            plans={plans}
            attendance={attendance}
            payments={payments}
            siteSettings={siteSettings}
            onRefreshAll={handleRefreshAll}
            setNotice={setNotice}
            setErrorMsg={setErrorMsg}
          />
        )}

        {(tab === 'courses' ||
          tab === 'trainers' ||
          tab === 'blog' ||
          tab === 'gallery' ||
          tab === 'downloads' ||
          tab === 'enquiries') && (
          <AdminMediaContentTab
            mode={tab}
            courses={courses}
            trainers={trainers}
            trainerContacts={trainerContacts}
            usersList={usersList}
            blogPosts={blogPosts}
            allBlogPostsAdmin={allBlogPostsAdmin}
            gallery={gallery}
            downloads={downloads}
            enquiries={enquiries}
            siteSettings={siteSettings}
            onRefreshAll={handleRefreshAll}
            setNotice={setNotice}
            setErrorMsg={setErrorMsg}
          />
        )}

        {tab === 'security' && (
          <AdminSecurityBackupTab
            activityLogs={activityLogs}
            adminsList={adminsList}
            onRefreshAll={handleRefreshAll}
            onSeedCatalog={seedInitialCatalog}
            setNotice={setNotice}
            setErrorMsg={setErrorMsg}
          />
        )}
      </div>
    </div>
  );
};
