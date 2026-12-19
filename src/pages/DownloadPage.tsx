import React, { useEffect, useState } from 'react';
import { Download, FileText, Lock } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DownloadDocument } from '../types';
import { triggerTextDownload } from '../utils/uploadHelper';

const DOC_CATEGORIES = [
  'All',
  'Membership Form',
  'Workout Plan',
  'Diet Chart',
  'Fitness Guide',
  'Gym Document',
] as const;

export const DownloadPage: React.FC = () => {
  const { downloads, user, navigate, subAnchor } = useApp();
  const [filter, setFilter] = useState<string>('All');

  useEffect(() => {
    if (subAnchor && DOC_CATEGORIES.includes(subAnchor as (typeof DOC_CATEGORIES)[number])) {
      setFilter(subAnchor);
    }
  }, [subAnchor]);

  const filteredDocs =
    filter === 'All' ? downloads : downloads.filter((d) => d.category === filter);

  const handleDownload = (docItem: DownloadDocument & { templateBody?: string }) => {
    if (docItem.membersOnly && !user) {
      navigate('login', 'member');
      return;
    }
    if (docItem.templateBody) {
      triggerTextDownload(docItem.fileName, docItem.templateBody);
      return;
    }
    const a = document.createElement('a');
    a.href = docItem.fileUrl;
    a.download = docItem.fileName;
    a.rel = 'noopener noreferrer';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  return (
    <div className="bg-[#080808] text-white">
      <section className="border-b border-white/10 bg-[#111111]">
        <div className="max-w-[1200px] min-[1440px]:max-w-[1440px] mx-auto px-4 sm:px-6 min-[1440px]:px-8 py-12 sm:py-16">
          <p className="text-xs font-semibold tracking-[0.24em] text-[#E50920] uppercase mb-3">
            Resource Center
          </p>
          <h1 className="font-display text-3xl sm:text-5xl min-[1440px]:text-6xl uppercase tracking-tight text-white">
            Downloads &amp; Training Guides
          </h1>
          <p className="text-sm sm:text-base text-[#C7C7C7] mt-4 max-w-2xl leading-relaxed">
            Access official membership forms, structured workout splits, diet charts, and gym
            documents uploaded by DHANBAD GYM administration.
          </p>

          <div className="mt-8 flex flex-wrap gap-2">
            {DOC_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setFilter(cat)}
                className={`min-h-[44px] px-3.5 py-2 text-xs font-semibold uppercase tracking-wider border transition-colors whitespace-nowrap shrink-0 ${
                  filter === cat
                    ? 'bg-[#E50920] border-[#E50920] text-white'
                    : 'bg-[#080808] border-white/15 text-[#C7C7C7] hover:text-white'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-[1200px] min-[1440px]:max-w-[1440px] mx-auto px-4 sm:px-6 min-[1440px]:px-8 py-12 sm:py-16">
        {filteredDocs.length === 0 ? (
          <div className="bg-[#111111] border border-white/10 p-10 text-center">
            <p className="text-sm text-[#C7C7C7]">No documents available in this category yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredDocs.map((docItem) => (
              <div
                key={docItem.id}
                className="bg-[#111111] border border-white/10 p-6 flex flex-col justify-between space-y-6"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-xs text-[#C7C7C7]">
                    <span>
                      {docItem.category} · {docItem.fileSizeLabel || 'Document'}
                    </span>
                    {docItem.membersOnly && (
                      <span className="inline-flex items-center gap-1 text-[#E50920]">
                        <Lock className="w-3 h-3" />
                        <span>Members</span>
                      </span>
                    )}
                  </div>
                  <div className="flex items-start gap-3">
                    <FileText className="w-5 h-5 text-[#E50920] shrink-0 mt-1" />
                    <h2 className="font-display text-xl uppercase text-white">{docItem.title}</h2>
                  </div>
                  {docItem.description && (
                    <p className="text-sm text-[#C7C7C7] leading-relaxed">
                      {docItem.description}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => handleDownload(docItem)}
                  className="w-full min-h-[48px] py-2.5 px-4 bg-[#080808] hover:bg-[#E50920] border border-white/20 hover:border-[#E50920] text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>
                    {docItem.membersOnly && !user ? 'Sign In to Download' : 'Download File'}
                  </span>
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
