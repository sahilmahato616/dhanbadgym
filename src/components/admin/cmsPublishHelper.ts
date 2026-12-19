import { addDoc, collection, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { auth, db } from '../../firebase';
import { DEFAULT_NAV_LABELS, DEFAULT_SITE_SETTINGS } from '../../data/defaultContent';
import { SiteSettings } from '../../types';
import { logAdminActivity } from '../../utils/uploadHelper';

export function buildFirestoreSiteSettingsPayload(input: SiteSettings): Record<string, unknown> {
  return {
    siteName: (input.siteName || DEFAULT_SITE_SETTINGS.siteName || 'DHANBAD GYM – WORLD CLASS')
      .trim()
      .slice(0, 120),
    logoUrl: (input.logoUrl || '').trim().slice(0, 600),
    faviconUrl: (input.faviconUrl || '').trim().slice(0, 600),
    seoTitle: (input.seoTitle || '').trim().slice(0, 160),
    seoDescription: (input.seoDescription || '').trim().slice(0, 400),
    heroHeadline: (input.heroHeadline || DEFAULT_SITE_SETTINGS.heroHeadline).trim().slice(0, 160),
    heroSubheading: (input.heroSubheading || DEFAULT_SITE_SETTINGS.heroSubheading)
      .trim()
      .slice(0, 200),
    heroTagline: (input.heroTagline || DEFAULT_SITE_SETTINGS.heroTagline).trim().slice(0, 120),
    heroImageUrl: (input.heroImageUrl || '').trim().slice(0, 600),
    aboutImageUrl: (input.aboutImageUrl || '').trim().slice(0, 600),
    heroPrimaryCtaText: (input.heroPrimaryCtaText || 'JOIN NOW').trim().slice(0, 60),
    heroSecondaryCtaText: (input.heroSecondaryCtaText || 'EXPLORE OUR GYM').trim().slice(0, 60),
    aboutStory: (input.aboutStory || '').trim().slice(0, 4000),
    mission: (input.mission || '').trim().slice(0, 1500),
    vision: (input.vision || '').trim().slice(0, 1500),
    whyChooseUs: (input.whyChooseUs || '').trim().slice(0, 2000),
    facilities: (input.facilities || '').trim().slice(0, 2000),
    phone: (input.phone || '').trim().slice(0, 60),
    whatsapp: (input.whatsapp || '').trim().slice(0, 60),
    email: (input.email || '').trim().slice(0, 120),
    address: (input.address || '').trim().slice(0, 300),
    openingHours: (input.openingHours || '').trim().slice(0, 200),
    mapLat: Number.isFinite(Number(input.mapLat)) ? Number(input.mapLat) : 23.7957,
    mapLng: Number.isFinite(Number(input.mapLng)) ? Number(input.mapLng) : 86.4304,
    socialInstagram: (input.socialInstagram || '').trim().slice(0, 300),
    socialYouTube: (input.socialYouTube || '').trim().slice(0, 300),
    socialFacebook: (input.socialFacebook || '').trim().slice(0, 300),
    footerSummary: (input.footerSummary || '').trim().slice(0, 500),
    copyrightText: (input.copyrightText || '').trim().slice(0, 200),
    franchiseHeadline: (input.franchiseHeadline || '').trim().slice(0, 200),
    franchiseIntro: (input.franchiseIntro || '').trim().slice(0, 1500),
    franchiseBenefits: (input.franchiseBenefits || []).slice(0, 10),
    placementHeadline: (input.placementHeadline || '').trim().slice(0, 200),
    placementIntro: (input.placementIntro || '').trim().slice(0, 1500),
    jobOpenings: (input.jobOpenings || []).slice(0, 20),
    policies: (input.policies || []).slice(0, 10),
    homeSections: (input.homeSections || []).slice(0, 25),
    galleryCategories: (input.galleryCategories || []).slice(0, 20),
    navConfig: (input.navConfig && input.navConfig.length > 0
      ? input.navConfig
      : DEFAULT_NAV_LABELS
    )
      .slice(0, 15)
      .map((s) => String(s).trim()),
    navDropdowns: input.navDropdowns || {},
  };
}

export async function saveCmsDraftToDb(settings: SiteSettings): Promise<void> {
  const actor = auth.currentUser?.email || 'admin@dhanbadgym';
  const cleanPayload = buildFirestoreSiteSettingsPayload(settings);
  await setDoc(doc(db, 'cmsDrafts', 'site'), {
    payload: cleanPayload,
    savedBy: actor.slice(0, 160),
    updatedAt: serverTimestamp(),
  });
  await logAdminActivity('Saved CMS Draft', 'Visual & Website CMS', `Draft saved by ${actor}`);
}

export async function publishCmsSettingsToDb(
  settings: SiteSettings,
  summary = 'Published website CMS update'
): Promise<void> {
  const actor = auth.currentUser?.email || 'admin@dhanbadgym';
  const cleanPayload = buildFirestoreSiteSettingsPayload(settings);

  await setDoc(doc(db, 'siteSettings', 'general'), {
    ...cleanPayload,
    updatedAt: serverTimestamp(),
  });

  // Also sync draft copy to match live state
  await setDoc(doc(db, 'cmsDrafts', 'site'), {
    payload: cleanPayload,
    savedBy: actor.slice(0, 160),
    updatedAt: serverTimestamp(),
  });

  // Save restore snapshot in /cmsRevisions
  const versionStamp = new Date().toISOString().replace('T', ' ').slice(0, 16);
  await addDoc(collection(db, 'cmsRevisions'), {
    versionLabel: `Published ${versionStamp}`,
    summary: summary.slice(0, 300),
    publishedBy: actor.slice(0, 160),
    snapshot: cleanPayload,
    createdAt: serverTimestamp(),
  });

  await logAdminActivity('Published Live Website', 'Website CMS', summary);
}
