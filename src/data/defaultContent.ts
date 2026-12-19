import {
  BlogPost,
  Course,
  DownloadDocument,
  FranchiseBenefit,
  GalleryItem,
  HomeSection,
  JobOpening,
  MembershipPlan,
  PolicyDocumentItem,
  SiteSettings,
  TrainerRecord,
} from '../types';

export const BRAND_IMAGES = {
  hero: '/src/assets/images/hero_dhanbad_gym_1797479619002.jpg',
  about: '/src/assets/images/about_gym_facility_1797479615729.jpg',
  weightStrength: '/src/assets/images/course_weight_strength_1797479615902.jpg',
  cardio: '/src/assets/images/course_cardio_conditioning_1797479618143.jpg',
  personalTraining: '/src/assets/images/course_personal_training_1797479618576.jpg',
};

export const DEFAULT_NAV_LABELS: string[] = [
  'HOME',
  'ABOUT US',
  'COURSE',
  'STUDENT ZONE',
  'DOWNLOAD',
  'FRANCHISE',
  'PLACEMENT',
  'POLICY',
  'BLOG',
  'GALLERY',
  'LOGIN',
  'CONTACT US',
];

export const DEFAULT_GALLERY_CATEGORIES: string[] = [
  'Gym Interior',
  'Workout Sessions',
  'Training Equipment',
  'Trainers',
  'Events',
  'Member Transformations',
];

export const DEFAULT_HOME_SECTIONS: HomeSection[] = [
  {
    id: 'sec-hero',
    type: 'hero',
    visible: true,
    eyebrow: 'TRAIN HARD • LIVE STRONG',
    heading: 'BUILD YOUR BODY. BUILD YOUR FUTURE.',
    subheading: 'Welcome to DHANBAD GYM – WORLD CLASS',
    body: 'Calibrated Olympic barbells, biomechanically engineered strength machines, dedicated conditioning turf, and certified coaching built for measurable transformation.',
    buttonText: 'JOIN NOW',
    buttonRoute: 'plans',
    secondaryButtonText: 'EXPLORE OUR GYM',
    secondaryButtonRoute: 'about',
    backgroundImageUrl: BRAND_IMAGES.hero,
  },
  {
    id: 'sec-standards',
    type: 'standards',
    visible: true,
    eyebrow: 'The World-Class Standard',
    heading: 'Core Training Pillars',
  },
  {
    id: 'sec-facility',
    type: 'facility',
    visible: true,
    eyebrow: 'The Facility',
    heading: 'Engineered For Disciplined Athletes',
    buttonText: 'Read Our Full Story',
    buttonRoute: 'about',
    imageUrl: BRAND_IMAGES.about,
  },
  {
    id: 'sec-courses',
    type: 'courses',
    visible: true,
    eyebrow: 'Specialized Disciplines',
    heading: 'World-Class Fitness Courses',
    buttonText: 'View All 7 Programs',
    buttonRoute: 'courses',
  },
  {
    id: 'sec-plans',
    type: 'plans',
    visible: true,
    eyebrow: 'Memberships',
    heading: 'Flexible Training Durations',
    buttonText: 'Compare Plans & Register',
    buttonRoute: 'plans',
  },
  {
    id: 'sec-trainers',
    type: 'trainers',
    visible: true,
    eyebrow: 'Coaching Team',
    heading: 'Train With Dedicated Specialists',
    buttonText: 'Trainer Careers',
    buttonRoute: 'placement',
  },
  {
    id: 'sec-cta',
    type: 'cta',
    visible: true,
    eyebrow: 'Start Your Routine Today',
    heading: 'Visit DHANBAD GYM – WORLD CLASS',
    body: 'Tour the training floor, meet our coaches, and schedule your baseline assessment.',
    buttonText: 'Book A Gym Visit',
    buttonRoute: 'contact',
    secondaryButtonText: 'Download Guides',
    secondaryButtonRoute: 'download',
  },
];

export const DEFAULT_FRANCHISE_BENEFITS: FranchiseBenefit[] = [
  {
    id: 'fran-blueprint',
    title: 'Turnkey Floor Blueprint',
    description:
      'Proven Black, Red & Chrome spatial design, strength zone zoning, and durable flooring specifications.',
  },
  {
    id: 'fran-sops',
    title: 'Brand & Coaching SOPs',
    description:
      'Staff recruitment standards, trainer onboarding, member progress workflows, and marketing guidelines.',
  },
  {
    id: 'fran-support',
    title: 'Direct Desk Support',
    description:
      'Ongoing equipment sourcing guidance, launch audits, and leadership consultation from our core team.',
  },
];

