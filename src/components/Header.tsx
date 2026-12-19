import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, ChevronDown, Menu, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { NavDropdownSubItemConfig, PageRoute } from '../types';
import { DhanbadGymLogo } from './DhanbadGymLogo';

export interface NavItem {
  key: string;
  defaultLabel: string;
  route: PageRoute;
  anchor?: string;
  megaTitle?: string;
  megaSummary?: string;
  children?: NavDropdownSubItemConfig[];
}

export const NAV_STRUCTURE: NavItem[] = [
  { key: 'home', defaultLabel: 'HOME', route: 'home' },
  {
    key: 'about',
    defaultLabel: 'ABOUT US',
    route: 'about',
    megaTitle: 'Inside DHANBAD GYM',
    megaSummary: 'Built for raw strength, clean conditioning infrastructure, and coaching discipline.',
    children: [
      { label: 'Our Story', desc: 'Heritage and athletic vision', route: 'about', anchor: 'story' },
      { label: 'Mission & Vision', desc: 'Regional training benchmark', route: 'about', anchor: 'mission' },
      { label: 'Our Facilities', desc: 'Platforms, racks & turf zone', route: 'about', anchor: 'facilities' },
    ],
  },
  {
    key: 'course',
    defaultLabel: 'COURSE',
    route: 'courses',
    megaTitle: 'Training Disciplines',
    megaSummary: 'Seven structured athletic tracks guided by certified specialists.',
    children: [
      { label: 'Weight Training', desc: 'Free weights & hypertrophy', route: 'courses', anchor: 'Weight Training' },
      { label: 'Cardio Training', desc: 'VO2 max & sprint conditioning', route: 'courses', anchor: 'Cardio' },
      { label: 'Personal Training', desc: '1-on-1 custom periodization', route: 'courses', anchor: 'Personal Training' },
      { label: 'Strength Training', desc: 'Squat, bench & deadlift blocks', route: 'courses', anchor: 'Strength Training' },
    ],
  },
  {
    key: 'student-zone',
    defaultLabel: 'STUDENT ZONE',
    route: 'student-zone',
    megaTitle: 'Member Portal',
    megaSummary: 'Real-time membership validity, attendance history, and strength metrics.',
    children: [
      { label: 'Member Dashboard', desc: 'Plan status & expiry date', route: 'student-zone', anchor: 'profile' },
      { label: 'Attendance', desc: 'Daily floor check-in log', route: 'student-zone', anchor: 'attendance' },
      { label: 'Fitness Progress', desc: 'Bodyweight & lift benchmarks', route: 'student-zone', anchor: 'progress' },
    ],
  },
  {
    key: 'download',
    defaultLabel: 'DOWNLOAD',
    route: 'download',
    megaTitle: 'Gym Resources',
    megaSummary: 'Official registration forms, training splits, and macro guides.',
    children: [
      { label: 'Membership Form', desc: 'Registration & PAR-Q form', route: 'download', anchor: 'Membership Form' },
      { label: 'Workout Plans', desc: 'Structured weekly routines', route: 'download', anchor: 'Workout Plan' },
      { label: 'Diet Charts', desc: 'High-protein meal templates', route: 'download', anchor: 'Diet Chart' },
    ],
  },
  {
    key: 'franchise',
    defaultLabel: 'FRANCHISE',
    route: 'franchise',
    megaTitle: 'Franchise Partner',
    megaSummary: 'Launch a DHANBAD GYM – WORLD CLASS facility in your city.',
    children: [
      { label: 'Franchise Information', desc: 'Format & support model', route: 'franchise', anchor: 'info' },
      { label: 'Apply for Franchise', desc: 'Submit location proposal', route: 'franchise', anchor: 'apply' },
    ],
  },
  {
    key: 'placement',
    defaultLabel: 'PLACEMENT',
    route: 'placement',
    megaTitle: 'Coaching Careers',
    megaSummary: 'Join our certified floor trainers and member relations team.',
    children: [
      { label: 'Career Opportunities', desc: 'Current open roles', route: 'placement', anchor: 'opportunities' },
      { label: 'Trainer Recruitment', desc: 'Apply online today', route: 'placement', anchor: 'apply' },
    ],
  },
  {
    key: 'policy',
    defaultLabel: 'POLICY',
    route: 'policy',
    megaTitle: 'Governance',
    megaSummary: 'Transparent rules for privacy, conduct, and membership terms.',
    children: [
      { label: 'Privacy Policy', desc: 'Member data safeguards', route: 'policy', anchor: 'privacy' },
      { label: 'Terms & Conditions', desc: 'Facility & safety guidelines', route: 'policy', anchor: 'terms' },
      { label: 'Refund Policy', desc: 'Billing & exception rules', route: 'policy', anchor: 'refund' },
    ],
  },
  {
    key: 'blog',
    defaultLabel: 'BLOG',
    route: 'blog',
    megaTitle: 'Training Journal',
    megaSummary: 'Articles on lifting mechanics, recovery, and nutrition.',
    children: [
      { label: 'Fitness Tips', desc: 'Conditioning & recovery', route: 'blog', anchor: 'Fitness Tips' },
      { label: 'Workout Articles', desc: 'Compound lifting guides', route: 'blog', anchor: 'Workout Techniques' },
      { label: 'Nutrition Guides', desc: 'Protein & meal planning', route: 'blog', anchor: 'Nutrition' },
    ],
  },
  {
    key: 'gallery',
    defaultLabel: 'GALLERY',
    route: 'gallery',
    megaTitle: 'Media Gallery',
    megaSummary: 'Explore our training floor, iron zones, events, and workout clips.',
    children: [
      { label: 'Gym Photos', desc: 'Equipment & floor interior', route: 'gallery', anchor: 'Gym Interior' },
      { label: 'Workout Videos', desc: 'Training sessions in motion', route: 'gallery', anchor: 'videos' },
      { label: 'Events', desc: 'Competitions & seminars', route: 'gallery', anchor: 'Events' },
    ],
  },
  {
    key: 'login',
    defaultLabel: 'LOGIN',
    route: 'login',
    megaTitle: 'Role Portals',
    megaSummary: 'Dedicated access portals for Admins, Members, and Trainers.',
    children: [
      { label: 'Admin Login', desc: 'Full gym & content control', route: 'login', anchor: 'admin' },
      { label: 'Member Login', desc: 'Student Zone & progress', route: 'login', anchor: 'member' },
      { label: 'Trainer Login', desc: 'Attendance & athlete logs', route: 'login', anchor: 'trainer' },
    ],
  },
  { key: 'contact', defaultLabel: 'CONTACT US', route: 'contact' },
];

