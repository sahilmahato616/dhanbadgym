import React, { useEffect, useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Course } from '../types';
import { MediaImage } from '../components/MediaImage';
import { submitEnquiry } from '../utils/uploadHelper';

const COURSE_CATEGORIES = [
  'All',
  'Weight Training',
  'Strength Training',
  'Cardio',
  'Personal Training',
  'Bodybuilding',
  'Weight Management',
  'General Fitness',
] as const;

export const CoursesPage: React.FC = () => {
  const { courses, subAnchor } = useApp();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [enquiryCourse, setEnquiryCourse] = useState<Course | null>(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (subAnchor && COURSE_CATEGORIES.includes(subAnchor as (typeof COURSE_CATEGORIES)[number])) {
      setSelectedCategory(subAnchor);
    }
  }, [subAnchor]);

  const activeCourses = courses.filter((c) => c.active);
  const visibleCourses =
    selectedCategory === 'All'
      ? activeCourses
      : activeCourses.filter((c) => c.category === selectedCategory);

  const openEnquiry = (course: Course) => {
    setEnquiryCourse(course);
    setSubmitted(false);
    setError('');
    setMessage(`I would like training schedule and enrolment details for ${course.title}.`);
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
        type: 'course',
        fullName,
        email,
        phone,
        subject: `Course Enquiry: ${enquiryCourse?.title || 'Fitness Course'}`,
        message,
        metadata: enquiryCourse?.category || '',
      });
      setSubmitted(true);
      setFullName('');
      setEmail('');
      setPhone('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to send enquiry.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#080808] text-white">
      <section className="border-b border-white/10 bg-[#111111]">
        <div className="max-w-[1200px] min-[1440px]:max-w-[1440px] mx-auto px-4 sm:px-6 min-[1440px]:px-8 py-12 sm:py-16">
          <p className="text-xs font-semibold tracking-[0.24em] text-[#E50920] uppercase mb-3">
            Training Programs
          </p>
          <h1 className="font-display text-3xl sm:text-5xl min-[1440px]:text-6xl uppercase tracking-tight text-white">
            Fitness Courses
          </h1>
          <p className="text-sm sm:text-base text-[#C7C7C7] mt-4 max-w-2xl leading-relaxed">
            Explore dedicated disciplines across Weight Training, Strength Training, Cardio,
            Personal Training, Bodybuilding, Weight Management, and General Fitness.
          </p>

          {/* Interactive Filter Tabs */}
          <div className="mt-8 flex flex-wrap gap-2">
            {COURSE_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`min-h-[44px] px-3.5 py-2 text-xs font-semibold uppercase tracking-wider border transition-colors whitespace-nowrap shrink-0 ${
                  selectedCategory === cat
                    ? 'bg-[#E50920] border-[#E50920] text-white'
                    : 'bg-[#080808] border-white/15 text-[#C7C7C7] hover:text-white hover:border-white/40'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-[1200px] min-[1440px]:max-w-[1440px] mx-auto px-4 sm:px-6 min-[1440px]:px-8 py-12 sm:py-16 space-y-8 sm:space-y-10">
        {visibleCourses.map((course, idx) => (
          <article
            key={course.id}
            className="bg-[#111111] border border-white/10 grid grid-cols-1 md:grid-cols-12 items-stretch"
          >
            <div
              className={`md:col-span-5 overflow-hidden bg-[#080808] ${
                idx % 2 === 1 ? 'md:order-2' : ''
              }`}
            >
              <MediaImage
                src={course.imageUrl}
                alt={course.title}
                fallbackTitle={course.title}
                className="w-full h-56 sm:h-64 md:h-full object-cover"
              />
            </div>
            <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <p className="text-xs text-[#C7C7C7]">
                  {course.category} · {course.schedule || 'Flexible Batches'}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl uppercase text-white">{course.title}</h2>
                <p className="text-sm sm:text-base text-[#C7C7C7] leading-relaxed">{course.description}</p>
              </div>
              <div className="pt-2 flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => openEnquiry(course)}
                  className="min-h-[48px] px-6 py-3 bg-[#E50920] hover:bg-[#A80016] text-white text-xs font-semibold uppercase tracking-wider transition-colors w-full sm:w-auto"
                >
                  Enquire About {course.title}
                </button>
              </div>
            </div>
          </article>
        ))}
      </section>

      {/* Course Enquiry Modal */}
      {enquiryCourse && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="course-enquiry-title"
        >
          <div className="bg-[#111111] border border-white/20 max-w-lg w-full max-h-[90vh] overflow-y-auto p-6 sm:p-8 relative">
            <button
              type="button"
              onClick={() => setEnquiryCourse(null)}
              aria-label="Close modal"
              className="absolute top-3 right-3 min-h-[44px] min-w-[44px] flex items-center justify-center text-[#C7C7C7] hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>

            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#E50920]">
              Course Enquiry
            </p>
            <h3 id="course-enquiry-title" className="font-display text-2xl uppercase text-white mt-1">
              {enquiryCourse.title}
            </h3>

            {submitted ? (
              <div className="mt-6 space-y-4 border border-white/15 bg-[#080808] p-6">
                <CheckCircle2 className="w-8 h-8 text-[#E50920]" />
                <h4 className="font-display text-xl uppercase text-white">Enquiry Received</h4>
                <p className="text-sm text-[#C7C7C7]">
                  Our coaching desk has received your enquiry for {enquiryCourse.title} and will
                  contact you shortly.
                </p>
                <button
                  type="button"
                  onClick={() => setEnquiryCourse(null)}
                  className="px-5 py-2.5 bg-[#E50920] text-white text-xs font-semibold uppercase tracking-wider"
                >
                  Close
                </button>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                {error && (
                  <p className="text-xs text-[#E50920] bg-[#E50920]/10 border border-[#E50920]/40 p-3">
                    {error}
                  </p>
                )}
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
                    placeholder="Enter your full name"
                  />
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
                      Phone Number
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
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#C7C7C7] mb-1.5">
                    Message / Preferred Timing
                  </label>
                  <textarea
                    rows={3}
                    required
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#E50920] focus:outline-none"
                  />
                </div>
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-3 bg-[#E50920] hover:bg-[#A80016] disabled:opacity-60 text-white text-xs font-semibold uppercase tracking-wider transition-colors"
                >
                  {submitting ? 'Submitting...' : 'Submit Course Enquiry'}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