export const DEFAULT_JOB_OPENINGS: JobOpening[] = [
  {
    id: 'job-pt',
    title: 'Certified Personal Trainer',
    type: 'Full-Time · Floor & 1-on-1 Coaching',
    description:
      'Lead individualized strength, hypertrophy, and weight management clients with structured progress tracking.',
    active: true,
  },
  {
    id: 'job-sc',
    title: 'Strength & Conditioning Coach',
    type: 'Full-Time · Barbell & Turf Zones',
    description:
      'Coach compound barbell lifts, athletic conditioning circuits, and proper lifting biomechanics.',
    active: true,
  },
  {
    id: 'job-fd',
    title: 'Front Desk & Member Relations Executive',
    type: 'Full-Time · Reception & Onboarding',
    description:
      'Manage walk-in facility tours, membership renewals, attendance check-ins, and member support.',
    active: true,
  },
];

export const POLICY_DOCUMENTS: PolicyDocumentItem[] = [
  {
    id: 'privacy',
    title: 'Privacy Policy',
    updated: 'Effective 2026',
    sections: [
      {
        heading: '1. Information We Collect',
        body: 'DHANBAD GYM – WORLD CLASS collects only the personal information necessary to administer gym memberships, verify portal identity, record attendance, track fitness progress, and respond to franchise, career, or training enquiries. This includes your name, verified email address, phone number, selected membership plan, and trainer-recorded fitness metrics.',
      },
      {
        heading: '2. How Your Data Is Protected',
        body: 'Member records, attendance logs, and progress history are stored in access-controlled cloud databases with strict role-based isolation. Other members cannot view your personal profile, phone number, or attendance logs. Uploaded administrative files are validated for file type and size before storage.',
      },
      {
        heading: '3. Third-Party Services',
        body: 'Authentication is secured via Firebase Authentication, and our Contact Us location map integrates Google Maps Platform under Google Privacy Policy and Google Maps Platform Terms of Service. We never sell or rent member contact data to third-party marketers.',
      },
      {
        heading: '4. Data Correction & Removal',
        body: 'Registered members may update their fitness goals or contact phone inside the Student Zone or request account review and deletion through the gym administration desk.',
      },
    ],
  },
  {
    id: 'terms',
    title: 'Terms & Conditions',
    updated: 'Effective 2026',
    sections: [
      {
        heading: '1. Facility Conduct & Safety',
        body: 'All members and guests must follow proper equipment etiquette: re-rack weights after every set, use a clean towel on benches, wear appropriate athletic footwear, and request a spotter or trainer assistance for maximal lifts.',
      },
      {
        heading: '2. Health Readiness',
        body: 'Participation in weight training, strength programming, and high-intensity conditioning carries inherent physical risk. Members confirm they are medically fit to exercise and will disclose relevant injuries or conditions to their assigned trainer.',
      },
      {
        heading: '3. Membership Validity & Non-Transferability',
        body: 'Memberships are personal, non-transferable, and valid solely for the active duration recorded in the member portal. Entry may be paused or suspended in cases of repeated safety violations or overdue renewals.',
      },
    ],
  },
  {
    id: 'cancellation',
    title: 'Membership Cancellation Policy',
    updated: 'Effective 2026',
    sections: [
      {
        heading: '1. Cancellation Requests',
        body: 'Members wishing to cancel an active or upcoming renewal cycle must submit a written notice at the DHANBAD GYM front desk or via the official Contact Us form prior to the next billing or renewal date.',
      },
      {
        heading: '2. Freeze / Hold Provisions',
        body: 'Eligible Half-Yearly and Yearly memberships may request temporary medical or travel holds upon presenting supporting documentation to Gym Administration.',
      },
    ],
  },
  {
    id: 'refund',
    title: 'Refund Policy',
    updated: 'Effective 2026',
    sections: [
      {
        heading: '1. General Refund Terms',
        body: 'Membership fees, once activated and logged in the system, are generally non-refundable. Duplicate payments or verified administrative billing errors are refunded in full after verification by the Admin office.',
      },
      {
        heading: '2. Medical Exceptions',
        body: 'In the event of a documented long-term medical restriction occurring within the initial activation window, management may approve a pro-rata credit or membership freeze at its discretion.',
      },
    ],
  },
];

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  siteName: 'DHANBAD GYM – WORLD CLASS',
  logoUrl: '',
  faviconUrl: '',
  seoTitle: 'DHANBAD GYM – WORLD CLASS | Strength, Conditioning & Personal Training',
  seoDescription:
    'Official website of DHANBAD GYM – WORLD CLASS. Train Hard, Live Strong. Calibrated strength training, cardio conditioning, bodybuilding, personal coaching, and member portal.',
  heroHeadline: 'BUILD YOUR BODY. BUILD YOUR FUTURE.',
  heroSubheading: 'Welcome to DHANBAD GYM – WORLD CLASS',
  heroTagline: 'TRAIN HARD • LIVE STRONG',
  heroImageUrl: BRAND_IMAGES.hero,
  aboutImageUrl: BRAND_IMAGES.about,
  heroPrimaryCtaText: 'JOIN NOW',
  heroSecondaryCtaText: 'EXPLORE OUR GYM',
  aboutStory:
    'DHANBAD GYM – WORLD CLASS was established to bring international strength training standards, calibrated iron equipment, and evidence-based athletic coaching to Dhanbad. Every square foot is engineered for focus—from heavy compound lifting platforms and competition-grade squat racks to dedicated metabolic conditioning lanes and personal coaching bays.',
  mission:
    'To provide a disciplined, hygienic, and high-performance training floor where beginners, strength athletes, and bodybuilders alike build measurable physical capability under certified guidance.',
  vision:
    'To set the regional benchmark for modern fitness infrastructure, trainer excellence, and transparent member progression across Jharkhand and Eastern India.',
  whyChooseUs:
    'Calibrated Olympic barbells and biomechanically accurate resistance machines · Certified strength and nutrition coaches · Structured attendance and progress tracking · Zero-clutter training atmosphere built for real results.',
  facilities:
    'Olympic Powerlifting Platforms · Free Weights up to 60 kg · Commercial Plate-Loaded & Selectorized Zones · High-Output Conditioning Turf · Dedicated Personal Training Studio · Locker & Shower Suites · Body Composition Assessment Desk.',
  phone: 'Update official phone in Admin Settings',
  whatsapp: 'Update WhatsApp number in Admin Settings',
  email: 'Update official email in Admin Settings',
  address: 'Dhanbad, Jharkhand (Configure exact street address in Admin Settings)',
  openingHours: 'Mon – Sat: 5:30 AM – 10:30 PM | Sun: 7:00 AM – 2:00 PM',
  mapLat: 23.7957,
  mapLng: 86.4304,
  socialInstagram: 'https://instagram.com',
  socialYouTube: 'https://youtube.com',
  socialFacebook: 'https://facebook.com',
  footerSummary:
    'DHANBAD GYM – WORLD CLASS delivers disciplined strength coaching, competition-grade barbells, conditioning zones, and structured member progression.',
  copyrightText: 'DHANBAD GYM – WORLD CLASS. All rights reserved.',
  franchiseHeadline: 'DHANBAD GYM Franchise Opportunity',
  franchiseIntro:
    'Partner with a high-contrast athletic fitness identity backed by standardized gym architecture, equipment sourcing guidance, and operational systems.',
  franchiseBenefits: DEFAULT_FRANCHISE_BENEFITS,
  placementHeadline: 'Trainer Recruitment & Opportunities',
  placementIntro:
    'Join a performance-driven coaching and operations team dedicated to raising fitness standards in Dhanbad.',
  jobOpenings: DEFAULT_JOB_OPENINGS,
  policies: POLICY_DOCUMENTS,
  homeSections: DEFAULT_HOME_SECTIONS,
  galleryCategories: DEFAULT_GALLERY_CATEGORIES,
  navConfig: DEFAULT_NAV_LABELS,
  navDropdowns: {},
};

