export type PageRoute =
  | 'home'
  | 'about'
  | 'courses'
  | 'plans'
  | 'student-zone'
  | 'download'
  | 'franchise'
  | 'placement'
  | 'policy'
  | 'blog'
  | 'gallery'
  | 'login'
  | 'contact'
  | 'admin'
  | 'trainer-portal';

export type UserRole = 'member' | 'trainer' | 'admin';

export type HomeSectionType =
  | 'hero'
  | 'standards'
  | 'facility'
  | 'courses'
  | 'plans'
  | 'trainers'
  | 'cta'
  | 'custom_banner';

export interface HomeSection {
  id: string;
  type: HomeSectionType;
  visible: boolean;
  eyebrow?: string;
  heading?: string;
  subheading?: string;
  body?: string;
  buttonText?: string;
  buttonRoute?: PageRoute;
  secondaryButtonText?: string;
  secondaryButtonRoute?: PageRoute;
  imageUrl?: string;
  backgroundImageUrl?: string;
}

export interface FranchiseBenefit {
  id: string;
  title: string;
  description: string;
}

export interface JobOpening {
  id: string;
  title: string;
  type: string;
  description: string;
  active: boolean;
}

export interface PolicyDocumentSection {
  heading: string;
  body: string;
}

export interface PolicyDocumentItem {
  id: string;
  title: string;
  updated: string;
  sections: PolicyDocumentSection[];
}

export interface NavDropdownSubItemConfig {
  label: string;
  desc?: string;
  route: PageRoute;
  anchor?: string;
}

export interface SiteSettings {
  siteName?: string;
  logoUrl?: string;
  faviconUrl?: string;
  seoTitle?: string;
  seoDescription?: string;
  heroHeadline: string;
  heroSubheading: string;
  heroTagline: string;
  heroImageUrl?: string;
  aboutImageUrl?: string;
  heroPrimaryCtaText?: string;
  heroSecondaryCtaText?: string;
  aboutStory: string;
  mission: string;
  vision: string;
  whyChooseUs: string;
  facilities: string;
  phone: string;
  whatsapp: string;
  email: string;
  address: string;
  openingHours: string;
  mapLat: number;
  mapLng: number;
  socialInstagram?: string;
  socialYouTube?: string;
  socialFacebook?: string;
  footerSummary?: string;
  copyrightText?: string;
  franchiseHeadline?: string;
  franchiseIntro?: string;
  franchiseBenefits?: FranchiseBenefit[];
  placementHeadline?: string;
  placementIntro?: string;
  jobOpenings?: JobOpening[];
  policies?: PolicyDocumentItem[];
  homeSections?: HomeSection[];
  galleryCategories?: string[];
  navConfig?: string[];
  navDropdowns?: Record<string, NavDropdownSubItemConfig[]>;
  updatedAt?: unknown;
}

export interface CmsDraft {
  id: string;
  payload: SiteSettings;
  savedBy: string;
  updatedAt?: unknown;
}

export interface CmsRevision {
  id: string;
  versionLabel: string;
  summary: string;
  publishedBy: string;
  snapshot: SiteSettings;
  createdAt?: unknown;
}

export interface Course {
  id: string;
  title: string;
  category:
    | 'Weight Training'
    | 'Strength Training'
    | 'Cardio'
    | 'Personal Training'
    | 'Bodybuilding'
    | 'Weight Management'
    | 'General Fitness';
  description: string;
  schedule?: string;
  imageUrl?: string;
  order?: number;
  active: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface MembershipPlan {
  id: string;
  name: string;
  durationLabel: string;
  durationMonths: number;
  priceDisplay: string;
  description?: string;
  benefits?: string[];
  featured?: boolean;
  active: boolean;
  order?: number;
  updatedAt?: unknown;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  role: UserRole;
  phone?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AdminRecord {
  uid: string;
  email: string;
  name: string;
  createdAt?: unknown;
}

export interface MemberRecord {
  id: string;
  fullName: string;
  email: string;
  phone?: string;
  uid?: string;
  planId?: string;
  planName: string;
  status: 'Active' | 'Pending' | 'Expiring Soon' | 'Expired' | 'Suspended';
  startDate: string;
  expiryDate: string;
  assignedTrainerId?: string;
  assignedTrainerName?: string;
  fitnessGoal?: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TrainerRecord {
  id: string;
  name: string;
  specialty: string;
  experience: string;
  certifications?: string;
  bio: string;
  photoUrl?: string;
  uid?: string;
  active: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TrainerContact {
  trainerId: string;
  email?: string;
  phone?: string;
  emergencyNotes?: string;
  updatedAt?: unknown;
}

export interface AttendanceRecord {
  id: string;
  memberId: string;
  memberName: string;
  memberUid?: string;
  memberEmail?: string;
  date: string;
  checkInTime: string;
  sessionType?: string;
  status: 'Present' | 'Absent' | 'Excused';
  markedBy: string;
  createdAt?: unknown;
}

export interface ProgressLog {
  id: string;
  memberId: string;
  memberName: string;
  memberUid?: string;
  memberEmail?: string;
  trainerId?: string;
  trainerName?: string;
  date: string;
  weightKg: number;
  bodyFatPct?: number;
  benchPressKg?: number;
  squatKg?: number;
  deadliftKg?: number;
  notes?: string;
  createdAt?: unknown;
}

export type PaymentMethod = 'UPI Verified' | 'Card Terminal' | 'Cash at Desk' | 'Bank Transfer';
export type PaymentStatus = 'Pending Verification' | 'Verified Paid' | 'Refunded' | 'Failed';

export interface PaymentRecord {
  id: string;
  receiptNumber: string;
  memberId: string;
  memberName: string;
  memberEmail?: string;
  memberUid?: string;
  planId?: string;
  planName: string;
  amountInr: number;
  paymentMethod: PaymentMethod;
  transactionRef: string;
  verifiedConfirmed: boolean;
  status: PaymentStatus;
  paymentDate: string;
  notes?: string;
  refundAmountInr?: number;
  refundReason?: string;
  refundDate?: string;
  recordedBy: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface DownloadDocument {
  id: string;
  title: string;
  category: 'Membership Form' | 'Workout Plan' | 'Diet Chart' | 'Fitness Guide' | 'Gym Document';
  description?: string;
  fileUrl: string;
  fileName: string;
  fileSizeLabel?: string;
  membersOnly: boolean;
  uploadedBy: string;
  createdAt?: unknown;
}

export interface BlogPost {
  id: string;
  title: string;
  category: 'Fitness Tips' | 'Workout Techniques' | 'Nutrition' | 'Healthy Lifestyle' | 'Bodybuilding';
  excerpt: string;
  content: string;
  coverImage?: string;
  authorName: string;
  readTime?: string;
  published: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface GalleryItem {
  id: string;
  title: string;
  mediaType: 'image' | 'video';
  category: string;
  mediaUrl: string;
  caption?: string;
  createdAt?: unknown;
}

export interface EnquiryRecord {
  id: string;
  type: 'contact' | 'membership' | 'course' | 'franchise' | 'career';
  fullName: string;
  email: string;
  phone: string;
  subject?: string;
  message: string;
  metadata?: string;
  adminNotes?: string;
  status: 'New' | 'Reviewed' | 'Contacted' | 'Closed';
  createdAt?: unknown;
}

export interface ActivityLog {
  id: string;
  action: string;
  module: string;
  details: string;
  actorUid: string;
  actorEmail: string;
  createdAt?: unknown;
}
