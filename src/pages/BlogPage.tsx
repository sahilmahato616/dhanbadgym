import React, { useEffect, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BlogPost } from '../types';
import { MediaImage } from '../components/MediaImage';

const BLOG_CATEGORIES = [
  'All',
  'Fitness Tips',
  'Workout Techniques',
  'Nutrition',
  'Healthy Lifestyle',
  'Bodybuilding',
] as const;

export const BlogPage: React.FC = () => {
  const { blogPosts, subAnchor } = useApp();
  const [category, setCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activePost, setActivePost] = useState<BlogPost | null>(null);

  useEffect(() => {
    if (subAnchor && BLOG_CATEGORIES.includes(subAnchor as (typeof BLOG_CATEGORIES)[number])) {
      setCategory(subAnchor);
    }
  }, [subAnchor]);

  const publishedPosts = blogPosts.filter((p) => p.published);
  const filteredPosts = publishedPosts.filter((post) => {
    const matchesCategory = category === 'All' || post.category === category;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      post.title.toLowerCase().includes(q) ||
      post.excerpt.toLowerCase().includes(q) ||
      post.content.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="bg-[#080808] text-white">
      <section className="border-b border-white/10 bg-[#111111]">
        <div className="max-w-[1200px] min-[1440px]:max-w-[1440px] mx-auto px-4 sm:px-6 min-[1440px]:px-8 py-12 sm:py-16">
          <p className="text-xs font-semibold tracking-[0.24em] text-[#E50920] uppercase mb-3">
            Journal &amp; Guides
          </p>
          <h1 className="font-display text-3xl sm:text-5xl min-[1440px]:text-6xl uppercase tracking-tight text-white">
            DHANBAD GYM Blog
          </h1>
          <p className="text-sm sm:text-base text-[#C7C7C7] mt-4 max-w-2xl leading-relaxed">
            Evidence-based fitness tips, compound lifting mechanics, nutrition architecture, and
            bodybuilding articles authored by our coaching staff.
          </p>

          <div className="mt-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="flex flex-wrap gap-2">
              {BLOG_CATEGORIES.map((cat) => (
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

            <div className="relative w-full lg:w-72">
              <Search className="w-4 h-4 text-[#C7C7C7] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search articles..."
                aria-label="Search blog articles"
                className="w-full min-h-[44px] bg-[#080808] border border-white/15 pl-10 pr-4 py-2 text-sm text-white focus:border-[#E50920] focus:outline-none"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="max-w-[1200px] min-[1440px]:max-w-[1440px] mx-auto px-4 sm:px-6 min-[1440px]:px-8 py-12 sm:py-16">
        {filteredPosts.length === 0 ? (
          <div className="bg-[#111111] border border-white/10 p-10 text-center">
            <p className="text-sm text-[#C7C7C7]">No articles match your current filter.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredPosts.map((post) => (
              <article
                key={post.id}
                className="bg-[#111111] border border-white/10 flex flex-col justify-between"
              >
                <div>
                  <div className="aspect-[4/3] overflow-hidden border-b border-white/10 bg-[#080808]">
                    <MediaImage
                      src={post.coverImage}
                      alt={post.title}
                      fallbackTitle={post.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="p-6 space-y-3">
                    <p className="text-xs text-[#C7C7C7]">
                      {post.category} · {post.readTime || '4 min read'}
                    </p>
                    <h2 className="font-display text-xl uppercase text-white leading-snug">
                      {post.title}
                    </h2>
                    <p className="text-sm text-[#C7C7C7] leading-relaxed">{post.excerpt}</p>
                  </div>
                </div>
                <div className="px-6 pb-6 pt-2">
                  <button
                    type="button"
                    onClick={() => setActivePost(post)}
                    className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-white hover:text-[#E50920] transition-colors"
                  >
                    <span>Read Full Article</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {activePost && (
        <div
          className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="blog-modal-title"
        >
          <div className="bg-[#111111] border border-white/20 max-w-2xl w-full max-h-[88vh] overflow-y-auto p-6 sm:p-8 relative">
            <button
              type="button"
              onClick={() => setActivePost(null)}
              aria-label="Close article"
              className="absolute top-3 right-3 min-h-[44px] min-w-[44px] flex items-center justify-center text-[#C7C7C7] hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <p className="text-xs text-[#C7C7C7] mb-2">
              {activePost.category} · {activePost.authorName} · {activePost.readTime || '4 min read'}
            </p>
            <h2 id="blog-modal-title" className="font-display text-3xl uppercase text-white mb-6">
              {activePost.title}
            </h2>
            {activePost.coverImage && (
              <div className="aspect-[16/9] overflow-hidden border border-white/10 mb-6">
                <MediaImage
                  src={activePost.coverImage}
                  alt={activePost.title}
                  className="w-full h-full object-cover"
                />
              </div>
            )}
            <div className="space-y-4 text-sm sm:text-base text-[#C7C7C7] leading-relaxed whitespace-pre-line">
              {activePost.content}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