export const DEFAULT_COURSES: Course[] = [
  {
    id: 'course-weight-training',
    title: 'Weight Training',
    category: 'Weight Training',
    description:
      'Structured resistance programming utilizing free weights, dumbbells, and selectorized machines to build foundational muscle mass, joint stability, and progressive overload mastery.',
    schedule: 'Morning & Evening Guided Slots',
    imageUrl: BRAND_IMAGES.weightStrength,
    order: 1,
    active: true,
  },
  {
    id: 'course-strength-training',
    title: 'Strength Training',
    category: 'Strength Training',
    description:
      'Barbell-focused power and compound movement coaching centered on squats, deadlifts, overhead presses, and bench press mechanics with competition-grade racks and plates.',
    schedule: 'Mon / Wed / Fri Strength Blocks',
    imageUrl: BRAND_IMAGES.hero,
    order: 2,
    active: true,
  },
  {
    id: 'course-cardio',
    title: 'Cardio Conditioning',
    category: 'Cardio',
    description:
      'High-output cardiovascular conditioning featuring curved sprint treadmills, air bikes, rowing ergometers, and turf sled intervals engineered to elevate VO2 max and stamina.',
    schedule: 'Daily Conditioning Circuits',
    imageUrl: BRAND_IMAGES.cardio,
    order: 3,
    active: true,
  },
  {
    id: 'course-personal-training',
    title: 'Personal Training',
    category: 'Personal Training',
    description:
      'One-on-one coaching tailored to your biomechanics, schedule, and performance targets—complete with form correction, periodized programming, and weekly accountability.',
    schedule: 'Flexible 1-on-1 Appointment Slots',
    imageUrl: BRAND_IMAGES.personalTraining,
    order: 4,
    active: true,
  },
  {
    id: 'course-bodybuilding',
    title: 'Bodybuilding',
    category: 'Bodybuilding',
    description:
      'Hypertrophy split architecture focusing on symmetry, time-under-tension, volume progression, and stage or physique conditioning with targeted isolation protocols.',
    schedule: '5-Day & 6-Day Hypertrophy Splits',
    imageUrl: BRAND_IMAGES.weightStrength,
    order: 5,
    active: true,
  },
  {
    id: 'course-weight-management',
    title: 'Weight Management',
    category: 'Weight Management',
    description:
      'Sustainable fat-loss and body recomposition tracks combining calorie-aware nutrition templates, metabolic resistance circuits, and consistent weekly progress logging.',
    schedule: 'Guided Coaching & Bi-Weekly Check-ins',
    imageUrl: BRAND_IMAGES.about,
    order: 6,
    active: true,
  },
  {
    id: 'course-general-fitness',
    title: 'General Fitness',
    category: 'General Fitness',
    description:
      'Balanced full-body mobility, core stability, posture improvement, and energy conditioning designed for working professionals, students, and lifelong health.',
    schedule: 'All-Day Floor Access & Orientation',
    imageUrl: BRAND_IMAGES.about,
    order: 7,
    active: true,
  },
];

