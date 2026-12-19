import React, { useEffect, useState } from 'react';
import { Building2, Briefcase, CheckCircle2, Shield } from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  DEFAULT_FRANCHISE_BENEFITS,
  DEFAULT_JOB_OPENINGS,
  POLICY_DOCUMENTS,
} from '../data/defaultContent';
import { submitEnquiry } from '../utils/uploadHelper';

export const FranchisePage: React.FC = () => {
  const { siteSettings, subAnchor } = useApp();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [city, setCity] = useState('');
  const [spaceSqFt, setSpaceSqFt] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (subAnchor === 'apply') {
      document.getElementById('franchise-form')?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [subAnchor]);

  const benefits =
    siteSettings.franchiseBenefits && siteSettings.franchiseBenefits.length > 0
      ? siteSettings.franchiseBenefits
      : DEFAULT_FRANCHISE_BENEFITS;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (fullName.trim().length < 2 || !email.includes('@') || phone.trim().length < 7) {
      setError('Please enter valid applicant name, email, and phone number.');
      return;
    }
    setSubmitting(true);
    try {
      await submitEnquiry({
        type: 'franchise',
        fullName,
        email,
        phone,
        subject: `Franchise Application: ${city || 'Regional'}`,
        message: message || 'Interested in DHANBAD GYM – WORLD CLASS franchise partnership.',
        metadata: `City: ${city} | Space: ${spaceSqFt}`,
      });
      setSuccess(true);
      setFullName('');
      setEmail('');
      setPhone('');
      setCity('');
      setSpaceSqFt('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit franchise application.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#080808] text-white">
      <section className="border-b border-white/10 bg-[#111111]">
        <div className="max-w-[1200px] min-[1440px]:max-w-[1440px] mx-auto px-4 sm:px-6 min-[1440px]:px-8 py-12 sm:py-16">
          <p className="text-xs font-semibold tracking-[0.24em] text-[#E50920] uppercase mb-3">
            Brand Expansion
          </p>
          <h1 className="font-display text-3xl sm:text-5xl min-[1440px]:text-6xl uppercase tracking-tight text-white">
            {siteSettings.franchiseHeadline || 'DHANBAD GYM Franchise Opportunity'}
          </h1>
          <p className="text-sm sm:text-base text-[#C7C7C7] mt-4 max-w-2xl leading-relaxed">
            {siteSettings.franchiseIntro ||
              'Partner with a high-contrast athletic fitness identity backed by standardized gym architecture, equipment sourcing guidance, and operational systems.'}
          </p>
        </div>
      </section>

      <section className="max-w-[1200px] min-[1440px]:max-w-[1440px] mx-auto px-4 sm:px-6 min-[1440px]:px-8 py-12 sm:py-16 border-b border-white/10 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {benefits.map((b, idx) => (
          <div key={b.id || idx} className="bg-[#111111] border border-white/10 p-6 space-y-3">
            {idx % 3 === 0 ? (
              <Building2 className="w-6 h-6 text-[#E50920]" />
            ) : idx % 3 === 1 ? (
              <Shield className="w-6 h-6 text-[#E50920]" />
            ) : (
              <CheckCircle2 className="w-6 h-6 text-[#E50920]" />
            )}
            <h2 className="font-display text-xl uppercase text-white">{b.title}</h2>
            <p className="text-sm text-[#C7C7C7] leading-relaxed">{b.description}</p>
          </div>
        ))}
      </section>

      <section id="franchise-form" className="max-w-[1200px] min-[1440px]:max-w-[1440px] mx-auto px-4 sm:px-6 min-[1440px]:px-8 py-12 sm:py-16">
        <div className="max-w-2xl bg-[#111111] border border-white/10 p-6 sm:p-8">
          <h2 className="font-display text-2xl uppercase text-white mb-2">
            Apply for Franchise
          </h2>
          <p className="text-sm text-[#C7C7C7] mb-6">
            Share your location and proposed floor details for review by our leadership team.
            Franchise Desk: {siteSettings.email} · {siteSettings.phone}
          </p>

          {success ? (
            <div className="p-6 bg-[#080808] border border-white/15 space-y-3">
              <CheckCircle2 className="w-8 h-8 text-[#E50920]" />
              <h3 className="font-display text-xl uppercase text-white">Application Received</h3>
              <p className="text-sm text-[#C7C7C7]">
                Our franchise expansion desk will review your proposal and follow up directly.
              </p>
              <button
                type="button"
                onClick={() => setSuccess(false)}
                className="px-4 py-2 border border-white/25 text-xs font-semibold uppercase tracking-wider text-white"
              >
                New Application
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <p className="text-xs text-[#E50920] bg-[#E50920]/10 border border-[#E50920]/40 p-3">
                  {error}
                </p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  placeholder="Applicant Full Name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#E50920] focus:outline-none"
                />
                <input
                  type="tel"
                  required
                  placeholder="Phone Number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#E50920] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="email"
                  required
                  placeholder="Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#E50920] focus:outline-none"
                />
                <input
                  type="text"
                  required
                  placeholder="Target City / State"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#E50920] focus:outline-none"
                />
              </div>
              <input
                type="text"
                placeholder="Available Commercial Area (e.g., 4,000 sq. ft.)"
                value={spaceSqFt}
                onChange={(e) => setSpaceSqFt(e.target.value)}
                className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#E50920] focus:outline-none"
              />
              <textarea
                rows={4}
                required
                placeholder="Tell us about your investment readiness and proposed property..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#E50920] focus:outline-none"
              />
              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto min-h-[48px] px-6 py-3 bg-[#E50920] hover:bg-[#A80016] disabled:opacity-60 text-white text-xs font-semibold uppercase tracking-wider transition-colors"
              >
                {submitting ? 'Submitting...' : 'Submit Franchise Application'}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
};

export const PlacementPage: React.FC = () => {
  const { siteSettings, subAnchor } = useApp();
  const activeOpenings =
    siteSettings.jobOpenings && siteSettings.jobOpenings.length > 0
      ? siteSettings.jobOpenings.filter((j) => j.active !== false)
      : DEFAULT_JOB_OPENINGS;

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [roleApplied, setRoleApplied] = useState(
    activeOpenings[0]?.title || 'Certified Personal Trainer'
  );
  const [experience, setExperience] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (subAnchor === 'apply') {
      document.getElementById('career-form')?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [subAnchor]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (fullName.trim().length < 2 || !email.includes('@') || phone.trim().length < 7) {
      setError('Please complete all required contact fields.');
      return;
    }
    setSubmitting(true);
    try {
      await submitEnquiry({
        type: 'career',
        fullName,
        email,
        phone,
        subject: `Career Application: ${roleApplied}`,
        message: message || 'Applying for coaching/staff position at DHANBAD GYM.',
        metadata: `Role: ${roleApplied} | Experience: ${experience}`,
      });
      setSuccess(true);
      setFullName('');
      setEmail('');
      setPhone('');
      setExperience('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit application.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#080808] text-white">
      <section className="border-b border-white/10 bg-[#111111]">
        <div className="max-w-[1200px] min-[1440px]:max-w-[1440px] mx-auto px-4 sm:px-6 min-[1440px]:px-8 py-12 sm:py-16">
          <p className="text-xs font-semibold tracking-[0.24em] text-[#E50920] uppercase mb-3">
            Placement &amp; Careers
          </p>
          <h1 className="font-display text-3xl sm:text-5xl min-[1440px]:text-6xl uppercase tracking-tight text-white">
            {siteSettings.placementHeadline || 'Trainer Recruitment & Opportunities'}
          </h1>
          <p className="text-sm sm:text-base text-[#C7C7C7] mt-4 max-w-2xl leading-relaxed">
            {siteSettings.placementIntro ||
              'Join a performance-driven coaching and operations team dedicated to raising fitness standards in Dhanbad.'}
          </p>
        </div>
      </section>

      <section className="max-w-[1200px] min-[1440px]:max-w-[1440px] mx-auto px-4 sm:px-6 min-[1440px]:px-8 py-12 sm:py-16 border-b border-white/10">
        <h2 className="font-display text-2xl uppercase text-white mb-6">Open Positions</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {activeOpenings.map((job) => (
            <div
              key={job.id || job.title}
              className="bg-[#111111] border border-white/10 p-6 flex flex-col justify-between space-y-5"
            >
              <div className="space-y-2">
                <Briefcase className="w-5 h-5 text-[#E50920]" />
                <p className="text-xs text-[#C7C7C7]">{job.type}</p>
                <h3 className="font-display text-xl uppercase text-white">{job.title}</h3>
                <p className="text-sm text-[#C7C7C7] leading-relaxed">{job.description}</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setRoleApplied(job.title);
                  document.getElementById('career-form')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="w-full min-h-[48px] py-2.5 border border-white/25 hover:bg-[#E50920] hover:border-[#E50920] text-white text-xs font-semibold uppercase tracking-wider transition-colors"
              >
                Apply Now
              </button>
            </div>
          ))}
        </div>
      </section>

      <section id="career-form" className="max-w-[1200px] min-[1440px]:max-w-[1440px] mx-auto px-4 sm:px-6 min-[1440px]:px-8 py-12 sm:py-16">
        <div className="max-w-2xl bg-[#111111] border border-white/10 p-6 sm:p-8">
          <h2 className="font-display text-2xl uppercase text-white mb-6">
            Online Career Application
          </h2>
          {success ? (
            <div className="p-6 bg-[#080808] border border-white/15 space-y-3">
              <CheckCircle2 className="w-8 h-8 text-[#E50920]" />
              <h3 className="font-display text-xl uppercase text-white">Application Submitted</h3>
              <p className="text-sm text-[#C7C7C7]">
                Thank you for applying to DHANBAD GYM – WORLD CLASS. Shortlisted candidates will be
                contacted for an in-person coaching evaluation.
              </p>
              <button
                type="button"
                onClick={() => setSuccess(false)}
                className="px-4 py-2 border border-white/25 text-xs font-semibold uppercase tracking-wider text-white"
              >
                Submit Another Application
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {error && (
                <p className="text-xs text-[#E50920] bg-[#E50920]/10 border border-[#E50920]/40 p-3">
                  {error}
                </p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="text"
                  required
                  placeholder="Full Name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#E50920] focus:outline-none"
                />
                <input
                  type="tel"
                  required
                  placeholder="Phone Number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#E50920] focus:outline-none"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <input
                  type="email"
                  required
                  placeholder="Email Address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#E50920] focus:outline-none"
                />
                <select
                  value={roleApplied}
                  onChange={(e) => setRoleApplied(e.target.value)}
                  className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#E50920] focus:outline-none"
                >
                  {activeOpenings.map((job) => (
                    <option key={job.id || job.title} value={job.title}>
                      {job.title}
                    </option>
                  ))}
                </select>
              </div>
              <input
                type="text"
                required
                placeholder="Certifications & Years of Experience"
                value={experience}
                onChange={(e) => setExperience(e.target.value)}
                className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#E50920] focus:outline-none"
              />
              <textarea
                rows={4}
                required
                placeholder="Summarize your coaching background, specialties, and availability..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#E50920] focus:outline-none"
              />
              <button
                type="submit"
                disabled={submitting}
                className="w-full sm:w-auto min-h-[48px] px-6 py-3 bg-[#E50920] hover:bg-[#A80016] disabled:opacity-60 text-white text-xs font-semibold uppercase tracking-wider transition-colors"
              >
                {submitting ? 'Submitting...' : 'Submit Career Application'}
              </button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
};

export const PolicyPage: React.FC = () => {
  const { siteSettings, subAnchor } = useApp();
  const policies =
    siteSettings.policies && siteSettings.policies.length > 0
      ? siteSettings.policies
      : POLICY_DOCUMENTS;

  const [activePolicy, setActivePolicy] = useState<string>(policies[0]?.id || 'privacy');

  useEffect(() => {
    if (subAnchor && policies.some((p) => p.id === subAnchor)) {
      setActivePolicy(subAnchor);
    }
  }, [subAnchor, policies]);

  const currentDoc = policies.find((p) => p.id === activePolicy) || policies[0];

  return (
    <div className="bg-[#080808] text-white">
      <section className="border-b border-white/10 bg-[#111111]">
        <div className="max-w-[1200px] min-[1440px]:max-w-[1440px] mx-auto px-4 sm:px-6 min-[1440px]:px-8 py-12 sm:py-16">
          <p className="text-xs font-semibold tracking-[0.24em] text-[#E50920] uppercase mb-3">
            Governance &amp; Policies
          </p>
          <h1 className="font-display text-3xl sm:text-5xl min-[1440px]:text-6xl uppercase tracking-tight text-white">
            Gym Policies &amp; Legal Terms
          </h1>

          <div className="mt-8 flex flex-wrap gap-2">
            {policies.map((docItem) => (
              <button
                key={docItem.id}
                type="button"
                onClick={() => setActivePolicy(docItem.id)}
                className={`min-h-[44px] px-4 py-2 text-xs font-semibold uppercase tracking-wider border transition-colors whitespace-nowrap shrink-0 ${
                  activePolicy === docItem.id
                    ? 'bg-[#E50920] border-[#E50920] text-white'
                    : 'bg-[#080808] border-white/15 text-[#C7C7C7] hover:text-white'
                }`}
              >
                {docItem.title}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-[1200px] min-[1440px]:max-w-[1440px] mx-auto px-4 sm:px-6 min-[1440px]:px-8 py-12 sm:py-16">
        <div className="max-w-3xl bg-[#111111] border border-white/10 p-6 sm:p-10 space-y-8">
          <div className="border-b border-white/10 pb-5">
            <p className="text-xs text-[#C7C7C7]">{currentDoc.updated}</p>
            <h2 className="font-display text-3xl uppercase text-white mt-1">{currentDoc.title}</h2>
          </div>
          {currentDoc.sections.map((sec) => (
            <div key={sec.heading} className="space-y-2">
              <h3 className="font-display text-lg uppercase text-white">{sec.heading}</h3>
              <p className="text-sm text-[#C7C7C7] leading-relaxed">{sec.body}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
