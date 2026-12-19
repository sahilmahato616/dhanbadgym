import React, { useEffect, useState } from 'react';
import { Check, CheckCircle2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { submitEnquiry } from '../utils/uploadHelper';

export const PlansPage: React.FC = () => {
  const { plans, subAnchor, enquiryContext } = useApp();
  const [selectedPlan, setSelectedPlan] = useState('Monthly Membership');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [goal, setGoal] = useState('Strength Training & Conditioning');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (enquiryContext.startsWith('Membership Registration:')) {
      setSelectedPlan(enquiryContext.replace('Membership Registration:', '').trim());
    }
    if (subAnchor === 'register') {
      const el = document.getElementById('membership-registration-form');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, [subAnchor, enquiryContext]);

  const handleChoosePlan = (planName: string) => {
    setSelectedPlan(planName);
    setSuccess(false);
    const el = document.getElementById('membership-registration-form');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (fullName.trim().length < 2 || !email.includes('@') || phone.trim().length < 7) {
      setError('Please enter a valid full name, email address, and phone number.');
      return;
    }
    setSubmitting(true);
    try {
      await submitEnquiry({
        type: 'membership',
        fullName,
        email,
        phone,
        subject: `Membership Registration Request: ${selectedPlan}`,
        message: `Goal: ${goal}. ${notes || 'Requesting membership onboarding and fee confirmation at front desk.'}`,
        metadata: selectedPlan,
      });
      setSuccess(true);
      setFullName('');
      setEmail('');
      setPhone('');
      setNotes('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit registration request.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#080808] text-white">
      <section className="border-b border-white/10 bg-[#111111]">
        <div className="max-w-[1200px] min-[1440px]:max-w-[1440px] mx-auto px-4 sm:px-6 min-[1440px]:px-8 py-12 sm:py-16">
          <p className="text-xs font-semibold tracking-[0.24em] text-[#E50920] uppercase mb-3">
            Memberships
          </p>
          <h1 className="font-display text-3xl sm:text-5xl min-[1440px]:text-6xl uppercase tracking-tight text-white">
            Membership Plans
          </h1>
          <p className="text-sm sm:text-base text-[#C7C7C7] mt-4 max-w-2xl leading-relaxed">
            Select a membership duration that matches your training commitment. Official tariffs and
            seasonal benefits are maintained directly by Gym Administration.
          </p>
        </div>
      </section>

      {/* Pricing Cards */}
      <section className="max-w-[1200px] min-[1440px]:max-w-[1440px] mx-auto px-4 sm:px-6 min-[1440px]:px-8 py-12 sm:py-16 border-b border-white/10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {plans
            .filter((p) => p.active)
            .map((plan) => (
              <div
                key={plan.id}
                className={`p-7 flex flex-col justify-between border ${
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
                        Recommended
                      </span>
                    )}
                  </div>
                  <h2 className="font-display text-2xl uppercase text-white">{plan.name}</h2>
                  <p className="font-mono-tabular text-xl font-semibold text-white border-b border-white/10 pb-4">
                    {plan.priceDisplay}
                  </p>
                  {plan.description && (
                    <p className="text-sm text-[#C7C7C7] leading-relaxed">{plan.description}</p>
                  )}
                  <ul className="space-y-2.5 pt-2">
                    {(plan.benefits || []).map((b) => (
                      <li key={b} className="flex items-start gap-2.5 text-sm text-white">
                        <Check className="w-4 h-4 text-[#E50920] shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="pt-8">
                  <button
                    type="button"
                    onClick={() => handleChoosePlan(plan.name)}
                    className={`w-full min-h-[48px] py-3 text-xs font-semibold uppercase tracking-wider transition-colors ${
                      plan.featured
                        ? 'bg-[#E50920] hover:bg-[#A80016] text-white'
                        : 'border border-white/25 hover:bg-white hover:text-[#080808] text-white'
                    }`}
                  >
                    Register for {plan.durationLabel}
                  </button>
                </div>
              </div>
            ))}
        </div>
      </section>

      {/* Membership Enquiry & Registration Form */}
      <section id="membership-registration-form" className="max-w-[1200px] min-[1440px]:max-w-[1440px] mx-auto px-4 sm:px-6 min-[1440px]:px-8 py-12 sm:py-16">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10">
          <div className="md:col-span-5 space-y-4">
            <p className="text-xs font-semibold tracking-[0.2em] text-[#E50920] uppercase">
              Enquiry &amp; Onboarding
            </p>
            <h2 className="font-display text-2xl sm:text-3xl uppercase text-white">
              Membership Registration Form
            </h2>
            <p className="text-sm text-[#C7C7C7] leading-relaxed">
              Submit your preferred plan and contact details. No online card charge is collected on
              this form—our front desk confirms current tariff, activates your membership profile,
              and links your Student Zone account upon verification.
            </p>
          </div>

          <div className="md:col-span-7 bg-[#111111] border border-white/10 p-6 sm:p-8">
            {success ? (
              <div className="space-y-4 py-6">
                <CheckCircle2 className="w-9 h-9 text-[#E50920]" />
                <h3 className="font-display text-2xl uppercase text-white">
                  Registration Request Submitted
                </h3>
                <p className="text-sm text-[#C7C7C7]">
                  Thank you. Our administration desk has recorded your request for{' '}
                  <span className="text-white font-semibold">{selectedPlan}</span> and will reach
                  out to finalize onboarding.
                </p>
                <button
                  type="button"
                  onClick={() => setSuccess(false)}
                  className="px-5 py-2.5 border border-white/25 text-xs font-semibold uppercase tracking-wider text-white"
                >
                  Submit Another Request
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
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#C7C7C7] mb-1.5">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#E50920] focus:outline-none"
                      placeholder="Your full name"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#C7C7C7] mb-1.5">
                      Phone / WhatsApp
                    </label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#E50920] focus:outline-none"
                      placeholder="Mobile number"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#C7C7C7] mb-1.5">
                      Email Address
                    </label>
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#E50920] focus:outline-none"
                      placeholder="you@example.com"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-[#C7C7C7] mb-1.5">
                      Selected Plan
                    </label>
                    <select
                      value={selectedPlan}
                      onChange={(e) => setSelectedPlan(e.target.value)}
                      className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#E50920] focus:outline-none"
                    >
                      {plans.map((p) => (
                        <option key={p.id} value={p.name}>
                          {p.name} ({p.durationLabel})
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#C7C7C7] mb-1.5">
                    Primary Fitness Goal
                  </label>
                  <select
                    value={goal}
                    onChange={(e) => setGoal(e.target.value)}
                    className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#E50920] focus:outline-none"
                  >
                    <option>Strength Training &amp; Conditioning</option>
                    <option>Muscle Hypertrophy &amp; Bodybuilding</option>
                    <option>Weight Management &amp; Fat Loss</option>
                    <option>Personal Training</option>
                    <option>General Fitness</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#C7C7C7] mb-1.5">
                    Additional Notes (Optional)
                  </label>
                  <textarea
                    rows={3}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#E50920] focus:outline-none"
                    placeholder="Preferred training time or questions for our desk"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3.5 bg-[#E50920] hover:bg-[#A80016] disabled:opacity-60 text-white text-xs font-semibold uppercase tracking-wider transition-colors"
                >
                  {submitting ? 'Submitting...' : 'Submit Membership Enquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
};