export const DEFAULT_MEMBERSHIP_PLANS: MembershipPlan[] = [
  {
    id: 'plan-monthly',
    name: 'Monthly Membership',
    durationLabel: '1 Month',
    durationMonths: 1,
    priceDisplay: 'Configure Price in Admin',
    description: 'Full gym floor access with baseline orientation and attendance tracking.',
    benefits: [
      'Full access to Strength & Cardio zones',
      'Initial fitness & movement assessment',
      'Member Zone portal & attendance log',
      'Locker & changing room access',
    ],
    featured: false,
    active: true,
    order: 1,
  },
  {
    id: 'plan-quarterly',
    name: 'Quarterly Membership',
    durationLabel: '3 Months',
    durationMonths: 3,
    priceDisplay: 'Configure Price in Admin',
    description: '90-day structured progression cycle with guided workout & nutrition templates.',
    benefits: [
      'All Monthly Membership privileges',
      'Quarterly body composition check-in',
      'Downloadable 12-week workout split',
      'Priority floor trainer orientation',
    ],
    featured: false,
    active: true,
    order: 2,
  },
  {
    id: 'plan-half-yearly',
    name: 'Half-Yearly Membership',
    durationLabel: '6 Months',
    durationMonths: 6,
    priceDisplay: 'Configure Price in Admin',
    description: 'Dedicated six-month transformation commitment for consistent strength gains.',
    benefits: [
      'All Quarterly Membership privileges',
      'Customized diet chart template',
      'Bi-monthly trainer progress review',
      'Guest pass allocation per quarter',
    ],
    featured: true,
    active: true,
    order: 3,
  },
  {
    id: 'plan-yearly',
    name: 'Yearly Membership',
    durationLabel: '12 Months',
    durationMonths: 12,
    priceDisplay: 'Configure Price in Admin',
    description: 'Full-year world-class athletic membership with complete progression tracking.',
    benefits: [
      'All Half-Yearly Membership privileges',
      'Year-round strength & macro periodization',
      'Complimentary PT assessment sessions',
      'Priority access to gym seminars & events',
    ],
    featured: false,
    active: true,
    order: 4,
  },
];

