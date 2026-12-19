import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Eye,
  EyeOff,
  GripVertical,
  History,
  Monitor,
  Plus,
  RotateCcw,
  Save,
  Send,
  Smartphone,
  Tablet,
  Trash2,
  Upload,
} from 'lucide-react';
import { DEFAULT_HOME_SECTIONS } from '../../data/defaultContent';
import { CmsRevision, HomeSection, HomeSectionType, PageRoute, SiteSettings } from '../../types';
import { HomePage } from '../../pages/HomePage';
import { uploadFileToServer } from '../../utils/uploadHelper';
import { AdminConfirmModal } from './AdminConfirmModal';

interface AdminVisualEditorTabProps {
  draftSettings: SiteSettings;
  setDraftSettings: React.Dispatch<React.SetStateAction<SiteSettings>>;
  revisions: CmsRevision[];
  onSaveDraft: () => Promise<void>;
  onPublishLive: (summary: string) => Promise<void>;
  onRestoreRevision: (rev: CmsRevision) => Promise<void>;
  busy: boolean;
  setErrorMsg: (msg: string) => void;
  setNotice: (msg: string) => void;
}

const ROUTE_OPTIONS: { value: PageRoute; label: string }[] = [
  { value: 'plans', label: 'Membership Plans' },
  { value: 'about', label: 'About Us' },
  { value: 'courses', label: 'Fitness Courses' },
  { value: 'contact', label: 'Contact Us' },
  { value: 'download', label: 'Downloads' },
  { value: 'franchise', label: 'Franchise' },
  { value: 'placement', label: 'Placement & Careers' },
  { value: 'gallery', label: 'Gallery' },
  { value: 'blog', label: 'Blog' },
];

