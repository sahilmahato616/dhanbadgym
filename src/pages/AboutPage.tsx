import React, { useEffect } from 'react';
import { Award, CheckCircle2, Target, Compass } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BRAND_IMAGES } from '../data/defaultContent';
import { MediaImage } from '../components/MediaImage';

export const AboutPage: React.FC = () => {
  const { siteSettings, trainers, subAnchor, navigate } = useApp();

  useEffect(() => {
    if (subAnchor) {
      const el = document.getElementById(`about-${subAnchor}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [subAnchor]);

  const facilityItems = siteSettings.facilities
    .split('·')
    .map((s) => s.trim())
    .filter(Boolean);

  const whyItems = siteSettings.whyChooseUs
    .split('·')
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <div className="bg-[#080808] text-white">
      {/* Banner */}
      <section className="border-b border-white/10 bg-[#111111]">
        <div className="max-w-[1200px] min-[1440px]:max-w-[1440px] mx-auto px-4 sm:px-6 min-[1440px]:px-8 py-12 sm:py-16">
          <p className="text-xs font-semibold tracking-[0.24em] text-[#E50920] uppercase mb-3">
            About Us
          </p>
          <h1 className="font-display text-3xl sm:text-5xl min-[1440px]:text-6xl uppercase tracking-tight text-white [text-wrap:balance]">
            {siteSettings.siteName || 'DHANBAD GYM – WORLD CLASS'}
          </h1>
          <p className="text-sm sm:text-base text-[#C7C7C7] mt-4 max-w-2xl leading-relaxed">
            Built on iron discipline, clean infrastructure, and result-driven coaching for every
            individual committed to real physical progress.
          </p>
        </div>
      </section>

      {/* Our Story */}
      <section id="about-story" className="max-w-[1200px] min-[1440px]:max-w-[1440px] mx-auto px-4 sm:px-6 min-[1440px]:px-8 py-12 sm:py-16 border-b border-white/10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="md:col-span-1 lg:col-span-6 space-y-5 flex flex-col justify-center">
            <h2 className="font-display text-2xl sm:text-3xl uppercase text-white">Our Story</h2>
            <p className="text-sm sm:text-base text-[#C7C7C7] leading-relaxed">{siteSettings.aboutStory}</p>
            <div className="pt-2 space-y-3">
              <h3 className="font-display text-xl uppercase text-white">
                Professional Training Environment
              </h3>
              <p className="text-sm text-[#C7C7C7] leading-relaxed">
                Every zone at DHANBAD GYM is laid out to eliminate bottlenecks during peak training
                hours. Shock-absorbing rubber flooring, dedicated deadlift platforms, clean airflow,
                and strict equipment hygiene create a professional environment where members train
                without distraction.
              </p>
            </div>
          </div>
          <div className="md:col-span-1 lg:col-span-6 border border-white/10 bg-[#111111] overflow-hidden">
            <MediaImage
              src={siteSettings.aboutImageUrl || BRAND_IMAGES.about}
              alt="DHANBAD GYM professional training floor"
              className="w-full h-64 sm:h-80 md:h-full object-cover"
            />
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section id="about-mission" className="max-w-[1200px] min-[1440px]:max-w-[1440px] mx-auto px-4 sm:px-6 min-[1440px]:px-8 py-12 sm:py-16 border-b border-white/10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-[#111111] border border-white/10 p-8 space-y-4">
            <Target className="w-7 h-7 text-[#E50920]" />
            <h2 className="font-display text-2xl uppercase text-white">Our Mission</h2>
            <p className="text-sm text-[#C7C7C7] leading-relaxed">{siteSettings.mission}</p>
          </div>
          <div className="bg-[#111111] border border-white/10 p-8 space-y-4">
            <Compass className="w-7 h-7 text-[#E50920]" />
            <h2 className="font-display text-2xl uppercase text-white">Our Vision</h2>
            <p className="text-sm text-[#C7C7C7] leading-relaxed">{siteSettings.vision}</p>
          </div>
        </div>
      </section>

      {/* Why Choose Us & Facilities */}
      <section id="about-facilities" className="max-w-[1200px] min-[1440px]:max-w-[1440px] mx-auto px-4 sm:px-6 min-[1440px]:px-8 py-12 sm:py-16 border-b border-white/10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12">
          <div className="space-y-5">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#E50920] uppercase">
              The Standard
            </p>
            <h2 className="font-display text-3xl uppercase text-white">Why Choose Us</h2>
            <div className="space-y-3 pt-2">
              {whyItems.map((item) => (
                <div
                  key={item}
                  className="bg-[#111111] border border-white/10 p-4 flex items-start gap-3"
                >
                  <Award className="w-5 h-5 text-[#E50920] shrink-0 mt-0.5" />
                  <span className="text-sm text-white leading-relaxed">{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="space-y-5">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#E50920] uppercase">
              Infrastructure
            </p>
            <h2 className="font-display text-3xl uppercase text-white">Gym Facilities</h2>
            <div className="space-y-3 pt-2">
              {facilityItems.map((fac) => (
                <div
                  key={fac}
                  className="bg-[#111111] border border-white/10 p-4 flex items-start gap-3"
                >
                  <CheckCircle2 className="w-5 h-5 text-[#E50920] shrink-0 mt-0.5" />
                  <span className="text-sm text-white leading-relaxed">{fac}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Certified Trainers */}
      <section className="max-w-[1200px] min-[1440px]:max-w-[1440px] mx-auto px-4 sm:px-6 min-[1440px]:px-8 py-12 sm:py-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-[#E50920] uppercase mb-2">
              Leadership &amp; Coaching
            </p>
            <h2 className="font-display text-2xl sm:text-3xl uppercase text-white">Meet Our Trainers</h2>
          </div>
          <button
            type="button"
            onClick={() => navigate('plans', 'register')}
            className="min-h-[44px] px-6 py-2.5 bg-[#E50920] hover:bg-[#A80016] text-white text-xs font-semibold uppercase tracking-wider transition-colors w-full sm:w-auto"
          >
            Join Now
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trainers
            .filter((t) => t.active)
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
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#E50920]">
                    {trainer.specialty}
                  </p>
                  {trainer.certifications && (
                    <p className="text-xs text-[#C7C7C7]">{trainer.certifications}</p>
                  )}
                  <p className="text-sm text-[#C7C7C7] leading-relaxed pt-1">{trainer.bio}</p>
                </div>
              </div>
            ))}
        </div>
      </section>
    </div>
  );
};
