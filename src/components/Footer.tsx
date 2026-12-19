import React from 'react';
import { useApp } from '../context/AppContext';
import { DhanbadGymLogo } from './DhanbadGymLogo';

export const Footer: React.FC = () => {
  const { navigate, siteSettings } = useApp();

  const instaUrl = siteSettings.socialInstagram?.trim() || 'https://instagram.com';
  const youtubeUrl = siteSettings.socialYouTube?.trim() || 'https://youtube.com';
  const fbUrl = siteSettings.socialFacebook?.trim() || 'https://facebook.com';

  return (
    <footer className="bg-[#080808] border-t border-white/10 text-[#C7C7C7]">
      <div className="max-w-[1200px] min-[1440px]:max-w-[1440px] mx-auto px-4 sm:px-6 min-[1440px]:px-8 py-12 sm:py-16 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        {/* Brand & About */}
        <div className="space-y-4">
          <DhanbadGymLogo
            logoUrl={siteSettings.logoUrl}
            siteName={siteSettings.siteName}
          />
          <p className="text-sm leading-relaxed text-[#C7C7C7]">
            {siteSettings.footerSummary ||
              'DHANBAD GYM – WORLD CLASS delivers disciplined strength coaching, competition-grade barbells, conditioning zones, and structured member progression.'}
          </p>
          <p className="text-xs font-semibold tracking-[0.2em] text-white uppercase">
            {siteSettings.heroTagline}
          </p>
        </div>

        {/* Quick Links */}
        <div>
          <h3 className="font-display text-base uppercase tracking-wider text-white mb-4">
            Quick Links
          </h3>
          <ul className="space-y-2.5 text-sm">
            <li>
              <button
                type="button"
                onClick={() => navigate('about')}
                className="hover:text-white transition-colors"
              >
                About Us
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('plans')}
                className="hover:text-white transition-colors"
              >
                Membership Plans
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('student-zone')}
                className="hover:text-white transition-colors"
              >
                Student / Member Zone
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('download')}
                className="hover:text-white transition-colors"
              >
                Downloads &amp; Guides
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('franchise')}
                className="hover:text-white transition-colors"
              >
                Franchise Opportunities
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('placement')}
                className="hover:text-white transition-colors"
              >
                Placement &amp; Careers
              </button>
            </li>
          </ul>
        </div>

        {/* Services & Content */}
        <div>
          <h3 className="font-display text-base uppercase tracking-wider text-white mb-4">
            Training &amp; Media
          </h3>
          <ul className="space-y-2.5 text-sm">
            <li>
              <button
                type="button"
                onClick={() => navigate('courses', 'Weight Training')}
                className="hover:text-white transition-colors"
              >
                Weight &amp; Strength Training
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('courses', 'Cardio')}
                className="hover:text-white transition-colors"
              >
                Cardio Conditioning
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('courses', 'Personal Training')}
                className="hover:text-white transition-colors"
              >
                Personal Training &amp; Bodybuilding
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('blog')}
                className="hover:text-white transition-colors"
              >
                Fitness Blog &amp; Nutrition
              </button>
            </li>
            <li>
              <button
                type="button"
                onClick={() => navigate('gallery')}
                className="hover:text-white transition-colors"
              >
                Gym Photo &amp; Video Gallery
              </button>
            </li>
          </ul>
        </div>

        {/* Contact & Social */}
        <div className="space-y-3 text-sm">
          <h3 className="font-display text-base uppercase tracking-wider text-white mb-4">
            Contact Information
          </h3>
          <p>
            <span className="text-white font-medium">Address: </span>
            {siteSettings.address}
          </p>
          <p>
            <span className="text-white font-medium">Phone: </span>
            {siteSettings.phone}
          </p>
          <p>
            <span className="text-white font-medium">WhatsApp: </span>
            {siteSettings.whatsapp}
          </p>
          <p>
            <span className="text-white font-medium">Hours: </span>
            {siteSettings.openingHours}
          </p>
          <div className="pt-2 flex items-center gap-4 text-xs uppercase tracking-wider">
            <a
              href={instaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white hover:text-[#E50920] transition-colors"
            >
              Instagram
            </a>
            <span aria-hidden="true">·</span>
            <a
              href={youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white hover:text-[#E50920] transition-colors"
            >
              YouTube
            </a>
            <span aria-hidden="true">·</span>
            <a
              href={fbUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-white hover:text-[#E50920] transition-colors"
            >
              Facebook
            </a>
          </div>
        </div>
      </div>

      {/* Bottom Legal Bar */}
      <div className="border-t border-white/10">
        <div className="max-w-[1200px] min-[1440px]:max-w-[1440px] mx-auto px-4 sm:px-6 min-[1440px]:px-8 pt-5 pb-20 md:pb-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#C7C7C7] text-center sm:text-left">
          <p>
            &copy; {new Date().getFullYear()}{' '}
            {siteSettings.copyrightText || 'DHANBAD GYM – WORLD CLASS. All rights reserved.'}
          </p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => navigate('policy', 'privacy')}
              className="hover:text-white transition-colors"
            >
              Privacy Policy
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => navigate('policy', 'terms')}
              className="hover:text-white transition-colors"
            >
              Terms &amp; Conditions
            </button>
            <span aria-hidden="true">·</span>
            <button
              type="button"
              onClick={() => navigate('policy', 'refund')}
              className="hover:text-white transition-colors"
            >
              Refund Policy
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