export const DEFAULT_TRAINERS: TrainerRecord[] = [
  {
    id: 'trainer-head-strength',
    name: 'Vikram Singh',
    specialty: 'Strength Training & Powerlifting',
    experience: '9 Years Coaching Experience',
    certifications: 'Certified Strength & Conditioning Specialist',
    bio: 'Specializes in barbell mechanics, progressive overload programming, and injury-resilient compound lifting for athletes of all levels.',
    photoUrl: BRAND_IMAGES.personalTraining,
    active: true,
  },
  {
    id: 'trainer-hypertrophy',
    name: 'Arjun Verma',
    specialty: 'Bodybuilding & Hypertrophy',
    experience: '7 Years Coaching Experience',
    certifications: 'Certified Physique & Sports Nutrition Coach',
    bio: 'Focuses on structured hypertrophy splits, posing and symmetry refinement, and sustainable contest or transformation nutrition.',
    photoUrl: BRAND_IMAGES.hero,
    active: true,
  },
  {
    id: 'trainer-conditioning',
    name: 'Riya Chatterjee',
    specialty: 'Cardio Conditioning & Weight Management',
    experience: '6 Years Coaching Experience',
    certifications: 'Certified Functional Conditioning Specialist',
    bio: 'Designs high-output metabolic circuits, mobility progressions, and practical fat-loss protocols for busy professionals.',
    photoUrl: BRAND_IMAGES.cardio,
    active: true,
  },
];

export const DEFAULT_BLOG_POSTS: BlogPost[] = [
  {
    id: 'blog-progressive-overload',
    title: 'Mastering Progressive Overload for Consistent Strength Gains',
    category: 'Workout Techniques',
    excerpt:
      'Why structured load, repetition, and tempo tracking outperform random high-intensity workouts over a 12-week cycle.',
    content:
      'True strength and hypertrophy stem from systematic progressive overload rather than daily exhaustion. Start by logging every working set of your primary compound lifts—squat, bench press, deadlift, and overhead press. Aim to add 1.25 kg to 2.5 kg or 1 to 2 clean repetitions each week while preserving crisp technique and controlled eccentric tempo. At DHANBAD GYM – WORLD CLASS, every member can track bench, squat, and deadlift benchmarks directly inside the Student Zone.',
    coverImage: BRAND_IMAGES.weightStrength,
    authorName: 'DHANBAD GYM Coaching Desk',
    readTime: '4 min read',
    published: true,
  },
  {
    id: 'blog-protein-timing',
    title: 'High-Protein Indian Meal Architecture for Muscle & Fat Loss',
    category: 'Nutrition',
    excerpt:
      'Practical daily protein targets and balanced meal structuring using accessible whole foods.',
    content:
      'Consistency in nutrition depends on building meals you actually enjoy eating every week. Target 1.6g to 2.2g of protein per kilogram of lean body weight distributed evenly across three to four meals. Combine lean poultry, eggs, paneer, soy chunks, whey isolate, and legumes with fibrous vegetables and measured complex carbohydrates timed around training sessions.',
    coverImage: BRAND_IMAGES.personalTraining,
    authorName: 'DHANBAD GYM Nutrition Desk',
    readTime: '5 min read',
    published: true,
  },
  {
    id: 'blog-conditioning-engine',
    title: 'Zone 2 & Interval Conditioning: Building Work Capacity Without Burnout',
    category: 'Fitness Tips',
    excerpt:
      'How pairing aerobic base work with sharp anaerobic intervals improves recovery between heavy lifting sets.',
    content:
      'Many lifters skip conditioning out of fear of losing strength, yet a stronger aerobic system directly accelerates recovery between heavy barbell sets. Integrate two 25-minute steady-state Zone 2 sessions alongside one short air-bike or sled sprint interval session weekly.',
    coverImage: BRAND_IMAGES.cardio,
    authorName: 'DHANBAD GYM Coaching Desk',
    readTime: '4 min read',
    published: true,
  },
  {
    id: 'blog-sleep-recovery',
    title: 'Recovery Discipline: Sleep, Hydration, and Deload Weeks',
    category: 'Healthy Lifestyle',
    excerpt:
      'Training provides the stimulus; structured recovery is where muscle tissue adapts and grows stronger.',
    content:
      'Seven to eight hours of uninterrupted sleep, 3.5 to 4 liters of daily hydration with electrolytes, and scheduled deload weeks every 6 to 8 weeks keep joints healthy and central nervous system fatigue low.',
    coverImage: BRAND_IMAGES.about,
    authorName: 'DHANBAD GYM Coaching Desk',
    readTime: '3 min read',
    published: true,
  },
  {
    id: 'blog-hypertrophy-volume',
    title: 'Upper / Lower vs Push-Pull-Legs: Choosing Your Bodybuilding Split',
    category: 'Bodybuilding',
    excerpt:
      'Match your weekly training frequency to your recovery capacity for maximum lean tissue growth.',
    content:
      'Whether you train four days per week on an Upper/Lower split or five to six days on Push-Pull-Legs, hitting each muscle group twice weekly with 10 to 16 hard working sets yields optimal hypertrophy for intermediate lifters.',
    coverImage: BRAND_IMAGES.hero,
    authorName: 'DHANBAD GYM Coaching Desk',
    readTime: '5 min read',
    published: true,
  },
];

