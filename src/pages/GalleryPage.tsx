import React, { useEffect, useMemo, useState } from 'react';
import { Film, Play, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEFAULT_GALLERY_CATEGORIES } from '../data/defaultContent';
import { GalleryItem } from '../types';
import { MediaImage } from '../components/MediaImage';

export const GalleryPage: React.FC = () => {
  const { gallery, siteSettings, subAnchor } = useApp();
  const [category, setCategory] = useState<string>('All');
  const [mediaFilter, setMediaFilter] = useState<'all' | 'image' | 'video'>('all');
  const [previewItem, setPreviewItem] = useState<GalleryItem | null>(null);

  const categories = useMemo(() => {
    const base =
      siteSettings.galleryCategories && siteSettings.galleryCategories.length > 0
        ? siteSettings.galleryCategories
        : DEFAULT_GALLERY_CATEGORIES;
    const itemCats = gallery.map((g) => g.category).filter(Boolean);
    return ['All', ...Array.from(new Set([...base, ...itemCats]))];
  }, [gallery, siteSettings.galleryCategories]);

  useEffect(() => {
    if (subAnchor === 'videos') {
      setMediaFilter('video');
      setCategory('All');
    } else if (subAnchor && categories.includes(subAnchor)) {
      setCategory(subAnchor);
      setMediaFilter('all');
    }
  }, [subAnchor, categories]);

  const items = gallery.filter((item) => {
    const catOk = category === 'All' || item.category === category;
    const typeOk = mediaFilter === 'all' || item.mediaType === mediaFilter;
    return catOk && typeOk;
  });

  return (
    <div className="bg-[#080808] text-white">
      <section className="border-b border-white/10 bg-[#111111]">
        <div className="max-w-[1200px] min-[1440px]:max-w-[1440px] mx-auto px-4 sm:px-6 min-[1440px]:px-8 py-12 sm:py-16">
          <p className="text-xs font-semibold tracking-[0.24em] text-[#E50920] uppercase mb-3">
            Visual Showcase
          </p>
          <h1 className="font-display text-3xl sm:text-5xl min-[1440px]:text-6xl uppercase tracking-tight text-white">
            Gym Photos &amp; Workout Videos
          </h1>
          <p className="text-sm sm:text-base text-[#C7C7C7] mt-4 max-w-2xl leading-relaxed">
            Inside {siteSettings.siteName || 'DHANBAD GYM – WORLD CLASS'}: equipment zones, intense
            training sessions, events, and transformations.
          </p>

          <div className="mt-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {categories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`min-h-[44px] px-3.5 py-2 text-xs font-semibold uppercase tracking-wider border transition-colors whitespace-nowrap shrink-0 ${
                    category === cat
                      ? 'bg-[#E50920] border-[#E50920] text-white'
                      : 'bg-[#080808] border-white/15 text-[#C7C7C7] hover:text-white'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-1 border border-white/15 bg-[#080808] p-1 self-start">
              {(['all', 'image', 'video'] as const).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setMediaFilter(t)}
                  className={`min-h-[40px] px-3 py-1.5 text-xs font-semibold uppercase tracking-wider transition-colors whitespace-nowrap shrink-0 ${
                    mediaFilter === t ? 'bg-[#E50920] text-white' : 'text-[#C7C7C7] hover:text-white'
                  }`}
                >
                  {t === 'all' ? 'All Media' : t === 'image' ? 'Photos' : 'Videos'}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-[1200px] min-[1440px]:max-w-[1440px] mx-auto px-4 sm:px-6 min-[1440px]:px-8 py-12 sm:py-16">
        {items.length === 0 ? (
          <div className="bg-[#111111] border border-white/10 p-10 text-center">
            <p className="text-sm text-[#C7C7C7]">
              No gallery items found for this selection. Admins can upload new photos and videos in
              the Admin Dashboard.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 min-[1440px]:grid-cols-4 gap-6">
            {items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setPreviewItem(item)}
                className="text-left bg-[#111111] border border-white/10 hover:border-white/30 transition-colors group overflow-hidden"
              >
                <div className="aspect-[4/3] bg-[#080808] relative overflow-hidden border-b border-white/10">
                  {item.mediaType === 'video' ? (
                    <div className="w-full h-full flex flex-col items-center justify-center bg-[#080808]">
                      <Film className="w-10 h-10 text-[#E50920] mb-2" />
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-white">
                        <Play className="w-3.5 h-3.5" /> Play Workout Video
                      </span>
                    </div>
                  ) : (
                    <MediaImage
                      src={item.mediaUrl}
                      alt={item.title}
                      fallbackTitle={item.title}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />
                  )}
                </div>
                <div className="p-5 space-y-1.5">
                  <p className="text-xs text-[#C7C7C7]">
                    {item.category} · {item.mediaType === 'video' ? 'Video' : 'Photo'}
                  </p>
                  <h2 className="font-display text-lg uppercase text-white">{item.title}</h2>
                  {item.caption && (
                    <p className="text-xs text-[#C7C7C7] line-clamp-2">{item.caption}</p>
                  )}
                </div>
              </button>
            ))}
          </div>
        )}
      </section>

      {previewItem && (
        <div
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-[#111111] border border-white/20 max-w-4xl w-full p-5 sm:p-6 relative">
            <button
              type="button"
              onClick={() => setPreviewItem(null)}
              aria-label="Close preview"
              className="absolute top-3 right-3 min-h-[44px] min-w-[44px] flex items-center justify-center text-[#C7C7C7] hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
            <p className="text-xs text-[#C7C7C7] mb-1">
              {previewItem.category} · {previewItem.mediaType.toUpperCase()}
            </p>
            <h3 className="font-display text-2xl uppercase text-white mb-4">
              {previewItem.title}
            </h3>
            <div className="bg-[#080808] border border-white/10 overflow-hidden">
              {previewItem.mediaType === 'video' ? (
                <video
                  src={previewItem.mediaUrl}
                  controls
                  autoPlay
                  className="w-full max-h-[65vh]"
                />
              ) : (
                <MediaImage
                  src={previewItem.mediaUrl}
                  alt={previewItem.title}
                  className="w-full max-h-[65vh] object-contain mx-auto"
                />
              )}
            </div>
            {previewItem.caption && (
              <p className="text-sm text-[#C7C7C7] mt-4">{previewItem.caption}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