export const Header: React.FC = () => {
  const { route, navigate, user, isAdmin, isTrainer, logout, siteSettings } = useApp();
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileExpanded, setMobileExpanded] = useState<string | null>(null);
  const navRef = useRef<HTMLDivElement>(null);

  const customLabels = siteSettings.navConfig || [];
  const customDropdowns = siteSettings.navDropdowns || {};

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenDropdown(null);
      }
    };
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
        setMobileOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEscape);
    };
  }, []);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const handleSelect = (targetRoute: PageRoute, anchor = '') => {
    setOpenDropdown(null);
    setMobileOpen(false);
    navigate(targetRoute, anchor);
  };

  return (
    <header
      ref={navRef}
      className="sticky top-0 z-50 bg-[#080808]/95 backdrop-blur-md border-b border-white/10"
    >
      <div className="max-w-[1600px] mx-auto px-3 sm:px-5 lg:px-3 xl:px-6 min-[1440px]:px-8 h-14 md:h-16 min-[1440px]:h-20 flex items-center justify-between gap-1.5 xl:gap-4">
        {/* Left: Brand Logo */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="text-left focus-visible:outline-2 focus-visible:outline-[#E50920] shrink-0"
          aria-label={`${siteSettings.siteName || 'DHANBAD GYM'} Home`}
        >
          <div className="min-[1440px]:hidden">
            <DhanbadGymLogo
              compact
              logoUrl={siteSettings.logoUrl}
              siteName={siteSettings.siteName}
            />
          </div>
          <div className="hidden min-[1440px]:block">
            <DhanbadGymLogo
              logoUrl={siteSettings.logoUrl}
              siteName={siteSettings.siteName}
            />
          </div>
        </button>

        {/* Center: Laptop & Desktop Horizontal Navigation */}
        <nav
          className="hidden lg:flex items-center justify-center gap-0.5 xl:gap-2 min-[1440px]:gap-4 flex-nowrap"
          aria-label="Main navigation"
        >
          {NAV_STRUCTURE.map((item, idx) => {
            const label = customLabels[idx] || item.defaultLabel;
            const subItems =
              customDropdowns[item.key] && customDropdowns[item.key].length > 0
                ? customDropdowns[item.key]
                : item.children;
            const isActive = route === item.route;
            const hasChildren = Boolean(subItems && subItems.length > 0);
            const isOpen = openDropdown === item.key;

            return (
              <div
                key={item.key}
                className="relative"
                onMouseEnter={() => hasChildren && setOpenDropdown(item.key)}
                onMouseLeave={() => hasChildren && setOpenDropdown(null)}
              >
                <button
                  type="button"
                  onClick={() => {
                    if (hasChildren) {
                      setOpenDropdown(isOpen ? null : item.key);
                    } else {
                      handleSelect(item.route, item.anchor);
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'ArrowDown' && hasChildren) {
                      e.preventDefault();
                      setOpenDropdown(item.key);
                    }
                  }}
                  aria-expanded={hasChildren ? isOpen : undefined}
                  aria-haspopup={hasChildren ? 'menu' : undefined}
                  className={`laptop-nav-link inline-flex items-center gap-0.5 py-2 px-0.5 xl:px-1.5 text-[11px] min-[1440px]:text-xs font-semibold tracking-wider uppercase whitespace-nowrap shrink-0 transition-colors border-b-2 focus-visible:outline-2 focus-visible:outline-[#E50920] ${
                    isActive
                      ? 'text-white border-[#E50920]'
                      : 'text-[#C7C7C7] border-transparent hover:text-white'
                  }`}
                >
                  <span>{label}</span>
                  {hasChildren && (
                    <ChevronDown
                      className={`w-2.5 h-2.5 xl:w-3 xl:h-3 transition-transform duration-150 ${
                        isOpen ? 'rotate-180 text-[#E50920]' : ''
                      }`}
                    />
                  )}
                </button>

                {hasChildren && isOpen && (
                  <div
                    role="menu"
                    className={`absolute top-full pt-1.5 z-50 ${
                      idx >= 8 ? 'right-0' : 'left-0'
                    }`}
                  >
                    {/* Laptop Compact Dropdown */}
                    <div className="min-[1440px]:hidden bg-[#111111] border border-white/15 shadow-2xl w-56 py-1.5">
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => handleSelect(item.route)}
                        className="w-full text-left px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white bg-[#181818] hover:bg-[#E50920] transition-colors flex items-center justify-between"
                      >
                        <span>Explore {label}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                      {subItems!.map((sub) => (
                        <button
                          key={`${item.key}-lap-${sub.label}`}
                          type="button"
                          role="menuitem"
                          onClick={() => handleSelect(sub.route, sub.anchor)}
                          className="w-full text-left px-4 py-2 text-xs text-[#C7C7C7] hover:text-white hover:bg-white/5 transition-colors"
                        >
                          {sub.label}
                        </button>
                      ))}
                    </div>

                    {/* Large Desktop (1440px+) Mega Menu */}
                    <div className="hidden min-[1440px]:grid grid-cols-12 bg-[#111111] border border-white/20 shadow-2xl w-[460px] overflow-hidden">
                      <div className="col-span-5 bg-[#080808] border-r border-white/10 p-5 flex flex-col justify-between">
                        <div className="space-y-2">
                          <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#E50920]">
                            {label}
                          </p>
                          <h3 className="font-display text-xl uppercase text-white">
                            {item.megaTitle || label}
                          </h3>
                          <p className="text-xs text-[#C7C7C7] leading-relaxed">
                            {item.megaSummary}
                          </p>
                        </div>
                        <button
                          type="button"
                          role="menuitem"
                          onClick={() => handleSelect(item.route)}
                          className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-white hover:text-[#E50920] transition-colors"
                        >
                          <span>View All</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="col-span-7 p-3 space-y-1">
                        {subItems!.map((sub) => (
                          <button
                            key={`${item.key}-mega-${sub.label}`}
                            type="button"
                            role="menuitem"
                            onClick={() => handleSelect(sub.route, sub.anchor)}
                            className="w-full text-left px-3 py-2.5 hover:bg-white/5 border border-transparent hover:border-white/10 transition-colors block"
                          >
                            <p className="text-xs font-semibold uppercase tracking-wider text-white">
                              {sub.label}
                            </p>
                            {sub.desc && (
                              <p className="text-[11px] text-[#C7C7C7] mt-0.5">{sub.desc}</p>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-1.5 xl:gap-2 shrink-0">
          <div className="hidden md:flex items-center gap-1.5 xl:gap-2 shrink-0">
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() =>
                    handleSelect(
                      isAdmin ? 'admin' : isTrainer ? 'trainer-portal' : 'student-zone'
                    )
                  }
                  className="px-3 lg:px-2 xl:px-3.5 py-2 lg:py-1.5 xl:py-2 text-[11px] lg:text-[10px] xl:text-xs font-semibold uppercase tracking-wider border border-white/25 text-white hover:border-white transition-colors whitespace-nowrap shrink-0"
                >
                  {isAdmin ? 'ADMIN' : isTrainer ? 'TRAINER' : 'MEMBER'}
                </button>
                <button
                  type="button"
                  onClick={() => logout()}
                  className="px-3 lg:px-2 xl:px-3.5 py-2 lg:py-1.5 xl:py-2 text-[11px] lg:text-[10px] xl:text-xs font-semibold uppercase tracking-wider bg-[#E50920] hover:bg-[#A80016] text-white transition-colors whitespace-nowrap shrink-0"
                >
                  LOGOUT
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleSelect('login')}
                  className="px-3 lg:px-2 xl:px-3.5 py-2 lg:py-1.5 xl:py-2 text-[11px] lg:text-[10px] xl:text-xs font-semibold uppercase tracking-wider border border-white/25 text-white hover:border-white transition-colors whitespace-nowrap shrink-0"
                >
                  LOGIN
                </button>
                <button
                  type="button"
                  onClick={() => handleSelect('plans', 'register')}
                  className="px-3.5 lg:px-2.5 xl:px-4 py-2 lg:py-1.5 xl:py-2 text-[11px] lg:text-[10px] xl:text-xs font-semibold uppercase tracking-wider bg-[#E50920] hover:bg-[#A80016] text-white transition-colors whitespace-nowrap shrink-0"
                >
                  JOIN NOW
                </button>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="lg:hidden min-h-[44px] min-w-[44px] flex items-center justify-center text-white border border-white/15 hover:border-white/40 transition-colors shrink-0"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile & Tablet Drawer */}
      {mobileOpen && (
        <div
          className="lg:hidden fixed inset-x-0 top-14 md:top-16 bottom-0 z-50 bg-[#080808] border-t border-white/10 overflow-y-auto px-4 sm:px-6 py-5 flex flex-col justify-between"
          role="dialog"
          aria-label="Mobile and Tablet Navigation Menu"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 md:gap-x-6 space-y-1 md:space-y-0">
            {NAV_STRUCTURE.map((item, idx) => {
              const label = customLabels[idx] || item.defaultLabel;
              const subItems =
                customDropdowns[item.key] && customDropdowns[item.key].length > 0
                  ? customDropdowns[item.key]
                  : item.children;
              const hasChildren = Boolean(subItems && subItems.length > 0);
              const isExpanded = mobileExpanded === item.key;

              return (
                <div key={item.key} className="border-b border-white/10 py-1">
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => handleSelect(item.route, item.anchor)}
                      className={`min-h-[44px] py-2.5 text-sm font-semibold uppercase tracking-wider text-left flex-1 ${
                        route === item.route ? 'text-[#E50920]' : 'text-white'
                      }`}
                    >
                      {label}
                    </button>
                    {hasChildren && (
                      <button
                        type="button"
                        onClick={() => setMobileExpanded(isExpanded ? null : item.key)}
                        aria-label={`Toggle ${label} submenu`}
                        aria-expanded={isExpanded}
                        className="min-h-[44px] min-w-[44px] flex items-center justify-center text-[#C7C7C7] hover:text-white"
                      >
                        <ChevronDown
                          className={`w-4 h-4 transition-transform duration-150 ${
                            isExpanded ? 'rotate-180 text-[#E50920]' : ''
                          }`}
                        />
                      </button>
                    )}
                  </div>
                  {hasChildren && isExpanded && (
                    <div className="pl-3 pb-3 space-y-1 bg-[#111111] border border-white/10 p-2 mb-2">
                      {subItems!.map((sub) => (
                        <button
                          key={`${item.key}-mob-${sub.label}`}
                          type="button"
                          onClick={() => handleSelect(sub.route, sub.anchor)}
                          className="w-full min-h-[44px] text-left px-3 py-2 text-xs font-medium text-[#C7C7C7] hover:text-white hover:bg-white/5 flex items-center justify-between"
                        >
                          <span>{sub.label}</span>
                          <ArrowRight className="w-3.5 h-3.5 text-[#E50920]" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="mt-6 pt-5 border-t border-white/15 grid grid-cols-1 sm:grid-cols-2 gap-3 pb-6">
            {user ? (
              <>
                <button
                  type="button"
                  onClick={() =>
                    handleSelect(
                      isAdmin ? 'admin' : isTrainer ? 'trainer-portal' : 'student-zone'
                    )
                  }
                  className="min-h-[48px] py-3 text-xs font-semibold uppercase tracking-wider border border-white/25 text-white"
                >
                  {isAdmin ? 'ADMIN PANEL' : isTrainer ? 'TRAINER PORTAL' : 'MEMBER ZONE'}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMobileOpen(false);
                    logout();
                  }}
                  className="min-h-[48px] py-3 text-xs font-semibold uppercase tracking-wider bg-[#E50920] text-white"
                >
                  LOGOUT
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => handleSelect('login')}
                  className="min-h-[48px] py-3 text-xs font-semibold uppercase tracking-wider border border-white/25 text-white"
                >
                  LOGIN
                </button>
                <button
                  type="button"
                  onClick={() => handleSelect('plans', 'register')}
                  className="min-h-[48px] py-3 text-xs font-semibold uppercase tracking-wider bg-[#E50920] text-white"
                >
                  JOIN NOW
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};