export const DEFAULT_GALLERY_ITEMS: GalleryItem[] = [
  {
    id: 'gallery-main-floor',
    title: 'Main Strength & Turf Arena',
    mediaType: 'image',
    category: 'Gym Interior',
    mediaUrl: BRAND_IMAGES.about,
    caption: 'Full-scale black-and-chrome training floor with indoor sled turf and selectorized equipment.',
  },
  {
    id: 'gallery-power-rack',
    title: 'Competition Deadlift & Power Bay',
    mediaType: 'image',
    category: 'Training Equipment',
    mediaUrl: BRAND_IMAGES.hero,
    caption: 'Heavy-duty power racks, calibrated plates, and deadlift platforms.',
  },
  {
    id: 'gallery-barbell-grip',
    title: 'Olympic Barbell & Plate Detail',
    mediaType: 'image',
    category: 'Workout Sessions',
    mediaUrl: BRAND_IMAGES.weightStrength,
    caption: 'Knurled Olympic bars and calibrated plates built for heavy compound training.',
  },
  {
    id: 'gallery-cardio-zone',
    title: 'Metabolic Conditioning Zone',
    mediaType: 'image',
    category: 'Training Equipment',
    mediaUrl: BRAND_IMAGES.cardio,
    caption: 'Curved sprint treadmills and air bikes for endurance and HIIT.',
  },
  {
    id: 'gallery-coaching-session',
    title: '1-on-1 Personal Coaching',
    mediaType: 'image',
    category: 'Trainers',
    mediaUrl: BRAND_IMAGES.personalTraining,
    caption: 'Dedicated strength coach spotting and refining dumbbell press technique.',
  },
];