export const AdminVisualEditorTab: React.FC<AdminVisualEditorTabProps> = ({
  draftSettings,
  setDraftSettings,
  revisions,
  onSaveDraft,
  onPublishLive,
  onRestoreRevision,
  busy,
  setErrorMsg,
  setNotice,
}) => {
  const sections: HomeSection[] =
    draftSettings.homeSections && draftSettings.homeSections.length > 0
      ? draftSettings.homeSections
      : DEFAULT_HOME_SECTIONS;

  const [selectedId, setSelectedId] = useState<string>(sections[0]?.id || 'sec-hero');
  const [viewport, setViewport] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [showRevisions, setShowRevisions] = useState(false);
  const [uploadingField, setUploadingField] = useState<'imageUrl' | 'backgroundImageUrl' | null>(null);

  const [removeTarget, setRemoveTarget] = useState<HomeSection | null>(null);
  const [restoreTarget, setRestoreTarget] = useState<CmsRevision | null>(null);

  const selectedSection = sections.find((s) => s.id === selectedId) || sections[0];

  const updateSections = (next: HomeSection[]) => {
    setDraftSettings((prev) => ({
      ...prev,
      homeSections: next,
    }));
  };

  const updateSelectedField = (patch: Partial<HomeSection>) => {
    if (!selectedSection) return;
    const next = sections.map((s) => (s.id === selectedSection.id ? { ...s, ...patch } : s));
    setDraftSettings((prev) => {
      const updated: SiteSettings = { ...prev, homeSections: next };
      // Keep core top-level hero/about fields synced when editing built-in hero/facility blocks
      if (selectedSection.type === 'hero') {
        if (patch.heading !== undefined) updated.heroHeadline = patch.heading;
        if (patch.subheading !== undefined) updated.heroSubheading = patch.subheading;
        if (patch.eyebrow !== undefined) updated.heroTagline = patch.eyebrow;
        if (patch.buttonText !== undefined) updated.heroPrimaryCtaText = patch.buttonText;
        if (patch.secondaryButtonText !== undefined)
          updated.heroSecondaryCtaText = patch.secondaryButtonText;
        if (patch.backgroundImageUrl !== undefined)
          updated.heroImageUrl = patch.backgroundImageUrl;
      } else if (selectedSection.type === 'facility') {
        if (patch.imageUrl !== undefined) updated.aboutImageUrl = patch.imageUrl;
      }
      return updated;
    });
  };

  const moveSection = (fromIndex: number, toIndex: number) => {
    if (toIndex < 0 || toIndex >= sections.length || fromIndex === toIndex) return;
    const clone = [...sections];
    const [moved] = clone.splice(fromIndex, 1);
    clone.splice(toIndex, 0, moved);
    updateSections(clone);
  };

  const addNewSection = (type: HomeSectionType) => {
    const newId = `sec-${type}-${Date.now()}`;
    const newSec: HomeSection =
      type === 'custom_banner'
        ? {
            id: newId,
            type: 'custom_banner',
            visible: true,
            eyebrow: 'Featured Spotlight',
            heading: 'Strength & Transformation Camp',
            subheading: 'Limited seats open for morning & evening batches',
            body: 'Train alongside certified coaches with customized macro guidance, weekly lift checks, and full gym access.',
            buttonText: 'Reserve Your Spot',
            buttonRoute: 'contact',
            secondaryButtonText: 'View Plans',
            secondaryButtonRoute: 'plans',
          }
        : {
            id: newId,
            type,
            visible: true,
            eyebrow: 'Featured Section',
            heading: type.toUpperCase(),
          };
    const next = [...sections, newSec];
    updateSections(next);
    setSelectedId(newId);
    setNotice('Added new section to draft. Edit content and Save Draft or Publish.');
  };

  const handleUploadSectionAsset = async (
    field: 'imageUrl' | 'backgroundImageUrl',
    file: File | undefined
  ) => {
    if (!file) return;
    setUploadingField(field);
    setErrorMsg('');
    try {
      const res = await uploadFileToServer(file);
      updateSelectedField({ [field]: res.url });
      setNotice(`Uploaded ${res.originalName} into section.`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Section image upload failed.');
    } finally {
      setUploadingField(null);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Toolbar */}
      <div className="bg-[#111111] border border-white/15 p-4 sm:p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E50920]">
            Visual Website Builder
          </p>
          <h2 className="font-display text-2xl uppercase text-white">
            Drag, Edit &amp; Publish Homepage Layout
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={busy}
            onClick={() => setShowRevisions((v) => !v)}
            className="min-h-[44px] px-4 py-2 border border-white/25 hover:border-white text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2"
          >
            <History className="w-4 h-4 text-[#E50920]" />
            <span>Versions ({revisions.length})</span>
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => onSaveDraft()}
            className="min-h-[44px] px-4 py-2 border border-white/25 hover:border-white text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2"
          >
            <Save className="w-4 h-4" />
            <span>Save Draft</span>
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => onPublishLive('Published Visual Website Editor homepage layout')}
            className="min-h-[44px] px-5 py-2 bg-[#E50920] hover:bg-[#A80016] text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2"
          >
            <Send className="w-4 h-4" />
            <span>Publish Changes</span>
          </button>
        </div>
      </div>

      {/* Restore Previous Versions Drawer */}
      {showRevisions && (
        <div className="bg-[#111111] border border-[#E50920]/50 p-5 space-y-4">
          <div className="flex items-center justify-between border-b border-white/10 pb-3">
            <h3 className="font-display text-lg uppercase text-white">
              Published Version History (Restore Previous Version)
            </h3>
            <button
              type="button"
              onClick={() => setShowRevisions(false)}
              className="text-xs uppercase text-[#C7C7C7] hover:text-white"
            >
              Close
            </button>
          </div>
          {revisions.length === 0 ? (
            <p className="text-sm text-[#C7C7C7]">
              No version snapshots saved yet. Every time you click &ldquo;Publish Changes&rdquo;, a
              restorable snapshot is automatically created here.
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {revisions.map((rev) => (
                <div
                  key={rev.id}
                  className="bg-[#080808] border border-white/15 p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1">
                    <p className="text-xs font-semibold text-[#E50920] uppercase">
                      {rev.versionLabel}
                    </p>
                    <p className="text-sm text-white">{rev.summary}</p>
                    <p className="text-xs text-[#C7C7C7]">By {rev.publishedBy}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setRestoreTarget(rev)}
                    className="min-h-[40px] px-3 py-2 border border-white/25 hover:bg-[#E50920] hover:border-[#E50920] text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-1.5"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Restore to Draft</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Split Workspace: Left Section Controls + Inspector | Right Live Preview */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left: Section Ordering + Property Editor */}
        <div className="xl:col-span-5 space-y-6">
          <div className="bg-[#111111] border border-white/15 p-5 space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-3">
              <h3 className="font-display text-lg uppercase text-white">
                Page Sections (Drag to Reorder)
              </h3>
              <button
                type="button"
                onClick={() => addNewSection('custom_banner')}
                className="min-h-[36px] px-3 py-1.5 bg-[#E50920] hover:bg-[#A80016] text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-1.5"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Section</span>
              </button>
            </div>

            <div className="space-y-2">
              {sections.map((sec, idx) => {
                const isSelected = selectedSection?.id === sec.id;
                return (
                  <div
                    key={sec.id}
                    draggable
                    onDragStart={() => setDragIndex(idx)}
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={() => {
                      if (dragIndex !== null) moveSection(dragIndex, idx);
                      setDragIndex(null);
                    }}
                    className={`border p-3 flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                      isSelected
                        ? 'bg-[#181818] border-[#E50920]'
                        : 'bg-[#080808] border-white/10 hover:border-white/30'
                    }`}
                    onClick={() => setSelectedId(sec.id)}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <GripVertical className="w-4 h-4 text-[#C7C7C7] shrink-0 cursor-grab" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold uppercase text-white truncate">
                          {sec.heading || sec.type}
                        </p>
                        <p className="text-[11px] text-[#C7C7C7] uppercase">
                          Type: {sec.type} {sec.visible === false ? '(Hidden)' : ''}
                        </p>
                      </div>
                    </div>

                    <div
                      className="flex items-center gap-1 shrink-0"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveSection(idx, idx - 1)}
                        aria-label="Move section up"
                        className="p-1.5 text-[#C7C7C7] hover:text-white disabled:opacity-30"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === sections.length - 1}
                        onClick={() => moveSection(idx, idx + 1)}
                        aria-label="Move section down"
                        className="p-1.5 text-[#C7C7C7] hover:text-white disabled:opacity-30"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          updateSections(
                            sections.map((s) =>
                              s.id === sec.id ? { ...s, visible: s.visible === false } : s
                            )
                          )
                        }
                        aria-label={sec.visible === false ? 'Show section' : 'Hide section'}
                        className="p-1.5 text-[#C7C7C7] hover:text-white"
                      >
                        {sec.visible === false ? (
                          <EyeOff className="w-3.5 h-3.5 text-[#E50920]" />
                        ) : (
                          <Eye className="w-3.5 h-3.5 text-white" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => setRemoveTarget(sec)}
                        aria-label="Remove section"
                        className="p-1.5 text-[#C7C7C7] hover:text-[#E50920]"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Selected Section Inspector */}
          {selectedSection && (
            <div className="bg-[#111111] border border-white/15 p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <h3 className="font-display text-lg uppercase text-white">
                  Edit Section: {selectedSection.type}
                </h3>
                <span className="text-[11px] uppercase font-semibold text-[#E50920]">
                  {selectedSection.visible === false ? 'Hidden' : 'Visible'}
                </span>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs uppercase text-[#C7C7C7] mb-1">
                    Eyebrow / Tagline
                  </label>
                  <input
                    type="text"
                    value={selectedSection.eyebrow || ''}
                    onChange={(e) => updateSelectedField({ eyebrow: e.target.value })}
                    className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-sm text-white focus:border-[#E50920] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase text-[#C7C7C7] mb-1">
                    Section Heading
                  </label>
                  <input
                    type="text"
                    value={selectedSection.heading || ''}
                    onChange={(e) => updateSelectedField({ heading: e.target.value })}
                    className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-sm text-white focus:border-[#E50920] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase text-[#C7C7C7] mb-1">Subheading</label>
                  <input
                    type="text"
                    value={selectedSection.subheading || ''}
                    onChange={(e) => updateSelectedField({ subheading: e.target.value })}
                    className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-sm text-white focus:border-[#E50920] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase text-[#C7C7C7] mb-1">Body Copy</label>
                  <textarea
                    rows={3}
                    value={selectedSection.body || ''}
                    onChange={(e) => updateSelectedField({ body: e.target.value })}
                    className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-sm text-white focus:border-[#E50920] focus:outline-none"
                  />
                </div>

                {/* Primary & Secondary Buttons */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="block text-xs uppercase text-[#C7C7C7] mb-1">
                      Primary Button Text
                    </label>
                    <input
                      type="text"
                      value={selectedSection.buttonText || ''}
                      onChange={(e) => updateSelectedField({ buttonText: e.target.value })}
                      className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-sm text-white focus:border-[#E50920] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase text-[#C7C7C7] mb-1">
                      Primary Button Link
                    </label>
                    <select
                      value={selectedSection.buttonRoute || 'plans'}
                      onChange={(e) =>
                        updateSelectedField({ buttonRoute: e.target.value as PageRoute })
                      }
                      className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-sm text-white focus:border-[#E50920] focus:outline-none"
                    >
                      {ROUTE_OPTIONS.map((r) => (
                        <option key={r.value} value={r.value}>
                          {r.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs uppercase text-[#C7C7C7] mb-1">
                      Secondary Button Text
                    </label>
                    <input
                      type="text"
                      value={selectedSection.secondaryButtonText || ''}
                      onChange={(e) =>
                        updateSelectedField({ secondaryButtonText: e.target.value })
                      }
                      className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-sm text-white focus:border-[#E50920] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs uppercase text-[#C7C7C7] mb-1">
                      Secondary Link
                    </label>
                    <select
                      value={selectedSection.secondaryButtonRoute || 'about'}
                      onChange={(e) =>
                        updateSelectedField({
                          secondaryButtonRoute: e.target.value as PageRoute,
                        })
                      }
                      className="w-full bg-[#080808] border border-white/15 px-3 py-2 text-sm text-white focus:border-[#E50920] focus:outline-none"
                    >
                      {ROUTE_OPTIONS.map((r) => (
                        <option key={r.value} value={r.value}>
                          {r.label}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Image & Background Image */}
                <div className="space-y-2 pt-2 border-t border-white/10">
                  <label className="block text-xs uppercase text-[#C7C7C7]">
                    Background Image URL / Upload
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={selectedSection.backgroundImageUrl || ''}
                      onChange={(e) =>
                        updateSelectedField({ backgroundImageUrl: e.target.value })
                      }
                      placeholder="/uploads/... or /src/assets/..."
                      className="flex-1 bg-[#080808] border border-white/15 px-3 py-2 text-xs text-white focus:border-[#E50920] focus:outline-none"
                    />
                    <label className="min-h-[38px] px-3 bg-[#181818] border border-white/25 hover:border-white text-xs text-white font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer shrink-0">
                      <Upload className="w-3.5 h-3.5 text-[#E50920]" />
                      <span>
                        {uploadingField === 'backgroundImageUrl' ? 'Uploading...' : 'Upload'}
                      </span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) =>
                          handleUploadSectionAsset('backgroundImageUrl', e.target.files?.[0])
                        }
                      />
                    </label>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="block text-xs uppercase text-[#C7C7C7]">
                    Feature Image URL / Upload
                  </label>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={selectedSection.imageUrl || ''}
                      onChange={(e) => updateSelectedField({ imageUrl: e.target.value })}
                      placeholder="/uploads/... or /src/assets/..."
                      className="flex-1 bg-[#080808] border border-white/15 px-3 py-2 text-xs text-white focus:border-[#E50920] focus:outline-none"
                    />
                    <label className="min-h-[38px] px-3 bg-[#181818] border border-white/25 hover:border-white text-xs text-white font-semibold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer shrink-0">
                      <Upload className="w-3.5 h-3.5 text-[#E50920]" />
                      <span>{uploadingField === 'imageUrl' ? 'Uploading...' : 'Upload'}</span>
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        className="hidden"
                        onChange={(e) => handleUploadSectionAsset('imageUrl', e.target.files?.[0])}
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right: Live Preview Pane */}
        <div className="xl:col-span-7 bg-[#111111] border border-white/15 p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-3">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-[#E50920]" />
              <span className="text-xs font-semibold uppercase tracking-wider text-white">
                Live Draft Preview (Unpublished until you click Publish)
              </span>
            </div>

            <div className="flex items-center gap-1 border border-white/15 bg-[#080808] p-1">
              <button
                type="button"
                onClick={() => setViewport('desktop')}
                className={`px-2.5 py-1 text-xs uppercase inline-flex items-center gap-1 ${
                  viewport === 'desktop' ? 'bg-[#E50920] text-white' : 'text-[#C7C7C7]'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                <span>Desktop</span>
              </button>
              <button
                type="button"
                onClick={() => setViewport('tablet')}
                className={`px-2.5 py-1 text-xs uppercase inline-flex items-center gap-1 ${
                  viewport === 'tablet' ? 'bg-[#E50920] text-white' : 'text-[#C7C7C7]'
                }`}
              >
                <Tablet className="w-3.5 h-3.5" />
                <span>Tablet</span>
              </button>
              <button
                type="button"
                onClick={() => setViewport('mobile')}
                className={`px-2.5 py-1 text-xs uppercase inline-flex items-center gap-1 ${
                  viewport === 'mobile' ? 'bg-[#E50920] text-white' : 'text-[#C7C7C7]'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                <span>Mobile</span>
              </button>
            </div>
          </div>

          <div className="bg-[#080808] border border-white/10 overflow-auto max-h-[820px] p-2 flex justify-center">
            <div
              className={`border border-white/15 overflow-hidden transition-all ${
                viewport === 'mobile'
                  ? 'w-[375px]'
                  : viewport === 'tablet'
                  ? 'w-[768px]'
                  : 'w-full'
              }`}
            >
              <HomePage previewSettings={draftSettings} previewMode />
            </div>
          </div>
        </div>
      </div>

      {/* Confirmations */}
      <AdminConfirmModal
        open={Boolean(removeTarget)}
        title="Remove Page Section?"
        message={`Remove section "${removeTarget?.heading || removeTarget?.type}" from your draft layout? You can still undo by reloading live settings or restoring a previous version.`}
        confirmLabel="Remove Section"
        onCancel={() => setRemoveTarget(null)}
        onConfirm={() => {
          if (!removeTarget) return;
          const next = sections.filter((s) => s.id !== removeTarget.id);
          updateSections(next);
          if (selectedId === removeTarget.id && next[0]) setSelectedId(next[0].id);
          setRemoveTarget(null);
          setNotice('Section removed from draft.');
        }}
      />

      <AdminConfirmModal
        open={Boolean(restoreTarget)}
        title="Restore Previous Version?"
        message={`Load "${restoreTarget?.versionLabel}" into your Draft and publish immediately to live site?`}
        confirmLabel="Restore & Publish"
        danger={false}
        busy={busy}
        onCancel={() => setRestoreTarget(null)}
        onConfirm={async () => {
          if (!restoreTarget) return;
          await onRestoreRevision(restoreTarget);
          setRestoreTarget(null);
          setShowRevisions(false);
        }}
      />
    </div>
  );
};
