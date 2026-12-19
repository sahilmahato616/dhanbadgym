import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  User,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import {
  auth,
  BOOTSTRAP_ADMIN_EMAIL,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from '../firebase';
import {
  DEFAULT_BLOG_POSTS,
  DEFAULT_COURSES,
  DEFAULT_DOWNLOADS,
  DEFAULT_GALLERY_ITEMS,
  DEFAULT_MEMBERSHIP_PLANS,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_TRAINERS,
} from '../data/defaultContent';
import {
  BlogPost,
  Course,
  DownloadDocument,
  GalleryItem,
  MembershipPlan,
  PageRoute,
  SiteSettings,
  TrainerRecord,
  UserProfile,
  UserRole,
} from '../types';

function formatAuthError(err: unknown): string {
  const code = (err as { code?: string })?.code || '';
  switch (code) {
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is not yet enabled in Firebase Console (Authentication > Sign-in method > Email/Password). You can sign in immediately with Google below or enable Email/Password in Firebase Console.';
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Invalid email or password. Please verify your credentials or reset your password.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Please sign in or reset your password.';
    case 'auth/weak-password':
      return 'Password must be at least 6 characters long.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/too-many-requests':
      return 'Too many attempts detected. Please wait a moment and try again.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in window was closed before completion.';
    default:
      return err instanceof Error ? err.message : 'Authentication request failed.';
  }
}

interface AppContextValue {
  route: PageRoute;
  subAnchor: string;
  navigate: (route: PageRoute, subAnchor?: string) => void;
  authReady: boolean;
  user: User | null;
  userProfile: UserProfile | null;
  role: UserRole | null;
  isAdmin: boolean;
  isTrainer: boolean;
  authError: string | null;
  clearAuthError: () => void;
  loginWithGoogle: () => Promise<void>;
  loginWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (email: string, password: string, displayName: string) => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  resendVerificationEmail: () => Promise<void>;
  reloadCurrentUser: () => Promise<void>;
  logout: () => Promise<void>;
  siteSettings: SiteSettings;
  courses: Course[];
  plans: MembershipPlan[];
  trainers: TrainerRecord[];
  blogPosts: BlogPost[];
  gallery: GalleryItem[];
  downloads: (DownloadDocument & { templateBody?: string })[];
  loadingPublic: boolean;
  refreshPublicData: () => Promise<void>;
  seedInitialCatalog: () => Promise<void>;
  enquiryContext: string;
  setEnquiryContext: (ctx: string) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [route, setRoute] = useState<PageRoute>('home');
  const [subAnchor, setSubAnchor] = useState<string>('');
  const [enquiryContext, setEnquiryContext] = useState<string>('');

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [courses, setCourses] = useState<Course[]>(DEFAULT_COURSES);
  const [plans, setPlans] = useState<MembershipPlan[]>(DEFAULT_MEMBERSHIP_PLANS);
  const [trainers, setTrainers] = useState<TrainerRecord[]>(DEFAULT_TRAINERS);
  const [blogPosts, setBlogPosts] = useState<BlogPost[]>(DEFAULT_BLOG_POSTS);
  const [gallery, setGallery] = useState<GalleryItem[]>(DEFAULT_GALLERY_ITEMS);
  const [downloads, setDownloads] = useState<(DownloadDocument & { templateBody?: string })[]>(
    DEFAULT_DOWNLOADS
  );
  const [loadingPublic, setLoadingPublic] = useState(true);

  const clearAuthError = useCallback(() => setAuthError(null), []);

  const navigate = useCallback((nextRoute: PageRoute, anchor = '') => {
    setRoute(nextRoute);
    setSubAnchor(anchor);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  // Synchronize published SEO title, description, OG tags & dynamic favicon
  useEffect(() => {
    const title = siteSettings.seoTitle?.trim() || siteSettings.siteName || 'DHANBAD GYM – WORLD CLASS';
    const desc =
      siteSettings.seoDescription?.trim() ||
      'Official website of DHANBAD GYM – WORLD CLASS. Train Hard, Live Strong.';
    document.title = title;

    const updateMeta = (selector: string, content: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute('content', content);
    };
    updateMeta('meta[name="description"]', desc);
    updateMeta('meta[property="og:title"]', title);
    updateMeta('meta[property="og:description"]', desc);

    if (siteSettings.faviconUrl && siteSettings.faviconUrl.trim()) {
      let iconEl = document.querySelector('link[rel="icon"]') as HTMLLinkElement | null;
      if (!iconEl) {
        iconEl = document.createElement('link');
        iconEl.rel = 'icon';
        document.head.appendChild(iconEl);
      }
      iconEl.href = siteSettings.faviconUrl.trim();
    }
  }, [siteSettings]);

  const refreshPublicData = useCallback(async () => {
    setLoadingPublic(true);
    try {
      const settingsSnap = await getDoc(doc(db, 'siteSettings', 'general'));
      if (settingsSnap.exists()) {
        setSiteSettings({ ...DEFAULT_SITE_SETTINGS, ...(settingsSnap.data() as SiteSettings) });
      }

      const verifiedUser = Boolean(auth.currentUser?.emailVerified);
      const downloadsQuery = verifiedUser
        ? query(collection(db, 'downloads'), limit(40))
        : query(collection(db, 'downloads'), where('membersOnly', '==', false), limit(40));

      const [
        coursesSnap,
        plansSnap,
        trainersSnap,
        blogSnap,
        gallerySnap,
        downloadsSnap,
      ] = await Promise.all([
        getDocs(query(collection(db, 'courses'), orderBy('order', 'asc'), limit(30))),
        getDocs(query(collection(db, 'membershipPlans'), orderBy('order', 'asc'), limit(20))),
        getDocs(query(collection(db, 'trainers'), limit(30))),
        getDocs(query(collection(db, 'blogPosts'), where('published', '==', true), limit(30))),
        getDocs(query(collection(db, 'gallery'), limit(60))),
        getDocs(downloadsQuery),
      ]);

      if (!coursesSnap.empty) {
        setCourses(coursesSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Course, 'id'>) })));
      }
      if (!plansSnap.empty) {
        setPlans(
          plansSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<MembershipPlan, 'id'>) }))
        );
      }
      if (!trainersSnap.empty) {
        setTrainers(
          trainersSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TrainerRecord, 'id'>) }))
        );
      }
      if (!blogSnap.empty) {
        setBlogPosts(
          blogSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BlogPost, 'id'>) }))
        );
      }
      if (!gallerySnap.empty) {
        setGallery(
          gallerySnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<GalleryItem, 'id'>) }))
        );
      }
      if (!downloadsSnap.empty) {
        setDownloads(
          downloadsSnap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<DownloadDocument, 'id'>),
          }))
        );
      }
    } catch (err) {
      console.warn('Public catalog load notice:', err);
    } finally {
      setLoadingPublic(false);
    }
  }, []);

  useEffect(() => {
    refreshPublicData();
  }, [refreshPublicData]);

  const syncUserAccount = useCallback(async (currentUser: User | null) => {
    setUser(currentUser);
    setAuthError(null);

    if (!currentUser) {
      setUserProfile(null);
      setIsAdmin(false);
      setAuthReady(true);
      return;
    }

    try {
      const isBootstrapAdmin =
        currentUser.emailVerified &&
        currentUser.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase();

      let adminConfirmed = isBootstrapAdmin;
      if (!adminConfirmed && currentUser.emailVerified) {
        const adminDoc = await getDoc(doc(db, 'admins', currentUser.uid));
        adminConfirmed = adminDoc.exists();
      }
      setIsAdmin(adminConfirmed);

      if (currentUser.emailVerified) {
        const userRef = doc(db, 'users', currentUser.uid);
        const userSnap = await getDoc(userRef);

        if (userSnap.exists()) {
          const existingProfile = userSnap.data() as UserProfile;
          if (adminConfirmed && existingProfile.role !== 'admin') {
            setUserProfile({ ...existingProfile, role: 'admin' });
          } else {
            setUserProfile(existingProfile);
          }
        } else if (currentUser.email) {
          const initialRole: UserRole = adminConfirmed ? 'admin' : 'member';
          const newProfile: UserProfile = {
            uid: currentUser.uid,
            email: currentUser.email,
            displayName: currentUser.displayName || currentUser.email.split('@')[0],
            role: initialRole,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          await setDoc(userRef, newProfile);
          setUserProfile(newProfile);
        }
      } else {
        setUserProfile(null);
      }
    } catch (err) {
      console.error('Auth profile sync failed:', err);
    } finally {
      setAuthReady(true);
    }
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      syncUserAccount(currentUser).then(() => {
        if (currentUser?.emailVerified) {
          refreshPublicData();
        }
      });
    });

    return () => unsubscribe();
  }, [syncUserAccount, refreshPublicData]);

  const loginWithGoogle = useCallback(async () => {
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(formatAuthError(err));
      throw err;
    }
  }, []);

  const loginWithEmail = useCallback(async (email: string, password: string) => {
    setAuthError(null);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
    } catch (err) {
      setAuthError(formatAuthError(err));
      throw err;
    }
  }, []);

  const registerWithEmail = useCallback(
    async (email: string, password: string, displayName: string) => {
      setAuthError(null);
      try {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        if (displayName.trim()) {
          await updateProfile(cred.user, { displayName: displayName.trim() });
        }
        await sendEmailVerification(cred.user);
      } catch (err) {
        setAuthError(formatAuthError(err));
        throw err;
      }
    },
    []
  );

  const sendPasswordReset = useCallback(async (email: string) => {
    setAuthError(null);
    try {
      await sendPasswordResetEmail(auth, email.trim());
    } catch (err) {
      setAuthError(formatAuthError(err));
      throw err;
    }
  }, []);

  const resendVerificationEmail = useCallback(async () => {
    setAuthError(null);
    if (!auth.currentUser) return;
    try {
      await sendEmailVerification(auth.currentUser);
    } catch (err) {
      setAuthError(formatAuthError(err));
      throw err;
    }
  }, []);

  const reloadCurrentUser = useCallback(async () => {
    if (!auth.currentUser) return;
    await auth.currentUser.reload();
    await syncUserAccount(auth.currentUser);
    if (auth.currentUser.emailVerified) {
      await refreshPublicData();
    }
  }, [syncUserAccount, refreshPublicData]);

  const logout = useCallback(async () => {
    await signOut(auth);
    setUserProfile(null);
    setIsAdmin(false);
    setRoute('home');
    await refreshPublicData();
  }, [refreshPublicData]);

  const seedInitialCatalog = useCallback(async () => {
    if (!isAdmin || !auth.currentUser) return;
    try {
      await setDoc(doc(db, 'siteSettings', 'general'), {
        ...DEFAULT_SITE_SETTINGS,
        updatedAt: serverTimestamp(),
      });
      for (const c of DEFAULT_COURSES) {
        const { id, ...rest } = c;
        await setDoc(doc(db, 'courses', id), {
          ...rest,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const p of DEFAULT_MEMBERSHIP_PLANS) {
        const { id, ...rest } = p;
        await setDoc(doc(db, 'membershipPlans', id), {
          ...rest,
          updatedAt: serverTimestamp(),
        });
      }
      for (const t of DEFAULT_TRAINERS) {
        const { id, ...rest } = t;
        await setDoc(doc(db, 'trainers', id), {
          ...rest,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const b of DEFAULT_BLOG_POSTS) {
        const { id, ...rest } = b;
        await setDoc(doc(db, 'blogPosts', id), {
          ...rest,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      for (const g of DEFAULT_GALLERY_ITEMS) {
        const { id, ...rest } = g;
        await setDoc(doc(db, 'gallery', id), {
          ...rest,
          createdAt: serverTimestamp(),
        });
      }
      await refreshPublicData();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'catalog-seed');
    }
  }, [isAdmin, refreshPublicData]);

  const role: UserRole | null = isAdmin ? 'admin' : userProfile?.role || null;
  const isTrainer = role === 'trainer' || isAdmin;

  return (
    <AppContext.Provider
      value={{
        route,
        subAnchor,
        navigate,
        authReady,
        user,
        userProfile,
        role,
        isAdmin,
        isTrainer,
        authError,
        clearAuthError,
        loginWithGoogle,
        loginWithEmail,
        registerWithEmail,
        sendPasswordReset,
        resendVerificationEmail,
        reloadCurrentUser,
        logout,
        siteSettings,
        courses,
        plans,
        trainers,
        blogPosts,
        gallery,
        downloads,
        loadingPublic,
        refreshPublicData,
        seedInitialCatalog,
        enquiryContext,
        setEnquiryContext,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