export const DEFAULT_DOWNLOADS: (DownloadDocument & { templateBody?: string })[] = [
  {
    id: 'doc-membership-form',
    title: 'Official Gym Membership Registration Form',
    category: 'Membership Form',
    description: 'Printable registration, PAR-Q health readiness checklist, and member declaration form.',
    fileUrl: '#template:doc-membership-form',
    fileName: 'DHANBAD_GYM_Membership_Form.txt',
    fileSizeLabel: 'Template',
    membersOnly: false,
    uploadedBy: 'system',
    templateBody: `DHANBAD GYM – WORLD CLASS\nOFFICIAL MEMBERSHIP REGISTRATION & PAR-Q FORM\n============================================================\n\nFull Name: _____________________________________________\nDate of Birth: _______________  Phone: _________________\nEmail Address: _________________________________________\nEmergency Contact Name & Phone: ________________________\n\nSelected Plan (Confirm current tariff at desk / website):\n[ ] Monthly   [ ] Quarterly   [ ] Half-Yearly   [ ] Yearly\n\nPrimary Fitness Goal:\n[ ] Strength Training  [ ] Bodybuilding  [ ] Weight Loss  [ ] General Fitness\n\nHealth Declaration (PAR-Q):\n1. Has a physician ever diagnosed a heart or blood pressure condition? (Yes / No)\n2. Do you experience joint pain aggravated by physical exertion? (Yes / No)\n3. Are you taking prescription medication affecting exercise tolerance? (Yes / No)\n\nMember Signature: _____________________  Date: ___________\n`,
  },
  {
    id: 'doc-workout-plan',
    title: '12-Week Foundational Strength & Hypertrophy Split',
    category: 'Workout Plan',
    description: '4-day Upper/Lower progressive overload program with target RPE and rep ranges.',
    fileUrl: '#template:doc-workout-plan',
    fileName: 'DHANBAD_GYM_12Week_Strength_Split.txt',
    fileSizeLabel: 'Template',
    membersOnly: false,
    uploadedBy: 'system',
    templateBody: `DHANBAD GYM – WORLD CLASS\n12-WEEK FOUNDATIONAL STRENGTH & HYPERTROPHY SPLIT\n============================================================\n\nDAY 1 — UPPER BODY A\n1. Barbell Bench Press: 4 sets x 6-8 reps (Rest 2-3 min)\n2. Chest-Supported Row: 4 sets x 8-10 reps\n3. Standing Overhead Press: 3 sets x 8-10 reps\n4. Lat Pulldown: 3 sets x 10-12 reps\n5. Barbell Curl + Rope Pushdown Superset: 3 sets x 12 reps\n\nDAY 2 — LOWER BODY A\n1. Barbell Back Squat: 4 sets x 5-8 reps (Rest 3 min)\n2. Romanian Deadlift: 3 sets x 8-10 reps\n3. Leg Press: 3 sets x 10-12 reps\n4. Standing Calf Raise: 4 sets x 12-15 reps\n5. Hanging Leg Raise: 3 sets x 12-15 reps\n\nDAY 3 — UPPER BODY B (Hypertrophy Focus)\n1. Incline Dumbbell Press: 4 sets x 8-10 reps\n2. Seated Cable Row: 4 sets x 10-12 reps\n3. Lateral Raises: 4 sets x 12-15 reps\n4. Face Pulls: 3 sets x 15 reps\n\nDAY 4 — LOWER BODY B\n1. Conventional or Trap-Bar Deadlift: 3 sets x 5 reps\n2. Bulgarian Split Squat: 3 sets x 10 reps/leg\n3. Seated Leg Curl: 3 sets x 10-12 reps\n4. Sled Push Conditioning: 6 x 20m sprints\n`,
  },
  {
    id: 'doc-diet-chart',
    title: 'Balanced Athletic Nutrition & Macro Guide',
    category: 'Diet Chart',
    description: 'Structured high-protein daily meal framework adaptable for fat loss or lean muscle gain.',
    fileUrl: '#template:doc-diet-chart',
    fileName: 'DHANBAD_GYM_Nutrition_Guide.txt',
    fileSizeLabel: 'Template',
    membersOnly: false,
    uploadedBy: 'system',
    templateBody: `DHANBAD GYM – WORLD CLASS\nBALANCED ATHLETIC NUTRITION & MACRO GUIDE\n============================================================\n\nCORE PRINCIPLES\n- Protein Target: 1.6g - 2.2g per kg bodyweight daily\n- Hydration: 3.5L - 4.5L water daily\n- Fiber: 25g - 35g from whole vegetables & grains\n\nSAMPLE DAILY STRUCTURE\nMeal 1 (Breakfast): Oats/Dalia + 4 Egg Whites + 2 Whole Eggs (or 150g Paneer Bhurji)\nMeal 2 (Pre-Workout): 1 Banana + Black Coffee + 20g Whey or Roasted Chana\nMeal 3 (Post-Workout Lunch): 150g Chicken Breast / 180g Paneer / Soya Chunks + Brown or White Rice + Mixed Salad\nMeal 4 (Evening): Sprouts / Greek Yogurt / Handful of Almonds\nMeal 5 (Dinner): Grilled Protein Source + 2 Multigrain Rotis + Steamed Greens\n`,
  },
];
