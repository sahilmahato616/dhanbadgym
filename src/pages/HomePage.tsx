import React from 'react';
import { ArrowRight, Check, Dumbbell, ShieldCheck, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BRAND_IMAGES, DEFAULT_HOME_SECTIONS } from '../data/defaultContent';
import { HomeSection, PageRoute, SiteSettings } from '../types';
import { MediaImage } from '../components/MediaImage';

interface HomePageProps {
  previewSettings?: SiteSettings;
  previewMode?: boolean;
}

export const HomePage: React.FC<HomePageProps> = ({ previewSettings, previewMode = false }) => {
  const { navigate, siteSettings: liveSettings, courses, plans, trainers, setEnquiryContext } =
    useApp();

  const settings = previewSettings || liveSettings;
  const featuredCourses = courses.filter((c) => c.active).slice(0, 4);

  const safeNavigate = (target: PageRoute, anchor?: string) => {
    if (previewMode) return;
    navigate(target, anchor);
  };

  const activeSections: HomeSection[] =
    settings.homeSections && settings.homeSections.length > 0
      ? settings.homeSections
      : DEFAULT_HOME_SECTIONS;

  const renderSection = (sec: HomeSection) => {
    if (sec.visible === false) return null;

    switch (sec.type) {
      case 'hero':
        return (
          <section
            key={sec.id}
            className="relative min-h-[70vh] md:min-h-[78vh] lg:min-h-[82vh] min-[1440px]:min-h-[88vh] flex items-center border-b border-white/10 overflow-hidden"
          >
            <div className="absolute inset-0">
              <MediaImage
                src={sec.backgroundImageUrl || settings.heroImageUrl || BRAND_IMAGES.hero}
                alt={`${settings.siteName || 'DHANBAD GYM'} hero facility`}
                className="w-full h-full object-cover object-center"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#080808] via-[#080808]/85 md:via-[#080808]/80 to-[#080808]/40" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#080808] via-transparent to-[#080808]/50" />
            </div>

            <div className="relative z-10 max-w-[1200px] min-[1440px]:max-w-[1440px] mx-auto px-4 sm:px-6 min-[1440px]:px-8 py-14 sm:py-20 w-full">
              <div className="max-w-2xl min-[1440px]:max-w-3xl space-y-5 sm:space-y-6">
                <p className="text-xs sm:text-sm font-semibold tracking-[0.22em] sm:tracking-[0.28em] text-[#E50920] uppercase">
                  {settings.heroTagline || sec.eyebrow}
                </p>
                <p className="text-sm sm:text-lg text-[#C7C7C7] font-medium tracking-wide">
                  {settings.heroSubheading || sec.subheading}
                </p>
                <h1 className="font-display text-3xl sm:text-5xl md:text-6xl min-[1440px]:text-[72px] font-bold uppercase leading-[1.04] tracking-tight text-white [text-wrap:balance]">
                  {settings.heroHeadline || sec.heading}
                </h1>
                <p className="text-sm sm:text-base min-[1440px]:text-lg text-[#C7C7C7] leading-relaxed max-w-xl">
                  {sec.body ||
                    'Calibrated Olympic barbells, biomechanically engineered strength machines, dedicated conditioning turf, and certified coaching built for measurable transformation.'}
                </p>
                <div className="pt-2 flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 sm:gap-4">
                  <button
                    type="button"
                    onClick={() => safeNavigate(sec.buttonRoute || 'plans', 'register')}
                    className="min-h-[48px] px-7 py-3.5 bg-[#E50920] hover:bg-[#A80016] text-white text-sm font-semibold uppercase tracking-wider transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
                  >
                    <span>{settings.heroPrimaryCtaText || sec.buttonText || 'JOIN NOW'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => safeNavigate(sec.secondaryButtonRoute || 'about')}
                    className="min-h-[48px] px-7 py-3.5 bg-[#111111]/90 hover:bg-[#1A1A1A] border border-white/25 text-white text-sm font-semibold uppercase tracking-wider transition-colors inline-flex items-center justify-center whitespace-nowrap shrink-0"
                  >
                    {settings.heroSecondaryCtaText || sec.secondaryButtonText || 'EXPLORE OUR GYM'}
                  </button>
                </div>
              </div>
            </div>
          </section>
        );

      case 'standards':
        return (
          <section key={sec.id} className="border-b border-white/10 bg-[#111111]">
            <div className="max-w-[1200px] min-[1440px]:max-w-[1440px] mx-auto px-4 sm:px-6 min-[1440px]:px-8 py-10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              <div className="flex items-start gap-4">
                <Dumbbell className="w-6 h-6 text-[#E50920] shrink-0 mt-1" />
                <div>
                  <h2 className="font-display text-lg uppercase tracking-wide text-white">
                    01. Competition-Grade Iron
                  </h2>
                  <p className="text-sm text-[#C7C7C7] mt-1 leading-relaxed">
                    Calibrated plates, heavy power racks, and commercial biomechanics built for raw
                    strength and physique progression.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4">
                <Users className="w-6 h-6 text-[#E50920] shrink-0 mt-1" />
                <div>
                  <h2 className="font-display text-lg uppercase tracking-wide text-white">
                    02. Certified Coaching Staff
                  </h2>
                  <p className="text-sm text-[#C7C7C7] mt-1 leading-relaxed">
                    Guidance across Weight Training, Strength, Cardio, Bodybuilding, and Personal
                    Training with structured progress reviews.
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-4 md:col-span-2 lg:col-span-1">
                <ShieldCheck className="w-6 h-6 text-[#E50920] shrink-0 mt-1" />
                <div>
                  <h2 className="font-display text-lg uppercase tracking-wide text-white">
                    03. Member Progress Portal
                  </h2>
                  <p className="text-sm text-[#C7C7C7] mt-1 leading-relaxed">
                    Track attendance history, membership validity, trainer assignments, and strength
                    benchmarks inside the Student Zone.
                  </p>
                </div>
              </div>
            </div>
          </section>
        );

      case 'facility':
        return (
          <section
            key={sec.id}
            className="max-w-[1200px] min-[1440px]:max-w-[1440px] mx-auto px-4 sm:px-6 min-[1440px]:px-8 py-14 sm:py-20 border-b border-white/10"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
              <div className="md:col-span-1 lg:col-span-7 overflow-hidden border border-white/10 bg-[#111111]">
                <MediaImage
                  src={sec.imageUrl || settings.aboutImageUrl || BRAND_IMAGES.about}
                  alt="Main training floor and sled turf at DHANBAD GYM – WORLD CLASS"
                  className="w-full h-64 sm:h-72 md:h-full object-cover"
                />
              </div>
              <div className="md:col-span-1 lg:col-span-5 flex flex-col justify-between bg-[#111111] border border-white/10 p-6 sm:p-8">
                <div className="space-y-4">
                  <p className="text-xs font-semibold tracking-[0.2em] text-[#E50920] uppercase">
                    {sec.eyebrow || 'The Facility'}
                  </p>
                  <h2 className="font-display text-3xl sm:text-4xl uppercase tracking-tight text-white [text-wrap:balance]">
                    {sec.heading || 'Engineered For Disciplined Athletes'}
                  </h2>
                  <p className="text-sm text-[#C7C7C7] leading-relaxed">
                    {sec.body || settings.aboutStory}
                  </p>
                  <div className="pt-2 space-y-2 text-sm text-white">
                    {settings.facilities
                      .split('·')
                      .map((item) => item.trim())
                      .filter(Boolean)
                      .slice(0, 5)
                      .map((item) => (
                        <div key={item} className="flex items-center gap-2.5">
                          <Check className="w-4 h-4 text-[#E50920] shrink-0" />
                          <span>{item}</span>
                        </div>
                      ))}
                  </div>
                </div>
                <div className="pt-8">
                  <button
                    type="button"
                    onClick={() => safeNavigate(sec.buttonRoute || 'about')}
                    className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-white hover:text-[#E50920] transition-colors"
                  >
                    <span>{sec.buttonText || 'Read Our Full Story'}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </section>
        );

      case 'courses':
        return (
          <section
            key={sec.id}
            className="max-w-[1200px] min-[1440px]:max-w-[1440px] mx-auto px-4 sm:px-6 min-[1440px]:px-8 py-14 sm:py-20 border-b border-white/10"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 sm:mb-12">
              <div>
                <p className="text-xs font-semibold tracking-[0.2em] text-[#E50920] uppercase mb-2">
                  {sec.eyebrow || 'Specialized Disciplines'}
                </p>
                <h2 className="font-display text-3xl sm:text-4xl uppercase tracking-tight text-white">
                  {sec.heading || 'World-Class Fitness Courses'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => safeNavigate(sec.buttonRoute || 'courses')}
                className="text-sm font-semibold uppercase tracking-wider text-[#C7C7C7] hover:text-white inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <span>{sec.buttonText || 'View All Programs'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredCourses.map((course) => (
                <div
                  key={course.id}
                  className="bg-[#111111] border border-white/10 flex flex-col justify-between group hover:border-white/25 transition-colors"
                >
                  <div>
                    <div className="aspect-[4/3] overflow-hidden bg-[#080808] border-b border-white/10">
                      <MediaImage
                        src={course.imageUrl}
                        alt={course.title}
                        fallbackTitle={course.title}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                      />
                    </div>
                    <div className="p-5 space-y-2.5">
                      <p className="text-xs text-[#C7C7C7]">
                        {course.category} · {course.schedule || 'Daily Batches'}
                      </p>
                      <h3 className="font-display text-xl uppercase tracking-wide text-white">
                        {course.title}
                      </h3>
                      <p className="text-sm text-[#C7C7C7] leading-relaxed line-clamp-3">
                        {course.description}
                      </p>
                    </div>
                  </div>
                  <div className="px-5 pb-5 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        if (previewMode) return;
                        setEnquiryContext(`Course Enquiry: ${course.title}`);
                        navigate('courses', course.category);
                      }}
                      className="w-full min-h-[44px] py-2.5 text-xs font-semibold uppercase tracking-wider border border-white/20 text-white hover:bg-[#E50920] hover:border-[#E50920] transition-colors"
                    >
                      Enquire Program
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        );

      case 'plans':
        return (
          <section
            key={sec.id}
            className="max-w-[1200px] min-[1440px]:max-w-[1440px] mx-auto px-4 sm:px-6 min-[1440px]:px-8 py-14 sm:py-20 border-b border-white/10"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 sm:mb-12">
              <div>
                <p className="text-xs font-semibold tracking-[0.2em] text-[#E50920] uppercase mb-2">
                  {sec.eyebrow || 'Memberships'}
                </p>
                <h2 className="font-display text-3xl sm:text-4xl uppercase tracking-tight text-white">
                  {sec.heading || 'Flexible Training Durations'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => safeNavigate(sec.buttonRoute || 'plans')}
                className="min-h-[44px] sm:min-h-0 text-sm font-semibold uppercase tracking-wider text-[#C7C7C7] hover:text-white inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <span>{sec.buttonText || 'Compare Plans & Register'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {plans
                .filter((p) => p.active)
                .map((plan) => (
                  <div
                    key={plan.id}
                    className={`p-6 flex flex-col justify-between border ${
                      plan.featured
                        ? 'bg-[#141414] border-[#E50920]'
                        : 'bg-[#111111] border-white/10'
                    }`}
                  >
                    <div className="space-y-4">
                      <div className="flex items-center justify-between text-xs text-[#C7C7C7]">
                        <span>{plan.durationLabel}</span>
                        {plan.featured && (
                          <span className="text-[#E50920] font-semibold uppercase tracking-wider">
                            Most Popular
                          </span>
                        )}
                      </div>
                      <h3 className="font-display text-2xl uppercase text-white">{plan.name}</h3>
                      <p className="font-mono-tabular text-lg font-semibold text-white">
                        {plan.priceDisplay}
                      </p>
                      <p className="text-sm text-[#C7C7C7] leading-relaxed">{plan.description}</p>
                    </div>

                    <div className="pt-6">
                      <button
                        type="button"
                        onClick={() => {
                          if (previewMode) return;
                          setEnquiryContext(`Membership Registration: ${plan.name}`);
                          navigate('plans', 'register');
                        }}
                        className={`w-full min-h-[44px] py-2.5 text-xs font-semibold uppercase tracking-wider transition-colors ${
                          plan.featured
                            ? 'bg-[#E50920] hover:bg-[#A80016] text-white'
                            : 'border border-white/25 text-white hover:bg-white hover:text-[#080808]'
                        }`}
                      >
                        Select &amp; Enquire
                      </button>
                    </div>
                  </div>
                ))}
            </div>
          </section>
        );

      case 'trainers':
        return (
          <section
            key={sec.id}
            className="max-w-[1200px] min-[1440px]:max-w-[1440px] mx-auto px-4 sm:px-6 min-[1440px]:px-8 py-14 sm:py-20 border-b border-white/10"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
              <div>
                <p className="text-xs font-semibold tracking-[0.2em] text-[#E50920] uppercase mb-2">
                  {sec.eyebrow || 'Coaching Team'}
                </p>
                <h2 className="font-display text-3xl sm:text-4xl uppercase tracking-tight text-white">
                  {sec.heading || 'Train With Dedicated Specialists'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => safeNavigate(sec.buttonRoute || 'placement')}
                className="min-h-[44px] sm:min-h-0 text-sm font-semibold uppercase tracking-wider text-[#C7C7C7] hover:text-white inline-flex items-center gap-2 whitespace-nowrap shrink-0"
              >
                <span>{sec.buttonText || 'Trainer Careers'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {trainers
                .filter((t) => t.active)
                .slice(0, 3)
                .map((trainer) => (
                  <div key={trainer.id} className="bg-[#111111] border border-white/10">
                    <div className="aspect-[4/3] overflow-hidden border-b border-white/10">
                      <MediaImage
                        src={trainer.photoUrl}
                        alt={trainer.name}
                        fallbackTitle={trainer.name}
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="p-6 space-y-2">
                      <p className="text-xs text-[#C7C7C7]">{trainer.experience}</p>
                      <h3 className="font-display text-xl uppercase text-white">{trainer.name}</h3>
                      <p className="text-xs font-semibold text-[#E50920] uppercase tracking-wider">
                        {trainer.specialty}
                      </p>
                      <p className="text-sm text-[#C7C7C7] leading-relaxed pt-1">{trainer.bio}</p>
                    </div>
                  </div>
                ))}
            </div>
          </section>
        );

      case 'cta':
        return (
          <section
            key={sec.id}
            className="max-w-[1200px] min-[1440px]:max-w-[1440px] mx-auto px-4 sm:px-6 min-[1440px]:px-8 py-14 sm:py-20"
          >
            <div className="bg-[#111111] border border-white/15 p-6 sm:p-10 min-[1440px]:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
              {sec.backgroundImageUrl && (
                <MediaImage
                  src={sec.backgroundImageUrl}
                  alt={sec.heading || 'Gym CTA'}
                  className="absolute inset-0 w-full h-full object-cover opacity-20"
                />
              )}
              <div className="space-y-2 max-w-xl relative z-10">
                <p className="text-xs font-semibold tracking-[0.2em] text-[#E50920] uppercase">
                  {sec.eyebrow || 'Start Your Routine Today'}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl uppercase text-white">
                  {sec.heading || 'Visit DHANBAD GYM – WORLD CLASS'}
                </h2>
                <p className="text-sm text-[#C7C7C7]">
                  {sec.body ||
                    'Tour the training floor, meet our coaches, and schedule your baseline assessment.'}
                </p>
              </div>
              <div className="flex flex-col sm:flex-row flex-wrap gap-3 w-full md:w-auto shrink-0 relative z-10">
                <button
                  type="button"
                  onClick={() => safeNavigate(sec.buttonRoute || 'contact')}
                  className="min-h-[48px] px-6 py-3 bg-[#E50920] hover:bg-[#A80016] text-white text-xs font-semibold uppercase tracking-wider transition-colors w-full sm:w-auto text-center"
                >
                  {sec.buttonText || 'Book A Gym Visit'}
                </button>
                {sec.secondaryButtonText && (
                  <button
                    type="button"
                    onClick={() => safeNavigate(sec.secondaryButtonRoute || 'download')}
                    className="min-h-[48px] px-6 py-3 border border-white/25 hover:border-white text-white text-xs font-semibold uppercase tracking-wider transition-colors w-full sm:w-auto text-center"
                  >
                    {sec.secondaryButtonText}
                  </button>
                )}
              </div>
            </div>
          </section>
        );

      case 'custom_banner':
        return (
          <section
            key={sec.id}
            className="relative border-b border-white/10 bg-[#111111] overflow-hidden"
          >
            {sec.backgroundImageUrl && (
              <>
                <MediaImage
                  src={sec.backgroundImageUrl}
                  alt={sec.heading || 'Featured section'}
                  className="absolute inset-0 w-full h-full object-cover opacity-30"
                />
                <div className="absolute inset-0 bg-[#080808]/75" />
              </>
            )}
            <div className="relative z-10 max-w-[1200px] min-[1440px]:max-w-[1440px] mx-auto px-4 sm:px-6 min-[1440px]:px-8 py-14 sm:py-16 grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
              <div className={`${sec.imageUrl ? 'md:col-span-7' : 'md:col-span-12'} space-y-4`}>
                {sec.eyebrow && (
                  <p className="text-xs font-semibold tracking-[0.2em] text-[#E50920] uppercase">
                    {sec.eyebrow}
                  </p>
                )}
                {sec.heading && (
                  <h2 className="font-display text-3xl sm:text-4xl uppercase text-white">
                    {sec.heading}
                  </h2>
                )}
                {sec.subheading && (
                  <p className="text-base text-white font-medium">{sec.subheading}</p>
                )}
                {sec.body && <p className="text-sm text-[#C7C7C7] leading-relaxed max-w-2xl">{sec.body}</p>}
                {(sec.buttonText || sec.secondaryButtonText) && (
                  <div className="pt-2 flex flex-wrap gap-3">
                    {sec.buttonText && (
                      <button
                        type="button"
                        onClick={() => safeNavigate(sec.buttonRoute || 'contact')}
                        className="min-h-[44px] px-6 py-2.5 bg-[#E50920] hover:bg-[#A80016] text-white text-xs font-semibold uppercase tracking-wider inline-flex items-center gap-2"
                      >
                        <span>{sec.buttonText}</span>
                        <ArrowRight className="w-4 h-4" />
                      </button>
                    )}
                    {sec.secondaryButtonText && (
                      <button
                        type="button"
                        onClick={() => safeNavigate(sec.secondaryButtonRoute || 'plans')}
                        className="min-h-[44px] px-6 py-2.5 border border-white/25 hover:border-white text-white text-xs font-semibold uppercase tracking-wider"
                      >
                        {sec.secondaryButtonText}
                      </button>
                    )}
                  </div>
                )}
              </div>
              {sec.imageUrl && (
                <div className="md:col-span-5 border border-white/15 overflow-hidden bg-[#080808]">
                  <MediaImage
                    src={sec.imageUrl}
                    alt={sec.heading || 'Feature media'}
                    className="w-full h-64 object-cover"
                  />
                </div>
              )}
            </div>
          </section>
        );

      default:
        return null;
    }
  };

  return (
    <div className="bg-[#080808] text-white">
      {activeSections.map((sec) => renderSection(sec))}
    </div>
  );
};
