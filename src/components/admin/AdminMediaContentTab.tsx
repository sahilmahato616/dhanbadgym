import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Edit3,
  Film,
  Inbox,
  Lock,
  Plus,
  Search,
  Shield,
  Trash2,
  Upload,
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
import { DEFAULT_GALLERY_CATEGORIES } from '../../data/defaultContent';
import {
  BlogPost,
  Course,
  DownloadDocument,
  EnquiryRecord,
  GalleryItem,
  SiteSettings,
  TrainerContact,
  TrainerRecord,
  UserProfile,
  UserRole,
} from '../../types';
import { logAdminActivity, uploadFileToServer } from '../../utils/uploadHelper';
import { AdminConfirmModal } from './AdminConfirmModal';
import { publishCmsSettingsToDb } from './cmsPublishHelper';

export type MediaContentMode =
  | 'courses'
  | 'trainers'
  | 'blog'
  | 'gallery'
  | 'downloads'
  | 'enquiries';

interface AdminMediaContentTabProps {
  mode: MediaContentMode;
  courses: Course[];
  trainers: TrainerRecord[];
  trainerContacts: Record<string, TrainerContact>;
  usersList: UserProfile[];
  blogPosts: BlogPost[];
  allBlogPostsAdmin: BlogPost[];
  gallery: GalleryItem[];
  downloads: (DownloadDocument & { templateBody?: string })[];
  enquiries: EnquiryRecord[];
  siteSettings: SiteSettings;
  onRefreshAll: () => Promise<void>;
  setNotice: (msg: string) => void;
  setErrorMsg: (msg: string) => void;
}

