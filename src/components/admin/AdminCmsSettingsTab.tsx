import React, { useState } from 'react';
import { Globe, Plus, RotateCcw, Save, Send, Trash2, Upload } from 'lucide-react';
import {
  DEFAULT_FRANCHISE_BENEFITS,
  DEFAULT_JOB_OPENINGS,
  DEFAULT_NAV_LABELS,
  POLICY_DOCUMENTS,
} from '../../data/defaultContent';
import { NAV_STRUCTURE } from '../Header';
import { NavDropdownSubItemConfig, PageRoute, SiteSettings } from '../../types';
import { uploadFileToServer } from '../../utils/uploadHelper';

interface AdminCmsSettingsTabProps {
  draftSettings: SiteSettings;
  setDraftSettings: React.Dispatch<React.SetStateAction<SiteSettings>>;
  onSaveDraft: () => Promise<void>;
  onPublishLive: (summary: string) => Promise<void>;
  onDiscardDraftToLive: () => void;
  busy: boolean;
  setErrorMsg: (msg: string) => void;
  setNotice: (msg: string) => void;
}

type CmsSectionTab =
  | 'branding'
  | 'home-about'
  | 'franchise'
  | 'placement'
  | 'policies'
  | 'contact-footer'
  | 'navigation';

export const AdminCmsSettingsTab: React.FC<AdminCmsSettingsTabProps> = ({
  draftSettings,
  setDraftSettings,
  onSaveDraft,
  onPublishLive,
  onDiscardDraftToLive,
  busy,
  setErrorMsg,
  setNotice,
}) => {
  const [cmsTab, setCmsTab] = useState<CmsSectionTab>('branding');
  const [uploadingAsset, setUploadingAsset] = useState<string | null>(null);
  const [selectedNavKey, setSelectedNavKey] = useState<string>('about');

  const navLabels =
    draftSettings.navConfig && draftSettings.navConfig.length > 0
      ? draftSettings.navConfig
      : DEFAULT_NAV_LABELS;

  const franchiseBenefits =
    draftSettings.franchiseBenefits && draftSettings.franchiseBenefits.length > 0
      ? draftSettings.franchiseBenefits
      : DEFAULT_FRANCHISE_BENEFITS;

  const jobOpenings =
    draftSettings.jobOpenings && draftSettings.jobOpenings.length > 0
      ? draftSettings.jobOpenings
      : DEFAULT_JOB_OPENINGS;

  const policies =
    draftSettings.policies && draftSettings.policies.length > 0
      ? draftSettings.policies
      : POLICY_DOCUMENTS;

  const handleAssetUpload = async (
    targetKey: 'logoUrl' | 'faviconUrl' | 'heroImageUrl' | 'aboutImageUrl',
    file: File | undefined
  ) => {
    if (!file) return;
    setUploadingAsset(targetKey);
    setErrorMsg('');
    try {
      const res = await uploadFileToServer(file);
      setDraftSettings((prev) => ({ ...prev, [targetKey]: res.url }));
      setNotice(`Uploaded ${res.originalName} to draft. Click Publish Changes to make live.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploadingAsset(null);
    }
  };

  const selectedNavDefault = NAV_STRUCTURE.find((n) => n.key === selectedNavKey);
  const currentDropdownItems: NavDropdownSubItemConfig[] =
    (draftSettings.navDropdowns && draftSettings.navDropdowns[selectedNavKey]) ||
    selectedNavDefault?.children ||
    [];

  const setDropdownItemsForKey = (items: NavDropdownSubItemConfig[]) => {
    setDraftSettings((prev) => ({
      ...prev,
      navDropdowns: {
        ...(prev.navDropdowns || {}),
        [selectedNavKey]: items,
      },
    }));
  };

  return (
    <div className="space-y-6">
      {/* Draft vs Live Publish Control Bar */}
      <div className="bg-[#111111] border border-white/15 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E50920]">
            Complete Website CMS
          </p>
          <h2 className="font-display text-2xl uppercase text-white">
            Edit Website Content, Branding, Pages &amp; Menus
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={onDiscardDraftToLive}
            className="min-h-[44px] px-4 py-2 border border-white/20 hover:border-white text-[#C7C7C7] hover:text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset to Live</span>
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => onSaveDraft()}
            className="min-h-[44px] px-4 py-2 border border-white/25 hover:border-white text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5"
          >
            <Save className="w-4 h-4" />
            <span>Save Draft</span>
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => onPublishLive(`Published CMS update (${cmsTab})`)}
            className="min-h-[44px] px-5 py-2 bg-[#E50920] hover:bg-[#A80016] text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5"
          >
            <Send className="w-4 h-4" />
            <span>Publish Changes</span>
          </button>
        </div>
      </div>

      {/* CMS Page Selector Tabs */}
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'branding', label: 'Logo, Favicon & SEO' },
            { id: 'home-about', label: 'Homepage & About Us' },
            { id: 'franchise', label: 'Franchise Page' },
            { id: 'placement', label: 'Placement & Careers' },
            { id: 'policies', label: 'Policies' },
            { id: 'contact-footer', label: 'Contact, Maps & Footer' },
            { id: 'navigation', label: 'Menus & Dropdowns' },
          ] as { id: CmsSectionTab; label: string }[]
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setCmsTab(item.id)}
            className={`min-h-[44px] px-4 py-2 text-xs font-semibold uppercase tracking-wider border transition-colors whitespace-nowrap shrink-0 ${
              cmsTab === item.id
                ? 'bg-[#E50920] border-[#E50920] text-white'
                : 'bg-[#111111] border-white/15 text-[#C7C7C7] hover:text-white'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {/* 1. Branding, Logo, Favicon & SEO */}
      {cmsTab === 'branding' && (
        <div className="bg-[#111111] border border-white/15 p-6 space-y-6">
          <div className="flex items-center gap-2 border-b border-white/10 pb-3">
            <Globe className="w-5 h-5 text-[#E50920]" />
            <h3 className="font-display text-xl uppercase text-white">
              Website Identity &amp; SEO Settings
            </h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs uppercase text-[#C7C7C7] mb-1.5">Website Name</label>
              <input
                type="text"
                value={draftSettings.siteName || ''}
                onChange={(e) => setDraftSettings({ ...draftSettings, siteName: e.target.value })}
                className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#E50920] focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs uppercase text-[#C7C7C7] mb-1.5">SEO Browser Title</label>
              <input
                type="text"
                value={draftSettings.seoTitle || ''}
                onChange={(e) => setDraftSettings({ ...draftSettings, seoTitle: e.target.value })}
                className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#E50920] focus:outline-none"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs uppercase text-[#C7C7C7] mb-1.5">
                SEO Meta Description
              </label>
              <textarea
                rows={2}
                value={draftSettings.seoDescription || ''}
                onChange={(e) =>
                  setDraftSettings({ ...draftSettings, seoDescription: e.target.value })
                }
                className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#E50920] focus:outline-none"
              />
            </div>

            {/* Logo Upload */}
            <div className="space-y-2 border border-white/10 bg-[#080808] p-4">
              <label className="block text-xs uppercase text-[#C7C7C7]">
                Custom Website Logo (Leave blank for built-in Shield Emblem)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={draftSettings.logoUrl || ''}
                  onChange={(e) => setDraftSettings({ ...draftSettings, logoUrl: e.target.value })}
                  placeholder="/uploads/... or blank for default SVG"
                  className="flex-1 bg-[#111111] border border-white/15 px-3 py-2 text-xs text-white"
                />
                <label className="min-h-[38px] px-3 bg-[#E50920] hover:bg-[#A80016] text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingAsset === 'logoUrl' ? 'Uploading...' : 'Upload'}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="hidden"
                    onChange={(e) => handleAssetUpload('logoUrl', e.target.files?.[0])}
                  />
                </label>
              </div>
              {draftSettings.logoUrl && (
                <button
                  type="button"
                  onClick={() => setDraftSettings({ ...draftSettings, logoUrl: '' })}
                  className="text-xs text-[#E50920] hover:text-white underline"
                >
                  Revert to Default Brand Emblem
                </button>
              )}
            </div>

            {/* Favicon Upload */}
            <div className="space-y-2 border border-white/10 bg-[#080808] p-4">
              <label className="block text-xs uppercase text-[#C7C7C7]">
                Browser Favicon (.ICO or .PNG)
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={draftSettings.faviconUrl || ''}
                  onChange={(e) =>
                    setDraftSettings({ ...draftSettings, faviconUrl: e.target.value })
                  }
                  placeholder="/uploads/favicon.ico"
                  className="flex-1 bg-[#111111] border border-white/15 px-3 py-2 text-xs text-white"
                />
                <label className="min-h-[38px] px-3 bg-[#E50920] hover:bg-[#A80016] text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer shrink-0">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingAsset === 'faviconUrl' ? 'Uploading...' : 'Upload'}</span>
                  <input
                    type="file"
                    accept=".ico,image/png,image/x-icon,image/vnd.microsoft.icon"
                    className="hidden"
                    onChange={(e) => handleAssetUpload('faviconUrl', e.target.files?.[0])}
                  />
                </label>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 2. Homepage & About Us */}
      {cmsTab === 'home-about' && (
        <div className="bg-[#111111] border border-white/15 p-6 space-y-5">
          <h3 className="font-display text-xl uppercase text-white border-b border-white/10 pb-3">
            Homepage Banners &amp; About Us Content
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs uppercase text-[#C7C7C7] mb-1.5">
                Hero Headline
              </label>
              <input
                type="text"
                value={draftSettings.heroHeadline}
                onChange={(e) =>
                  setDraftSettings({ ...draftSettings, heroHeadline: e.target.value })
                }
                className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs uppercase text-[#C7C7C7] mb-1.5">
                Hero Subheading
              </label>
              <input
                type="text"
                value={draftSettings.heroSubheading}
                onChange={(e) =>
                  setDraftSettings({ ...draftSettings, heroSubheading: e.target.value })
                }
                className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs uppercase text-[#C7C7C7] mb-1.5">Tagline</label>
              <input
                type="text"
                value={draftSettings.heroTagline}
                onChange={(e) =>
                  setDraftSettings({ ...draftSettings, heroTagline: e.target.value })
                }
                className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs uppercase text-[#C7C7C7] mb-1.5">
                Hero Primary Button Label
              </label>
              <input
                type="text"
                value={draftSettings.heroPrimaryCtaText || ''}
                onChange={(e) =>
                  setDraftSettings({ ...draftSettings, heroPrimaryCtaText: e.target.value })
                }
                className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs uppercase text-[#C7C7C7] mb-1.5">
                Hero Secondary Button Label
              </label>
              <input
                type="text"
                value={draftSettings.heroSecondaryCtaText || ''}
                onChange={(e) =>
                  setDraftSettings({ ...draftSettings, heroSecondaryCtaText: e.target.value })
                }
                className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white"
              />
            </div>

            {/* Hero Banner Image */}
            <div className="space-y-2">
              <label className="block text-xs uppercase text-[#C7C7C7]">Hero Banner Image</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={draftSettings.heroImageUrl || ''}
                  onChange={(e) =>
                    setDraftSettings({ ...draftSettings, heroImageUrl: e.target.value })
                  }
                  className="flex-1 bg-[#080808] border border-white/15 px-3 py-2 text-xs text-white"
                />
                <label className="min-h-[38px] px-3 bg-[#E50920] text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingAsset === 'heroImageUrl' ? '...' : 'Upload'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => handleAssetUpload('heroImageUrl', e.target.files?.[0])}
                  />
                </label>
              </div>
            </div>

            {/* About Facility Image */}
            <div className="space-y-2">
              <label className="block text-xs uppercase text-[#C7C7C7]">
                About / Facility Image
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={draftSettings.aboutImageUrl || ''}
                  onChange={(e) =>
                    setDraftSettings({ ...draftSettings, aboutImageUrl: e.target.value })
                  }
                  className="flex-1 bg-[#080808] border border-white/15 px-3 py-2 text-xs text-white"
                />
                <label className="min-h-[38px] px-3 bg-[#E50920] text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" />
                  <span>{uploadingAsset === 'aboutImageUrl' ? '...' : 'Upload'}</span>
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={(e) => handleAssetUpload('aboutImageUrl', e.target.files?.[0])}
                  />
                </label>
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs uppercase text-[#C7C7C7] mb-1.5">Our Story</label>
              <textarea
                rows={3}
                value={draftSettings.aboutStory}
                onChange={(e) => setDraftSettings({ ...draftSettings, aboutStory: e.target.value })}
                className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs uppercase text-[#C7C7C7] mb-1.5">Our Mission</label>
              <textarea
                rows={3}
                value={draftSettings.mission}
                onChange={(e) => setDraftSettings({ ...draftSettings, mission: e.target.value })}
                className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs uppercase text-[#C7C7C7] mb-1.5">Our Vision</label>
              <textarea
                rows={3}
                value={draftSettings.vision}
                onChange={(e) => setDraftSettings({ ...draftSettings, vision: e.target.value })}
                className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs uppercase text-[#C7C7C7] mb-1.5">
                Why Choose Us (separate points with &middot;)
              </label>
              <textarea
                rows={3}
                value={draftSettings.whyChooseUs}
                onChange={(e) =>
                  setDraftSettings({ ...draftSettings, whyChooseUs: e.target.value })
                }
                className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs uppercase text-[#C7C7C7] mb-1.5">
                Facilities List (separate items with &middot;)
              </label>
              <textarea
                rows={3}
                value={draftSettings.facilities}
                onChange={(e) => setDraftSettings({ ...draftSettings, facilities: e.target.value })}
                className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
          </div>
        </div>
      )}

      {/* 3. Franchise Page */}
      {cmsTab === 'franchise' && (
        <div className="bg-[#111111] border border-white/15 p-6 space-y-5">
          <h3 className="font-display text-xl uppercase text-white border-b border-white/10 pb-3">
            Franchise Page Content
          </h3>
          <div>
            <label className="block text-xs uppercase text-[#C7C7C7] mb-1.5">
              Franchise Headline
            </label>
            <input
              type="text"
              value={draftSettings.franchiseHeadline || ''}
              onChange={(e) =>
                setDraftSettings({ ...draftSettings, franchiseHeadline: e.target.value })
              }
              className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs uppercase text-[#C7C7C7] mb-1.5">
              Franchise Introduction
            </label>
            <textarea
              rows={3}
              value={draftSettings.franchiseIntro || ''}
              onChange={(e) =>
                setDraftSettings({ ...draftSettings, franchiseIntro: e.target.value })
              }
              className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div className="space-y-3 pt-2">
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase font-semibold text-white">
                Franchise Highlight Cards ({franchiseBenefits.length})
              </p>
              <button
                type="button"
                onClick={() =>
                  setDraftSettings({
                    ...draftSettings,
                    franchiseBenefits: [
                      ...franchiseBenefits,
                      { id: `fran-${Date.now()}`, title: 'New Benefit', description: 'Details...' },
                    ],
                  })
                }
                className="px-3 py-1.5 bg-[#E50920] text-white text-xs font-semibold uppercase inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add Benefit
              </button>
            </div>
            {franchiseBenefits.map((b, idx) => (
              <div key={b.id || idx} className="bg-[#080808] border border-white/15 p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <input
                    type="text"
                    value={b.title}
                    onChange={(e) => {
                      const next = [...franchiseBenefits];
                      next[idx] = { ...b, title: e.target.value };
                      setDraftSettings({ ...draftSettings, franchiseBenefits: next });
                    }}
                    className="flex-1 bg-[#111111] border border-white/15 px-3 py-1.5 text-sm text-white"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setDraftSettings({
                        ...draftSettings,
                        franchiseBenefits: franchiseBenefits.filter((_, i) => i !== idx),
                      })
                    }
                    className="p-2 text-[#C7C7C7] hover:text-[#E50920]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={b.description}
                  onChange={(e) => {
                    const next = [...franchiseBenefits];
                    next[idx] = { ...b, description: e.target.value };
                    setDraftSettings({ ...draftSettings, franchiseBenefits: next });
                  }}
                  className="w-full bg-[#111111] border border-white/15 px-3 py-1.5 text-xs text-white"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Placement & Careers */}
      {cmsTab === 'placement' && (
        <div className="bg-[#111111] border border-white/15 p-6 space-y-5">
          <h3 className="font-display text-xl uppercase text-white border-b border-white/10 pb-3">
            Placement &amp; Recruitment Openings
          </h3>
          <div>
            <label className="block text-xs uppercase text-[#C7C7C7] mb-1.5">
              Placement Headline
            </label>
            <input
              type="text"
              value={draftSettings.placementHeadline || ''}
              onChange={(e) =>
                setDraftSettings({ ...draftSettings, placementHeadline: e.target.value })
              }
              className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <div>
            <label className="block text-xs uppercase text-[#C7C7C7] mb-1.5">Intro Copy</label>
            <textarea
              rows={2}
              value={draftSettings.placementIntro || ''}
              onChange={(e) =>
                setDraftSettings({ ...draftSettings, placementIntro: e.target.value })
              }
              className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white"
            />
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase font-semibold text-white">
                Job Openings ({jobOpenings.length})
              </p>
              <button
                type="button"
                onClick={() =>
                  setDraftSettings({
                    ...draftSettings,
                    jobOpenings: [
                      ...jobOpenings,
                      {
                        id: `job-${Date.now()}`,
                        title: 'New Role',
                        type: 'Full-Time · Coaching',
                        description: 'Role responsibilities...',
                        active: true,
                      },
                    ],
                  })
                }
                className="px-3 py-1.5 bg-[#E50920] text-white text-xs font-semibold uppercase inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add Position
              </button>
            </div>
            {jobOpenings.map((job, idx) => (
              <div key={job.id || idx} className="bg-[#080808] border border-white/15 p-4 space-y-2">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                  <input
                    type="text"
                    value={job.title}
                    onChange={(e) => {
                      const next = [...jobOpenings];
                      next[idx] = { ...job, title: e.target.value };
                      setDraftSettings({ ...draftSettings, jobOpenings: next });
                    }}
                    placeholder="Role Title"
                    className="sm:col-span-5 bg-[#111111] border border-white/15 px-3 py-1.5 text-sm text-white"
                  />
                  <input
                    type="text"
                    value={job.type}
                    onChange={(e) => {
                      const next = [...jobOpenings];
                      next[idx] = { ...job, type: e.target.value };
                      setDraftSettings({ ...draftSettings, jobOpenings: next });
                    }}
                    placeholder="Schedule / Zone"
                    className="sm:col-span-4 bg-[#111111] border border-white/15 px-3 py-1.5 text-sm text-white"
                  />
                  <label className="sm:col-span-2 flex items-center gap-1.5 text-xs text-white">
                    <input
                      type="checkbox"
                      checked={job.active !== false}
                      onChange={(e) => {
                        const next = [...jobOpenings];
                        next[idx] = { ...job, active: e.target.checked };
                        setDraftSettings({ ...draftSettings, jobOpenings: next });
                      }}
                    />
                    <span>Active</span>
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      setDraftSettings({
                        ...draftSettings,
                        jobOpenings: jobOpenings.filter((_, i) => i !== idx),
                      })
                    }
                    className="sm:col-span-1 p-2 text-[#C7C7C7] hover:text-[#E50920]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={job.description}
                  onChange={(e) => {
                    const next = [...jobOpenings];
                    next[idx] = { ...job, description: e.target.value };
                    setDraftSettings({ ...draftSettings, jobOpenings: next });
                  }}
                  className="w-full bg-[#111111] border border-white/15 px-3 py-1.5 text-xs text-white"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 5. Policies */}
      {cmsTab === 'policies' && (
        <div className="bg-[#111111] border border-white/15 p-6 space-y-6">
          <h3 className="font-display text-xl uppercase text-white border-b border-white/10 pb-3">
            Gym Legal &amp; Policy Documents
          </h3>
          {policies.map((docItem, pIdx) => (
            <div key={docItem.id} className="bg-[#080808] border border-white/15 p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs uppercase text-[#C7C7C7] mb-1">
                    Policy Title
                  </label>
                  <input
                    type="text"
                    value={docItem.title}
                    onChange={(e) => {
                      const next = [...policies];
                      next[pIdx] = { ...docItem, title: e.target.value };
                      setDraftSettings({ ...draftSettings, policies: next });
                    }}
                    className="w-full bg-[#111111] border border-white/15 px-3 py-2 text-sm text-white"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase text-[#C7C7C7] mb-1">
                    Effective Label
                  </label>
                  <input
                    type="text"
                    value={docItem.updated}
                    onChange={(e) => {
                      const next = [...policies];
                      next[pIdx] = { ...docItem, updated: e.target.value };
                      setDraftSettings({ ...draftSettings, policies: next });
                    }}
                    className="w-full bg-[#111111] border border-white/15 px-3 py-2 text-sm text-white"
                  />
                </div>
              </div>

              <div className="space-y-3">
                {docItem.sections.map((sec, sIdx) => (
                  <div key={sIdx} className="border-l-2 border-[#E50920] pl-3 space-y-2">
                    <input
                      type="text"
                      value={sec.heading}
                      onChange={(e) => {
                        const next = [...policies];
                        const nextSecs = [...docItem.sections];
                        nextSecs[sIdx] = { ...sec, heading: e.target.value };
                        next[pIdx] = { ...docItem, sections: nextSecs };
                        setDraftSettings({ ...draftSettings, policies: next });
                      }}
                      className="w-full bg-[#111111] border border-white/15 px-3 py-1.5 text-xs font-semibold text-white"
                    />
                    <textarea
                      rows={2}
                      value={sec.body}
                      onChange={(e) => {
                        const next = [...policies];
                        const nextSecs = [...docItem.sections];
                        nextSecs[sIdx] = { ...sec, body: e.target.value };
                        next[pIdx] = { ...docItem, sections: nextSecs };
                        setDraftSettings({ ...draftSettings, policies: next });
                      }}
                      className="w-full bg-[#111111] border border-white/15 px-3 py-1.5 text-xs text-[#C7C7C7]"
                    />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 6. Contact, Maps & Footer */}
      {cmsTab === 'contact-footer' && (
        <div className="bg-[#111111] border border-white/15 p-6 space-y-5">
          <h3 className="font-display text-xl uppercase text-white border-b border-white/10 pb-3">
            Contact Details, Google Maps Coordinates &amp; Footer
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs uppercase text-[#C7C7C7] mb-1.5">Phone Number</label>
              <input
                type="text"
                value={draftSettings.phone}
                onChange={(e) => setDraftSettings({ ...draftSettings, phone: e.target.value })}
                className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs uppercase text-[#C7C7C7] mb-1.5">
                WhatsApp Number
              </label>
              <input
                type="text"
                value={draftSettings.whatsapp}
                onChange={(e) => setDraftSettings({ ...draftSettings, whatsapp: e.target.value })}
                className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs uppercase text-[#C7C7C7] mb-1.5">Official Email</label>
              <input
                type="email"
                value={draftSettings.email}
                onChange={(e) => setDraftSettings({ ...draftSettings, email: e.target.value })}
                className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs uppercase text-[#C7C7C7] mb-1.5">
                Opening Hours
              </label>
              <input
                type="text"
                value={draftSettings.openingHours}
                onChange={(e) =>
                  setDraftSettings({ ...draftSettings, openingHours: e.target.value })
                }
                className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs uppercase text-[#C7C7C7] mb-1.5">
                Street Address
              </label>
              <input
                type="text"
                value={draftSettings.address}
                onChange={(e) => setDraftSettings({ ...draftSettings, address: e.target.value })}
                className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs uppercase text-[#C7C7C7] mb-1.5">Map Latitude</label>
              <input
                type="number"
                step="0.0001"
                value={draftSettings.mapLat}
                onChange={(e) =>
                  setDraftSettings({ ...draftSettings, mapLat: Number(e.target.value) })
                }
                className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs uppercase text-[#C7C7C7] mb-1.5">
                Map Longitude
              </label>
              <input
                type="number"
                step="0.0001"
                value={draftSettings.mapLng}
                onChange={(e) =>
                  setDraftSettings({ ...draftSettings, mapLng: Number(e.target.value) })
                }
                className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs uppercase text-[#C7C7C7] mb-1.5">Instagram URL</label>
              <input
                type="url"
                value={draftSettings.socialInstagram || ''}
                onChange={(e) =>
                  setDraftSettings({ ...draftSettings, socialInstagram: e.target.value })
                }
                className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs uppercase text-[#C7C7C7] mb-1.5">YouTube URL</label>
              <input
                type="url"
                value={draftSettings.socialYouTube || ''}
                onChange={(e) =>
                  setDraftSettings({ ...draftSettings, socialYouTube: e.target.value })
                }
                className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs uppercase text-[#C7C7C7] mb-1.5">Facebook URL</label>
              <input
                type="url"
                value={draftSettings.socialFacebook || ''}
                onChange={(e) =>
                  setDraftSettings({ ...draftSettings, socialFacebook: e.target.value })
                }
                className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div>
              <label className="block text-xs uppercase text-[#C7C7C7] mb-1.5">
                Copyright Text
              </label>
              <input
                type="text"
                value={draftSettings.copyrightText || ''}
                onChange={(e) =>
                  setDraftSettings({ ...draftSettings, copyrightText: e.target.value })
                }
                className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs uppercase text-[#C7C7C7] mb-1.5">
                Footer Summary Copy
              </label>
              <textarea
                rows={2}
                value={draftSettings.footerSummary || ''}
                onChange={(e) =>
                  setDraftSettings({ ...draftSettings, footerSummary: e.target.value })
                }
                className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white"
              />
            </div>
          </div>
        </div>
      )}

      {/* 7. Navigation Menus & Dropdowns */}
      {cmsTab === 'navigation' && (
        <div className="bg-[#111111] border border-white/15 p-6 space-y-6">
          <div>
            <h3 className="font-display text-xl uppercase text-white">
              Main Navigation Menu Labels (12 Slots)
            </h3>
            <p className="text-xs text-[#C7C7C7] mt-1">
              Edit top-level header navigation labels. Keep labels short to maintain clean desktop alignment.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mt-4">
              {DEFAULT_NAV_LABELS.map((defLabel, idx) => (
                <div key={defLabel}>
                  <label className="block text-[11px] uppercase text-[#C7C7C7] mb-1">
                    Slot {idx + 1}: {defLabel}
                  </label>
                  <input
                    type="text"
                    value={navLabels[idx] || defLabel}
                    onChange={(e) => {
                      const next = [...navLabels];
                      next[idx] = e.target.value;
                      setDraftSettings({ ...draftSettings, navConfig: next });
                    }}
                    className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-xs text-white uppercase"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="border-t border-white/10 pt-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="font-display text-lg uppercase text-white">
                  Dropdown Submenu Items
                </h4>
                <p className="text-xs text-[#C7C7C7]">
                  Select a navigation category to rename or reorganize its dropdown links.
                </p>
              </div>
              <select
                value={selectedNavKey}
                onChange={(e) => setSelectedNavKey(e.target.value)}
                className="bg-[#080808] border border-white/20 px-3.5 py-2 text-xs uppercase text-white"
              >
                {NAV_STRUCTURE.filter((n) => n.children && n.children.length > 0).map((n) => (
                  <option key={n.key} value={n.key}>
                    {n.defaultLabel}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              {currentDropdownItems.map((sub, idx) => (
                <div
                  key={`${selectedNavKey}-${idx}`}
                  className="grid grid-cols-1 sm:grid-cols-12 gap-2 bg-[#080808] border border-white/10 p-3 items-center"
                >
                  <input
                    type="text"
                    value={sub.label}
                    onChange={(e) => {
                      const next = [...currentDropdownItems];
                      next[idx] = { ...sub, label: e.target.value };
                      setDropdownItemsForKey(next);
                    }}
                    placeholder="Menu Label"
                    className="sm:col-span-3 bg-[#111111] border border-white/15 px-2.5 py-1.5 text-xs text-white"
                  />
                  <input
                    type="text"
                    value={sub.desc || ''}
                    onChange={(e) => {
                      const next = [...currentDropdownItems];
                      next[idx] = { ...sub, desc: e.target.value };
                      setDropdownItemsForKey(next);
                    }}
                    placeholder="Short Description"
                    className="sm:col-span-4 bg-[#111111] border border-white/15 px-2.5 py-1.5 text-xs text-white"
                  />
                  <select
                    value={sub.route}
                    onChange={(e) => {
                      const next = [...currentDropdownItems];
                      next[idx] = { ...sub, route: e.target.value as PageRoute };
                      setDropdownItemsForKey(next);
                    }}
                    className="sm:col-span-2 bg-[#111111] border border-white/15 px-2 py-1.5 text-xs text-white"
                  >
                    <option value="about">About</option>
                    <option value="courses">Courses</option>
                    <option value="plans">Plans</option>
                    <option value="student-zone">Student Zone</option>
                    <option value="download">Downloads</option>
                    <option value="franchise">Franchise</option>
                    <option value="placement">Placement</option>
                    <option value="policy">Policy</option>
                    <option value="blog">Blog</option>
                    <option value="gallery">Gallery</option>
                    <option value="login">Login</option>
                    <option value="contact">Contact</option>
                  </select>
                  <input
                    type="text"
                    value={sub.anchor || ''}
                    onChange={(e) => {
                      const next = [...currentDropdownItems];
                      next[idx] = { ...sub, anchor: e.target.value };
                      setDropdownItemsForKey(next);
                    }}
                    placeholder="Anchor / Filter"
                    className="sm:col-span-2 bg-[#111111] border border-white/15 px-2.5 py-1.5 text-xs text-white"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setDropdownItemsForKey(currentDropdownItems.filter((_, i) => i !== idx))
                    }
                    className="sm:col-span-1 p-1.5 text-[#C7C7C7] hover:text-[#E50920]"
                    aria-label="Delete dropdown link"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={() =>
                  setDropdownItemsForKey([
                    ...currentDropdownItems,
                    {
                      label: 'New Link',
                      desc: 'Short summary',
                      route: selectedNavDefault?.route || 'home',
                      anchor: '',
                    },
                  ])
                }
                className="px-3.5 py-2 border border-white/25 hover:border-white text-xs font-semibold uppercase tracking-wider text-white inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5 text-[#E50920]" />
                <span>Add Dropdown Link</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