export const AdminMediaContentTab: React.FC<AdminMediaContentTabProps> = ({
  mode,
  courses,
  trainers,
  trainerContacts,
  usersList,
  allBlogPostsAdmin,
  gallery,
  downloads,
  enquiries,
  siteSettings,
  onRefreshAll,
  setNotice,
  setErrorMsg,
}) => {
  const [busy, setBusy] = useState(false);
  const [deleteConfirm, setDeleteConfirm] = useState<{
    collectionName: string;
    id: string;
    label: string;
  } | null>(null);

  // Courses state
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);
  const [cTitle, setCTitle] = useState('');
  const [cCategory, setCCategory] = useState<Course['category']>('Weight Training');
  const [cDesc, setCDesc] = useState('');
  const [cSchedule, setCSchedule] = useState('');
  const [cImage, setCImage] = useState('');
  const [cActive, setCActive] = useState(true);

  // Trainers state
  const [editingTrainer, setEditingTrainer] = useState<TrainerRecord | null>(null);
  const [trName, setTrName] = useState('');
  const [trSpec, setTrSpec] = useState('');
  const [trExp, setTrExp] = useState('');
  const [trCert, setTrCert] = useState('');
  const [trBio, setTrBio] = useState('');
  const [trPhoto, setTrPhoto] = useState('');
  const [trActive, setTrActive] = useState(true);
  const [trEmail, setTrEmail] = useState('');
  const [trPhone, setTrPhone] = useState('');
  const [trNotes, setTrNotes] = useState('');

  // Blog state
  const [editingPost, setEditingPost] = useState<BlogPost | null>(null);
  const [bTitle, setBTitle] = useState('');
  const [bCategory, setBCategory] = useState<BlogPost['category']>('Fitness Tips');
  const [bExcerpt, setBExcerpt] = useState('');
  const [bContent, setBContent] = useState('');
  const [bCover, setBCover] = useState('');
  const [bAuthor, setBAuthor] = useState('DHANBAD GYM Coaching Desk');
  const [bReadTime, setBReadTime] = useState('4 min read');
  const [bPublished, setBPublished] = useState(true);

  // Gallery state
  const [galTitle, setGalTitle] = useState('');
  const [galType, setGalType] = useState<'image' | 'video'>('image');
  const [galCat, setGalCat] = useState('Gym Interior');
  const [galUrl, setGalUrl] = useState('');
  const [galCaption, setGalCaption] = useState('');
  const [newCategoryInput, setNewCategoryInput] = useState('');
  const [batchProgress, setBatchProgress] = useState('');

  // Downloads state
  const [dlTitle, setDlTitle] = useState('');
  const [dlCategory, setDlCategory] = useState<DownloadDocument['category']>('Workout Plan');
  const [dlDesc, setDlDesc] = useState('');
  const [dlUrl, setDlUrl] = useState('');
  const [dlFileName, setDlFileName] = useState('');
  const [dlSize, setDlSize] = useState('');
  const [dlMembersOnly, setDlMembersOnly] = useState(false);

  // Enquiries state
  const [enqTypeFilter, setEnqTypeFilter] = useState('all');
  const [enqSearch, setEnqSearch] = useState('');
  const [editingNotesId, setEditingNotesId] = useState<string | null>(null);
  const [notesDraft, setNotesDraft] = useState('');

  const galleryCategories = useMemo(() => {
    const base =
      siteSettings.galleryCategories && siteSettings.galleryCategories.length > 0
        ? siteSettings.galleryCategories
        : DEFAULT_GALLERY_CATEGORIES;
    return Array.from(new Set([...base, ...gallery.map((g) => g.category).filter(Boolean)]));
  }, [siteSettings.galleryCategories, gallery]);

  const executeConfirmedDelete = async () => {
    if (!deleteConfirm) return;
    setBusy(true);
    try {
      await deleteDoc(doc(db, deleteConfirm.collectionName, deleteConfirm.id));
      await logAdminActivity(
        'Deleted Item',
        deleteConfirm.collectionName,
        `Deleted "${deleteConfirm.label}"`
      );
      setNotice(`Deleted "${deleteConfirm.label}".`);
      setDeleteConfirm(null);
      await onRefreshAll();
    } catch (err) {
      handleFirestoreError(
        err,
        OperationType.DELETE,
        `${deleteConfirm.collectionName}/${deleteConfirm.id}`
      );
    } finally {
      setBusy(false);
    }
  };

  // --- COURSES HANDLERS ---
  const resetCourseForm = () => {
    setEditingCourse(null);
    setCTitle('');
    setCCategory('Weight Training');
    setCDesc('');
    setCSchedule('');
    setCImage('');
    setCActive(true);
  };

  const handleSaveCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (cTitle.trim().length < 2 || cDesc.trim().length < 5) {
      setErrorMsg('Course title (min 2 chars) and description (min 5 chars) are required.');
      return;
    }
    setBusy(true);
    try {
      if (editingCourse && editingCourse.createdAt) {
        await updateDoc(doc(db, 'courses', editingCourse.id), {
          title: cTitle.trim(),
          category: cCategory,
          description: cDesc.trim(),
          schedule: cSchedule.trim(),
          imageUrl: cImage.trim(),
          order: editingCourse.order || 1,
          active: cActive,
          updatedAt: serverTimestamp(),
        });
        await logAdminActivity('Updated Course', 'Courses', `Updated ${cTitle}`);
        setNotice(`Updated course "${cTitle}".`);
      } else {
        const targetId = editingCourse?.id || `course-${Date.now()}`;
        await setDoc(doc(db, 'courses', targetId), {
          title: cTitle.trim(),
          category: cCategory,
          description: cDesc.trim(),
          schedule: cSchedule.trim(),
          imageUrl: cImage.trim(),
          order: editingCourse?.order || courses.length + 1,
          active: cActive,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await logAdminActivity('Saved Course', 'Courses', `Saved ${cTitle}`);
        setNotice(`Saved course "${cTitle}".`);
      }
      resetCourseForm();
      await onRefreshAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save course.');
    } finally {
      setBusy(false);
    }
  };

  // --- TRAINERS & ROLES HANDLERS ---
  const resetTrainerForm = () => {
    setEditingTrainer(null);
    setTrName('');
    setTrSpec('');
    setTrExp('');
    setTrCert('');
    setTrBio('');
    setTrPhoto('');
    setTrActive(true);
    setTrEmail('');
    setTrPhone('');
    setTrNotes('');
  };

  const handleSaveTrainer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (trName.trim().length < 2 || trSpec.trim().length < 2 || trBio.trim().length < 5) {
      setErrorMsg('Trainer name, specialty, and bio (min 5 chars) are required.');
      return;
    }
    setBusy(true);
    try {
      let targetTrainerId = editingTrainer?.id || '';
      if (editingTrainer && editingTrainer.createdAt) {
        await updateDoc(doc(db, 'trainers', editingTrainer.id), {
          name: trName.trim(),
          specialty: trSpec.trim(),
          experience: trExp.trim() || 'Certified Coach',
          certifications: trCert.trim(),
          bio: trBio.trim(),
          photoUrl: trPhoto.trim(),
          uid: editingTrainer.uid || '',
          active: trActive,
          updatedAt: serverTimestamp(),
        });
        targetTrainerId = editingTrainer.id;
      } else if (editingTrainer) {
        await setDoc(doc(db, 'trainers', editingTrainer.id), {
          name: trName.trim(),
          specialty: trSpec.trim(),
          experience: trExp.trim() || 'Certified Coach',
          certifications: trCert.trim(),
          bio: trBio.trim(),
          photoUrl: trPhoto.trim(),
          uid: editingTrainer.uid || '',
          active: trActive,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        targetTrainerId = editingTrainer.id;
      } else {
        const ref = await addDoc(collection(db, 'trainers'), {
          name: trName.trim(),
          specialty: trSpec.trim(),
          experience: trExp.trim() || 'Certified Coach',
          certifications: trCert.trim(),
          bio: trBio.trim(),
          photoUrl: trPhoto.trim(),
          uid: '',
          active: trActive,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        targetTrainerId = ref.id;
      }

      // Save private trainer contact details separately from public /trainers
      await setDoc(doc(db, 'trainerContacts', targetTrainerId), {
        trainerId: targetTrainerId,
        email: trEmail.trim(),
        phone: trPhone.trim(),
        emergencyNotes: trNotes.trim(),
        updatedAt: serverTimestamp(),
      });

      await logAdminActivity(
        editingTrainer ? 'Updated Trainer' : 'Added Trainer',
        'Trainers',
        `${trName} (${trSpec})`
      );
      setNotice(`Saved trainer profile & private contact info for ${trName}.`);
      resetTrainerForm();
      await onRefreshAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save trainer.');
    } finally {
      setBusy(false);
    }
  };

  const handleAssignUserRole = async (u: UserProfile, nextRole: UserRole) => {
    setBusy(true);
    try {
      await updateDoc(doc(db, 'users', u.uid), {
        role: nextRole,
        updatedAt: serverTimestamp(),
      });
      if (nextRole === 'admin') {
        await setDoc(doc(db, 'admins', u.uid), {
          uid: u.uid,
          email: u.email,
          name: u.displayName || u.email,
          createdAt: serverTimestamp(),
        });
      }
      await logAdminActivity(
        'Updated User Role',
        'Access Control',
        `Set ${u.email} to role ${nextRole}`
      );
      setNotice(`Updated ${u.email} to ${nextRole.toUpperCase()}.`);
      await onRefreshAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to update user role.');
    } finally {
      setBusy(false);
    }
  };

  // --- BLOG HANDLERS ---
  const resetBlogForm = () => {
    setEditingPost(null);
    setBTitle('');
    setBCategory('Fitness Tips');
    setBExcerpt('');
    setBContent('');
    setBCover('');
    setBAuthor('DHANBAD GYM Coaching Desk');
    setBReadTime('4 min read');
    setBPublished(true);
  };

  const handleSaveBlog = async (e: React.FormEvent) => {
    e.preventDefault();
    if (bTitle.trim().length < 2 || bExcerpt.trim().length < 5 || bContent.trim().length < 10) {
      setErrorMsg('Blog title, excerpt (min 5 chars), and content (min 10 chars) are required.');
      return;
    }
    setBusy(true);
    try {
      if (editingPost && editingPost.createdAt) {
        await updateDoc(doc(db, 'blogPosts', editingPost.id), {
          title: bTitle.trim(),
          category: bCategory,
          excerpt: bExcerpt.trim(),
          content: bContent.trim(),
          coverImage: bCover.trim(),
          authorName: bAuthor.trim() || 'DHANBAD GYM Coaching Desk',
          readTime: bReadTime.trim(),
          published: bPublished,
          updatedAt: serverTimestamp(),
        });
      } else {
        const docId = editingPost?.id || `blog-${Date.now()}`;
        await setDoc(doc(db, 'blogPosts', docId), {
          title: bTitle.trim(),
          category: bCategory,
          excerpt: bExcerpt.trim(),
          content: bContent.trim(),
          coverImage: bCover.trim(),
          authorName: bAuthor.trim() || 'DHANBAD GYM Coaching Desk',
          readTime: bReadTime.trim(),
          published: bPublished,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await logAdminActivity(
        editingPost ? 'Updated Blog Post' : 'Published Blog Post',
        'Blog',
        `${bTitle} (${bPublished ? 'Published' : 'Draft'})`
      );
      setNotice(`Saved blog article "${bTitle}" (${bPublished ? 'Published' : 'Draft'}).`);
      resetBlogForm();
      await onRefreshAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save blog article.');
    } finally {
      setBusy(false);
    }
  };

  const handleToggleBlogPublish = async (post: BlogPost) => {
    setBusy(true);
    try {
      if (post.createdAt) {
        await updateDoc(doc(db, 'blogPosts', post.id), {
          published: !post.published,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(doc(db, 'blogPosts', post.id), {
          title: post.title,
          category: post.category,
          excerpt: post.excerpt,
          content: post.content,
          coverImage: post.coverImage || '',
          authorName: post.authorName,
          readTime: post.readTime || '4 min read',
          published: !post.published,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
      await logAdminActivity(
        !post.published ? 'Published Blog Article' : 'Moved Blog to Draft',
        'Blog',
        post.title
      );
      setNotice(`"${post.title}" is now ${!post.published ? 'Published' : 'Draft'}.`);
      await onRefreshAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to toggle blog publish status.');
    } finally {
      setBusy(false);
    }
  };

  // --- GALLERY HANDLERS ---
  const handleAddGalleryCategory = async () => {
    const clean = newCategoryInput.trim();
    if (clean.length < 2) return;
    if (galleryCategories.includes(clean)) {
      setGalCat(clean);
      setNewCategoryInput('');
      return;
    }
    setBusy(true);
    try {
      const nextCats = [...galleryCategories, clean].slice(0, 20);
      await publishCmsSettingsToDb(
        { ...siteSettings, galleryCategories: nextCats },
        `Added gallery category "${clean}"`
      );
      setGalCat(clean);
      setNewCategoryInput('');
      setNotice(`Added gallery category "${clean}".`);
      await onRefreshAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to add gallery category.');
    } finally {
      setBusy(false);
    }
  };

  const handleBatchImageUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setBusy(true);
    setErrorMsg('');
    try {
      let uploadedCount = 0;
      for (let i = 0; i < files.length; i++) {
        const f = files[i];
        setBatchProgress(`Uploading ${i + 1} of ${files.length}: ${f.name}`);
        const res = await uploadFileToServer(f);
        const cleanTitle = res.originalName.replace(/\.[^/.]+$/, '') || `Gym Photo ${i + 1}`;
        await addDoc(collection(db, 'gallery'), {
          title: cleanTitle.slice(0, 160),
          mediaType: 'image',
          category: galCat,
          mediaUrl: res.url,
          caption: `${galCat} showcase`,
          createdAt: serverTimestamp(),
        });
        uploadedCount++;
      }
      await logAdminActivity(
        'Batch Uploaded Gallery Photos',
        'Gallery',
        `Uploaded ${uploadedCount} images into "${galCat}"`
      );
      setBatchProgress('');
      setNotice(`Uploaded ${uploadedCount} photos into "${galCat}".`);
      await onRefreshAll();
    } catch (err) {
      setBatchProgress('');
      setErrorMsg(err instanceof Error ? err.message : 'Batch upload interrupted.');
    } finally {
      setBusy(false);
    }
  };

  const handleAddGalleryItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!galTitle.trim() || !galUrl.trim()) {
      setErrorMsg('Title and uploaded media URL are required.');
      return;
    }
    setBusy(true);
    try {
      await addDoc(collection(db, 'gallery'), {
        title: galTitle.trim(),
        mediaType: galType,
        category: galCat,
        mediaUrl: galUrl.trim(),
        caption: galCaption.trim(),
        createdAt: serverTimestamp(),
      });
      await logAdminActivity(
        'Added Gallery Item',
        'Gallery',
        `Added ${galType}: ${galTitle} (${galCat})`
      );
      setNotice(`Added "${galTitle}" to Gallery.`);
      setGalTitle('');
      setGalUrl('');
      setGalCaption('');
      await onRefreshAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save gallery item.');
    } finally {
      setBusy(false);
    }
  };

  // --- DOWNLOADS HANDLERS ---
  const handleAddDownload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;
    if (!dlTitle.trim() || !dlUrl.trim()) {
      setErrorMsg('Document title and uploaded file are required.');
      return;
    }
    setBusy(true);
    try {
      await addDoc(collection(db, 'downloads'), {
        title: dlTitle.trim(),
        category: dlCategory,
        description: dlDesc.trim(),
        fileUrl: dlUrl.trim(),
        fileName: dlFileName.trim() || 'DHANBAD_GYM_Document.pdf',
        fileSizeLabel: dlSize || 'Document',
        membersOnly: dlMembersOnly,
        uploadedBy: auth.currentUser.uid,
        createdAt: serverTimestamp(),
      });
      await logAdminActivity('Uploaded Download', 'Downloads', `Added ${dlTitle}`);
      setNotice(`Published download "${dlTitle}".`);
      setDlTitle('');
      setDlDesc('');
      setDlUrl('');
      setDlFileName('');
      setDlSize('');
      await onRefreshAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to add download.');
    } finally {
      setBusy(false);
    }
  };

  // --- ENQUIRIES HANDLERS ---
  const filteredEnquiries = useMemo(() => {
    const q = enqSearch.trim().toLowerCase();
    return enquiries.filter((item) => {
      const matchType = enqTypeFilter === 'all' || item.type === enqTypeFilter;
      const matchQ =
        !q ||
        item.fullName.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        (item.subject || '').toLowerCase().includes(q);
      return matchType && matchQ;
    });
  }, [enquiries, enqTypeFilter, enqSearch]);

  const handleUpdateEnquiryStatus = async (
    enq: EnquiryRecord,
    nextStatus: EnquiryRecord['status']
  ) => {
    setBusy(true);
    try {
      await updateDoc(doc(db, 'enquiries', enq.id), {
        status: nextStatus,
      });
      await logAdminActivity(
        'Updated Enquiry Status',
        'Enquiries',
        `${enq.fullName} marked ${nextStatus}`
      );
      setNotice(`Enquiry from ${enq.fullName} updated to ${nextStatus}.`);
      await onRefreshAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to update enquiry.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveEnquiryNotes = async (enq: EnquiryRecord) => {
    setBusy(true);
    try {
      await updateDoc(doc(db, 'enquiries', enq.id), {
        adminNotes: notesDraft.trim().slice(0, 2000),
      });
      await logAdminActivity(
        'Updated Enquiry Notes',
        'Enquiries',
        `Saved follow-up note for ${enq.fullName}`
      );
      setNotice(`Follow-up notes saved for ${enq.fullName}.`);
      setEditingNotesId(null);
      await onRefreshAll();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save notes.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* COURSES MANAGEMENT */}
      {mode === 'courses' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSaveCourse}
            className="lg:col-span-5 bg-[#111111] border border-white/15 p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="font-display text-xl uppercase text-white">
                {editingCourse ? 'Edit Course' : 'Add Fitness Course'}
              </h2>
              {editingCourse && (
                <button
                  type="button"
                  onClick={resetCourseForm}
                  className="text-xs text-[#C7C7C7] hover:text-white uppercase"
                >
                  Cancel
                </button>
              )}
            </div>
            <input
              type="text"
              required
              placeholder="Course Title"
              value={cTitle}
              onChange={(e) => setCTitle(e.target.value)}
              className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-sm text-white"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={cCategory}
                onChange={(e) => setCCategory(e.target.value as Course['category'])}
                className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-xs text-white"
              >
                <option value="Weight Training">Weight Training</option>
                <option value="Strength Training">Strength Training</option>
                <option value="Cardio">Cardio</option>
                <option value="Personal Training">Personal Training</option>
                <option value="Bodybuilding">Bodybuilding</option>
                <option value="Weight Management">Weight Management</option>
                <option value="General Fitness">General Fitness</option>
              </select>
              <input
                type="text"
                placeholder="Schedule (e.g. Daily 6 AM - 9 PM)"
                value={cSchedule}
                onChange={(e) => setCSchedule(e.target.value)}
                className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-xs text-white"
              />
            </div>
            <textarea
              rows={3}
              required
              placeholder="Course description..."
              value={cDesc}
              onChange={(e) => setCDesc(e.target.value)}
              className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-sm text-white"
            />
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Course Image URL"
                value={cImage}
                onChange={(e) => setCImage(e.target.value)}
                className="flex-1 bg-[#080808] border border-white/15 px-3 py-2 text-xs text-white"
              />
              <label className="px-3 py-2 bg-[#181818] border border-white/25 text-xs text-white uppercase font-semibold inline-flex items-center gap-1 cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-[#E50920]" />
                <span>Upload</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    try {
                      const res = await uploadFileToServer(f);
                      setCImage(res.url);
                      setNotice(`Uploaded ${res.originalName}`);
                    } catch (err) {
                      setErrorMsg(err instanceof Error ? err.message : 'Upload error');
                    }
                  }}
                />
              </label>
            </div>
            <label className="flex items-center gap-2 text-xs text-white">
              <input
                type="checkbox"
                checked={cActive}
                onChange={(e) => setCActive(e.target.checked)}
              />
              <span>Active &amp; Visible on Courses Page</span>
            </label>
            <button
              type="submit"
              disabled={busy}
              className="w-full min-h-[44px] py-2.5 bg-[#E50920] hover:bg-[#A80016] text-white text-xs font-semibold uppercase tracking-wider"
            >
              {busy ? 'Saving...' : editingCourse ? 'Update Course' : 'Add Course'}
            </button>
          </form>

          <div className="lg:col-span-7 bg-[#111111] border border-white/15 p-6 space-y-3">
            <h2 className="font-display text-xl uppercase text-white border-b border-white/10 pb-3">
              Fitness Courses ({courses.length})
            </h2>
            {courses.map((c) => (
              <div
                key={c.id}
                className="bg-[#080808] border border-white/10 p-4 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="text-xs text-[#E50920] uppercase font-semibold">
                    {c.category} {!c.active ? '(Hidden)' : ''}
                  </p>
                  <p className="font-display text-lg uppercase text-white">{c.title}</p>
                  <p className="text-xs text-[#C7C7C7] line-clamp-2">{c.description}</p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingCourse(c);
                      setCTitle(c.title);
                      setCCategory(c.category);
                      setCDesc(c.description);
                      setCSchedule(c.schedule || '');
                      setCImage(c.imageUrl || '');
                      setCActive(c.active);
                    }}
                    className="p-2 text-[#C7C7C7] hover:text-white"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteConfirm({ collectionName: 'courses', id: c.id, label: c.title })
                    }
                    className="p-2 text-[#C7C7C7] hover:text-[#E50920]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TRAINERS & ROLES MANAGEMENT */}
      {mode === 'trainers' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <form
              onSubmit={handleSaveTrainer}
              className="lg:col-span-5 bg-[#111111] border border-white/15 p-6 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h2 className="font-display text-xl uppercase text-white">
                  {editingTrainer ? 'Edit Trainer Profile' : 'Add Gym Trainer'}
                </h2>
                {editingTrainer && (
                  <button
                    type="button"
                    onClick={resetTrainerForm}
                    className="text-xs text-[#C7C7C7] hover:text-white uppercase"
                  >
                    Cancel
                  </button>
                )}
              </div>

              <input
                type="text"
                required
                placeholder="Trainer Full Name"
                value={trName}
                onChange={(e) => setTrName(e.target.value)}
                className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-sm text-white"
              />
              <input
                type="text"
                required
                placeholder="Specialty (e.g., Powerlifting & Hypertrophy)"
                value={trSpec}
                onChange={(e) => setTrSpec(e.target.value)}
                className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-sm text-white"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  placeholder="Experience (e.g., 7 Years)"
                  value={trExp}
                  onChange={(e) => setTrExp(e.target.value)}
                  className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-xs text-white"
                />
                <input
                  type="text"
                  placeholder="Certifications"
                  value={trCert}
                  onChange={(e) => setTrCert(e.target.value)}
                  className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-xs text-white"
                />
              </div>
              <textarea
                rows={3}
                required
                placeholder="Trainer public bio..."
                value={trBio}
                onChange={(e) => setTrBio(e.target.value)}
                className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-sm text-white"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Trainer Photo URL"
                  value={trPhoto}
                  onChange={(e) => setTrPhoto(e.target.value)}
                  className="flex-1 bg-[#080808] border border-white/15 px-3 py-2 text-xs text-white"
                />
                <label className="px-3 py-2 bg-[#181818] border border-white/25 text-xs text-white uppercase font-semibold inline-flex items-center gap-1 cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-[#E50920]" />
                  <span>Upload</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      try {
                        const res = await uploadFileToServer(f);
                        setTrPhoto(res.url);
                        setNotice(`Uploaded ${res.originalName}`);
                      } catch (err) {
                        setErrorMsg(err instanceof Error ? err.message : 'Upload error');
                      }
                    }}
                  />
                </label>
              </div>

              {/* Private Admin-only Trainer Contacts */}
              <div className="border border-white/15 bg-[#080808] p-3.5 space-y-2.5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#E50920] inline-flex items-center gap-1.5">
                  <Lock className="w-3 h-3" /> Private Admin-Only Contact Info
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="email"
                    placeholder="Private Email"
                    value={trEmail}
                    onChange={(e) => setTrEmail(e.target.value)}
                    className="w-full bg-[#111111] border border-white/15 px-2.5 py-1.5 text-xs text-white"
                  />
                  <input
                    type="tel"
                    placeholder="Private Phone"
                    value={trPhone}
                    onChange={(e) => setTrPhone(e.target.value)}
                    className="w-full bg-[#111111] border border-white/15 px-2.5 py-1.5 text-xs text-white"
                  />
                </div>
                <input
                  type="text"
                  placeholder="Shift / Emergency Notes (Admin-Only)"
                  value={trNotes}
                  onChange={(e) => setTrNotes(e.target.value)}
                  className="w-full bg-[#111111] border border-white/15 px-2.5 py-1.5 text-xs text-white"
                />
              </div>

              <label className="flex items-center gap-2 text-xs text-white">
                <input
                  type="checkbox"
                  checked={trActive}
                  onChange={(e) => setTrActive(e.target.checked)}
                />
                <span>Active Trainer (Visible Publicly)</span>
              </label>

              <button
                type="submit"
                disabled={busy}
                className="w-full min-h-[44px] py-2.5 bg-[#E50920] hover:bg-[#A80016] text-white text-xs font-semibold uppercase tracking-wider"
              >
                {busy ? 'Saving...' : editingTrainer ? 'Save Trainer Changes' : 'Add Trainer'}
              </button>
            </form>

            <div className="lg:col-span-7 space-y-6">
              <div className="bg-[#111111] border border-white/15 p-6 space-y-3">
                <h2 className="font-display text-xl uppercase text-white border-b border-white/10 pb-3">
                  Coaching Staff Directory ({trainers.length})
                </h2>
                {trainers.map((t) => {
                  const priv = trainerContacts[t.id];
                  return (
                    <div
                      key={t.id}
                      className="bg-[#080808] border border-white/10 p-4 flex items-center justify-between gap-4"
                    >
                      <div>
                        <p className="font-display text-lg uppercase text-white">
                          {t.name}{' '}
                          {!t.active && (
                            <span className="text-xs text-[#E50920]">(Inactive)</span>
                          )}
                        </p>
                        <p className="text-xs text-[#E50920] font-semibold uppercase">
                          {t.specialty} · {t.experience}
                        </p>
                        {priv && (priv.email || priv.phone) && (
                          <p className="text-xs text-[#C7C7C7] mt-1">
                            Private Contact: {priv.phone || '—'} · {priv.email || '—'}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setEditingTrainer(t);
                            setTrName(t.name);
                            setTrSpec(t.specialty);
                            setTrExp(t.experience);
                            setTrCert(t.certifications || '');
                            setTrBio(t.bio);
                            setTrPhoto(t.photoUrl || '');
                            setTrActive(t.active);
                            setTrEmail(priv?.email || '');
                            setTrPhone(priv?.phone || '');
                            setTrNotes(priv?.emergencyNotes || '');
                          }}
                          className="p-2 text-[#C7C7C7] hover:text-white"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setDeleteConfirm({
                              collectionName: 'trainers',
                              id: t.id,
                              label: t.name,
                            })
                          }
                          className="p-2 text-[#C7C7C7] hover:text-[#E50920]"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Role Assignment */}
              <div className="bg-[#111111] border border-white/15 p-6 space-y-3">
                <div className="flex items-center gap-2 border-b border-white/10 pb-3">
                  <Shield className="w-4 h-4 text-[#E50920]" />
                  <h3 className="font-display text-lg uppercase text-white">
                    Portal Account Role Assignment ({usersList.length})
                  </h3>
                </div>
                {usersList.length === 0 ? (
                  <p className="text-xs text-[#C7C7C7]">No portal users registered yet.</p>
                ) : (
                  <div className="divide-y divide-white/10 max-h-64 overflow-y-auto">
                    {usersList.map((u) => (
                      <div key={u.uid} className="py-2.5 flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm text-white font-semibold truncate">
                            {u.displayName}
                          </p>
                          <p className="text-xs text-[#C7C7C7] truncate">{u.email}</p>
                        </div>
                        <select
                          value={u.role}
                          onChange={(e) => handleAssignUserRole(u, e.target.value as UserRole)}
                          className="bg-[#080808] border border-white/20 px-2.5 py-1.5 text-xs uppercase text-white shrink-0"
                        >
                          <option value="member">Member</option>
                          <option value="trainer">Trainer</option>
                          <option value="admin">Admin</option>
                        </select>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* BLOG MANAGEMENT */}
      {mode === 'blog' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleSaveBlog}
            className="lg:col-span-5 bg-[#111111] border border-white/15 p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-3">
              <h2 className="font-display text-xl uppercase text-white">
                {editingPost ? 'Edit Blog Article' : 'Publish New Article'}
              </h2>
              {editingPost && (
                <button
                  type="button"
                  onClick={resetBlogForm}
                  className="text-xs text-[#C7C7C7] hover:text-white uppercase"
                >
                  Cancel
                </button>
              )}
            </div>

            <input
              type="text"
              required
              placeholder="Article Title"
              value={bTitle}
              onChange={(e) => setBTitle(e.target.value)}
              className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-sm text-white"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={bCategory}
                onChange={(e) => setBCategory(e.target.value as BlogPost['category'])}
                className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-xs text-white"
              >
                <option value="Fitness Tips">Fitness Tips</option>
                <option value="Workout Techniques">Workout Techniques</option>
                <option value="Nutrition">Nutrition</option>
                <option value="Healthy Lifestyle">Healthy Lifestyle</option>
                <option value="Bodybuilding">Bodybuilding</option>
              </select>
              <input
                type="text"
                placeholder="Read time (e.g. 5 min read)"
                value={bReadTime}
                onChange={(e) => setBReadTime(e.target.value)}
                className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-xs text-white"
              />
            </div>
            <input
              type="text"
              placeholder="Author Name"
              value={bAuthor}
              onChange={(e) => setBAuthor(e.target.value)}
              className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-sm text-white"
            />
            <textarea
              rows={2}
              required
              placeholder="Short Excerpt (min 5 chars)..."
              value={bExcerpt}
              onChange={(e) => setBExcerpt(e.target.value)}
              className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-sm text-white"
            />
            <textarea
              rows={5}
              required
              placeholder="Full Article Content (min 10 chars)..."
              value={bContent}
              onChange={(e) => setBContent(e.target.value)}
              className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-sm text-white"
            />
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="Cover Image URL"
                value={bCover}
                onChange={(e) => setBCover(e.target.value)}
                className="flex-1 bg-[#080808] border border-white/15 px-3 py-2 text-xs text-white"
              />
              <label className="px-3 py-2 bg-[#181818] border border-white/25 text-xs text-white uppercase font-semibold inline-flex items-center gap-1 cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-[#E50920]" />
                <span>Upload</span>
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    try {
                      const res = await uploadFileToServer(f);
                      setBCover(res.url);
                      setNotice(`Uploaded ${res.originalName}`);
                    } catch (err) {
                      setErrorMsg(err instanceof Error ? err.message : 'Upload error');
                    }
                  }}
                />
              </label>
            </div>
            <label className="flex items-center gap-2 text-xs text-white">
              <input
                type="checkbox"
                checked={bPublished}
                onChange={(e) => setBPublished(e.target.checked)}
              />
              <span>Publish Immediately (Uncheck to save privately as Draft)</span>
            </label>
            <button
              type="submit"
              disabled={busy}
              className="w-full min-h-[44px] py-2.5 bg-[#E50920] hover:bg-[#A80016] text-white text-xs font-semibold uppercase tracking-wider"
            >
              {busy ? 'Saving...' : editingPost ? 'Update Blog Article' : 'Save Blog Article'}
            </button>
          </form>

          <div className="lg:col-span-7 bg-[#111111] border border-white/15 p-6 space-y-3">
            <h2 className="font-display text-xl uppercase text-white border-b border-white/10 pb-3">
              All Blog Articles ({allBlogPostsAdmin.length})
            </h2>
            {allBlogPostsAdmin.map((post) => (
              <div
                key={post.id}
                className="bg-[#080808] border border-white/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#E50920] uppercase font-semibold">
                      {post.category}
                    </span>
                    <span
                      className={`text-[10px] uppercase font-semibold px-2 py-0.5 border ${
                        post.published
                          ? 'border-white/30 text-white'
                          : 'border-[#E50920]/60 text-[#E50920]'
                      }`}
                    >
                      {post.published ? 'Published' : 'Draft'}
                    </span>
                  </div>
                  <p className="font-display text-lg uppercase text-white">{post.title}</p>
                  <p className="text-xs text-[#C7C7C7] line-clamp-1">{post.excerpt}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleToggleBlogPublish(post)}
                    className="px-3 py-1.5 border border-white/25 hover:border-white text-xs uppercase text-white"
                  >
                    {post.published ? 'Set Draft' : 'Publish'}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingPost(post);
                      setBTitle(post.title);
                      setBCategory(post.category);
                      setBExcerpt(post.excerpt);
                      setBContent(post.content);
                      setBCover(post.coverImage || '');
                      setBAuthor(post.authorName);
                      setBReadTime(post.readTime || '4 min read');
                      setBPublished(post.published);
                    }}
                    className="p-2 text-[#C7C7C7] hover:text-white"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteConfirm({
                        collectionName: 'blogPosts',
                        id: post.id,
                        label: post.title,
                      })
                    }
                    className="p-2 text-[#C7C7C7] hover:text-[#E50920]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* GALLERY MANAGEMENT (MULTI-UPLOAD + VIDEOS + CUSTOM CATEGORIES) */}
      {mode === 'gallery' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-5 space-y-6">
            {/* Multi-Image Batch Upload + Custom Categories */}
            <div className="bg-[#111111] border border-white/15 p-6 space-y-4">
              <h2 className="font-display text-xl uppercase text-white border-b border-white/10 pb-3">
                Gallery Categories &amp; Batch Upload
              </h2>
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="New Custom Category (e.g. Deadlift Meet)"
                  value={newCategoryInput}
                  onChange={(e) => setNewCategoryInput(e.target.value)}
                  className="flex-1 bg-[#080808] border border-white/15 px-3 py-2 text-xs text-white"
                />
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleAddGalleryCategory}
                  className="px-4 py-2 bg-[#E50920] hover:bg-[#A80016] text-white text-xs font-semibold uppercase"
                >
                  Add Category
                </button>
              </div>

              <div>
                <label className="block text-xs uppercase text-[#C7C7C7] mb-1">
                  Target Category
                </label>
                <select
                  value={galCat}
                  onChange={(e) => setGalCat(e.target.value)}
                  className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-xs text-white"
                >
                  {galleryCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <label className="w-full min-h-[48px] bg-[#080808] border border-dashed border-[#E50920]/70 hover:border-[#E50920] p-4 flex flex-col items-center justify-center gap-1 cursor-pointer text-center">
                <Upload className="w-5 h-5 text-[#E50920]" />
                <span className="text-xs font-semibold uppercase text-white">
                  Upload Multiple Photos at Once
                </span>
                <span className="text-[11px] text-[#C7C7C7]">
                  {batchProgress || `JPG, PNG, WEBP -> adds directly to "${galCat}"`}
                </span>
                <input
                  type="file"
                  multiple
                  accept="image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={(e) => handleBatchImageUpload(e.target.files)}
                />
              </label>
            </div>

            {/* Single Photo or Workout Video Form */}
            <form
              onSubmit={handleAddGalleryItem}
              className="bg-[#111111] border border-white/15 p-6 space-y-4"
            >
              <h3 className="font-display text-lg uppercase text-white border-b border-white/10 pb-2">
                Add Single Photo or Workout Video
              </h3>
              <input
                type="text"
                required
                placeholder="Media Title"
                value={galTitle}
                onChange={(e) => setGalTitle(e.target.value)}
                className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-sm text-white"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={galType}
                  onChange={(e) => setGalType(e.target.value as 'image' | 'video')}
                  className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-xs text-white"
                >
                  <option value="image">Image (JPG/PNG/WEBP)</option>
                  <option value="video">Workout Video (MP4)</option>
                </select>
                <select
                  value={galCat}
                  onChange={(e) => setGalCat(e.target.value)}
                  className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-xs text-white"
                >
                  {galleryCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex gap-2">
                <input
                  type="text"
                  required
                  placeholder="Media URL (/uploads/...)"
                  value={galUrl}
                  onChange={(e) => setGalUrl(e.target.value)}
                  className="flex-1 bg-[#080808] border border-white/15 px-3 py-2 text-xs text-white"
                />
                <label className="px-3 py-2 bg-[#181818] border border-white/25 text-xs text-white uppercase font-semibold inline-flex items-center gap-1 cursor-pointer">
                  <Upload className="w-3.5 h-3.5 text-[#E50920]" />
                  <span>Upload</span>
                  <input
                    type="file"
                    accept={galType === 'video' ? 'video/mp4' : 'image/jpeg,image/png,image/webp'}
                    className="hidden"
                    onChange={async (e) => {
                      const f = e.target.files?.[0];
                      if (!f) return;
                      try {
                        const res = await uploadFileToServer(f);
                        setGalUrl(res.url);
                        setNotice(`Uploaded ${res.originalName}`);
                      } catch (err) {
                        setErrorMsg(err instanceof Error ? err.message : 'Upload error');
                      }
                    }}
                  />
                </label>
              </div>
              <input
                type="text"
                placeholder="Caption (optional)"
                value={galCaption}
                onChange={(e) => setGalCaption(e.target.value)}
                className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-sm text-white"
              />
              <button
                type="submit"
                disabled={busy}
                className="w-full min-h-[44px] py-2.5 bg-[#E50920] hover:bg-[#A80016] text-white text-xs font-semibold uppercase tracking-wider"
              >
                Add to Gallery
              </button>
            </form>
          </div>

          <div className="lg:col-span-7 bg-[#111111] border border-white/15 p-6 space-y-4">
            <h2 className="font-display text-xl uppercase text-white border-b border-white/10 pb-3">
              Gallery Items ({gallery.length})
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-h-[680px] overflow-y-auto">
              {gallery.map((g) => (
                <div
                  key={g.id}
                  className="bg-[#080808] border border-white/10 p-3 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    {g.mediaType === 'video' ? (
                      <div className="w-12 h-12 bg-[#111111] border border-white/10 flex items-center justify-center shrink-0">
                        <Film className="w-5 h-5 text-[#E50920]" />
                      </div>
                    ) : (
                      <img
                        src={g.mediaUrl}
                        alt={g.title}
                        className="w-12 h-12 object-cover border border-white/10 shrink-0"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="text-[11px] text-[#E50920] uppercase font-semibold truncate">
                        {g.category}
                      </p>
                      <p className="text-xs font-semibold text-white truncate">{g.title}</p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteConfirm({
                        collectionName: 'gallery',
                        id: g.id,
                        label: g.title,
                      })
                    }
                    className="p-2 text-[#C7C7C7] hover:text-[#E50920] shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* DOWNLOADS MANAGEMENT */}
      {mode === 'downloads' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleAddDownload}
            className="lg:col-span-5 bg-[#111111] border border-white/15 p-6 space-y-4"
          >
            <h2 className="font-display text-xl uppercase text-white border-b border-white/10 pb-3">
              Upload Downloadable Resource
            </h2>
            <input
              type="text"
              required
              placeholder="Document Title"
              value={dlTitle}
              onChange={(e) => setDlTitle(e.target.value)}
              className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-sm text-white"
            />
            <select
              value={dlCategory}
              onChange={(e) => setDlCategory(e.target.value as DownloadDocument['category'])}
              className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-xs text-white"
            >
              <option value="Membership Form">Membership Form</option>
              <option value="Workout Plan">Workout Plan</option>
              <option value="Diet Chart">Diet Chart</option>
              <option value="Fitness Guide">Fitness Guide</option>
              <option value="Gym Document">Gym Document</option>
            </select>
            <textarea
              rows={2}
              placeholder="Short description..."
              value={dlDesc}
              onChange={(e) => setDlDesc(e.target.value)}
              className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-sm text-white"
            />
            <div className="flex gap-2">
              <input
                type="text"
                required
                placeholder="Uploaded File URL"
                value={dlUrl}
                onChange={(e) => setDlUrl(e.target.value)}
                className="flex-1 bg-[#080808] border border-white/15 px-3 py-2 text-xs text-white"
              />
              <label className="px-3 py-2 bg-[#E50920] text-white text-xs uppercase font-semibold inline-flex items-center gap-1 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                <span>Upload File</span>
                <input
                  type="file"
                  accept="application/pdf,text/plain,image/jpeg,image/png,image/webp"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    try {
                      const res = await uploadFileToServer(f);
                      setDlUrl(res.url);
                      setDlFileName(res.originalName);
                      setDlSize(res.sizeLabel);
                      setNotice(`Uploaded ${res.originalName}`);
                    } catch (err) {
                      setErrorMsg(err instanceof Error ? err.message : 'Upload failed');
                    }
                  }}
                />
              </label>
            </div>
            <label className="flex items-center gap-2 text-xs text-white">
              <input
                type="checkbox"
                checked={dlMembersOnly}
                onChange={(e) => setDlMembersOnly(e.target.checked)}
              />
              <span>Members Only (Requires verified login to view &amp; download)</span>
            </label>
            <button
              type="submit"
              disabled={busy}
              className="w-full min-h-[44px] py-2.5 bg-[#E50920] hover:bg-[#A80016] text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Publish Download</span>
            </button>
          </form>

          <div className="lg:col-span-7 bg-[#111111] border border-white/15 p-6 space-y-3">
            <h2 className="font-display text-xl uppercase text-white border-b border-white/10 pb-3">
              Published Downloads ({downloads.length})
            </h2>
            {downloads.map((d) => (
              <div
                key={d.id}
                className="bg-[#080808] border border-white/10 p-4 flex items-center justify-between gap-4"
              >
                <div>
                  <p className="text-xs text-[#E50920] uppercase font-semibold">
                    {d.category} · {d.membersOnly ? 'Members Only' : 'Public'} · {d.fileSizeLabel}
                  </p>
                  <p className="font-display text-lg uppercase text-white">{d.title}</p>
                  <p className="text-xs text-[#C7C7C7]">{d.fileName}</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setDeleteConfirm({
                      collectionName: 'downloads',
                      id: d.id,
                      label: d.title,
                    })
                  }
                  className="p-2 text-[#C7C7C7] hover:text-[#E50920]"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ENQUIRIES INBOX */}
      {mode === 'enquiries' && (
        <div className="bg-[#111111] border border-white/15 p-6 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/10 pb-4">
            <div className="flex items-center gap-2">
              <Inbox className="w-5 h-5 text-[#E50920]" />
              <h2 className="font-display text-xl uppercase text-white">
                Enquiries &amp; Leads ({filteredEnquiries.length})
              </h2>
            </div>
            <div className="flex flex-wrap gap-2">
              {(['all', 'membership', 'course', 'franchise', 'career', 'contact'] as const).map(
                (t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setEnqTypeFilter(t)}
                    className={`px-3 py-1.5 text-xs uppercase font-semibold border ${
                      enqTypeFilter === t
                        ? 'bg-[#E50920] border-[#E50920] text-white'
                        : 'bg-[#080808] border-white/15 text-[#C7C7C7] hover:text-white'
                    }`}
                  >
                    {t}
                  </button>
                )
              )}
            </div>
          </div>

          <div className="relative">
            <Search className="w-4 h-4 text-[#C7C7C7] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search enquiries by name, phone, email, or subject..."
              value={enqSearch}
              onChange={(e) => setEnqSearch(e.target.value)}
              className="w-full bg-[#080808] border border-white/15 pl-9 pr-3 py-2 text-sm text-white"
            />
          </div>

          {filteredEnquiries.length === 0 ? (
            <p className="text-sm text-[#C7C7C7] py-6">No matching enquiries found.</p>
          ) : (
            <div className="space-y-3">
              {filteredEnquiries.map((enq) => (
                <div key={enq.id} className="bg-[#080808] border border-white/15 p-4 space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold uppercase text-[#E50920]">
                          {enq.type}
                        </span>
                        <span className="text-sm font-semibold text-white">{enq.fullName}</span>
                        <span className="text-xs text-[#C7C7C7]">
                          · {enq.phone} · {enq.email}
                        </span>
                      </div>
                      {enq.subject && (
                        <p className="text-xs text-white font-medium mt-1">{enq.subject}</p>
                      )}
                      {enq.metadata && (
                        <p className="text-xs text-[#C7C7C7] mt-0.5">{enq.metadata}</p>
                      )}
                      <p className="text-sm text-[#C7C7C7] mt-2 leading-relaxed">{enq.message}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <select
                        value={enq.status}
                        onChange={(e) =>
                          handleUpdateEnquiryStatus(
                            enq,
                            e.target.value as EnquiryRecord['status']
                          )
                        }
                        className="bg-[#111111] border border-white/25 px-2.5 py-1.5 text-xs uppercase text-white"
                      >
                        <option value="New">New</option>
                        <option value="Reviewed">Reviewed</option>
                        <option value="Contacted">Contacted</option>
                        <option value="Closed">Closed</option>
                      </select>
                      <button
                        type="button"
                        onClick={() =>
                          setDeleteConfirm({
                            collectionName: 'enquiries',
                            id: enq.id,
                            label: enq.fullName,
                          })
                        }
                        className="p-2 text-[#C7C7C7] hover:text-[#E50920]"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Internal Admin Follow-up Notes */}
                  <div className="border-t border-white/10 pt-3">
                    {editingNotesId === enq.id ? (
                      <div className="flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={notesDraft}
                          onChange={(e) => setNotesDraft(e.target.value)}
                          placeholder="Add internal follow-up notes..."
                          className="flex-1 bg-[#111111] border border-white/20 px-3 py-1.5 text-xs text-white"
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            disabled={busy}
                            onClick={() => handleSaveEnquiryNotes(enq)}
                            className="px-3 py-1.5 bg-[#E50920] text-white text-xs font-semibold uppercase"
                          >
                            Save Note
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingNotesId(null)}
                            className="px-3 py-1.5 border border-white/20 text-xs text-[#C7C7C7]"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <p className="text-[#C7C7C7]">
                          <span className="text-white font-semibold uppercase">Internal Notes: </span>
                          {enq.adminNotes || 'No follow-up notes added yet.'}
                        </p>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingNotesId(enq.id);
                            setNotesDraft(enq.adminNotes || '');
                          }}
                          className="text-xs uppercase font-semibold text-[#E50920] hover:text-white inline-flex items-center gap-1 shrink-0"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Edit Notes</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      <AdminConfirmModal
        open={Boolean(deleteConfirm)}
        title="Confirm Permanent Deletion"
        message={`Delete "${deleteConfirm?.label}" permanently from the database? This action cannot be undone.`}
        confirmLabel="Delete Permanently"
        busy={busy}
        onCancel={() => setDeleteConfirm(null)}
        onConfirm={executeConfirmedDelete}
      />
    </div>
  );
};
