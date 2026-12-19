import React, { useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, MessageSquare, Phone } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { GymMap } from '../components/GymMap';
import { submitEnquiry } from '../utils/uploadHelper';

export const ContactPage: React.FC = () => {
  const { siteSettings } = useApp();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const sanitizedWhatsapp = siteSettings.whatsapp.replace(/[^0-9]/g, '');
  const hasRealWhatsapp = sanitizedWhatsapp.length >= 10;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (fullName.trim().length < 2 || !email.includes('@') || phone.trim().length < 7) {
      setError('Please enter valid name, email, and phone details.');
      return;
    }
    setSubmitting(true);
    try {
      await submitEnquiry({
        type: 'contact',
        fullName,
        email,
        phone,
        subject: subject || 'General Gym Enquiry',
        message,
      });
      setSuccess(true);
      setFullName('');
      setEmail('');
      setPhone('');
      setSubject('');
      setMessage('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to send message.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#080808] text-white">
      <section className="border-b border-white/10 bg-[#111111]">
        <div className="max-w-[1200px] min-[1440px]:max-w-[1440px] mx-auto px-4 sm:px-6 min-[1440px]:px-8 py-12 sm:py-16">
          <p className="text-xs font-semibold tracking-[0.24em] text-[#E50920] uppercase mb-3">
            Get In Touch
          </p>
          <h1 className="font-display text-3xl sm:text-5xl min-[1440px]:text-6xl uppercase tracking-tight text-white">
            Contact DHANBAD GYM
          </h1>
          <p className="text-sm sm:text-base text-[#C7C7C7] mt-4 max-w-2xl leading-relaxed">
            Reach our reception desk for facility tours, personal training consultations, membership
            verification, or corporate inquiries.
          </p>
        </div>
      </section>

      <section className="max-w-[1200px] min-[1440px]:max-w-[1440px] mx-auto px-4 sm:px-6 min-[1440px]:px-8 py-12 sm:py-16 grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-10">
        {/* Editable Contact Info */}
        <div className="md:col-span-5 space-y-4">
          <div className="bg-[#111111] border border-white/10 p-6 flex items-start gap-4">
            <Phone className="w-5 h-5 text-[#E50920] shrink-0 mt-1" />
            <div>
              <h2 className="font-display text-lg uppercase text-white">Phone Number</h2>
              <p className="text-sm text-[#C7C7C7] mt-1 break-words">{siteSettings.phone}</p>
            </div>
          </div>

          <div className="bg-[#111111] border border-white/10 p-6 flex items-start gap-4">
            <MessageSquare className="w-5 h-5 text-[#E50920] shrink-0 mt-1" />
            <div className="space-y-2">
              <h2 className="font-display text-lg uppercase text-white">WhatsApp Contact</h2>
              <p className="text-sm text-[#C7C7C7] break-words">{siteSettings.whatsapp}</p>
              {hasRealWhatsapp && (
                <a
                  href={`https://wa.me/${sanitizedWhatsapp}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="min-h-[44px] inline-flex items-center px-4 py-2 bg-[#E50920] hover:bg-[#A80016] text-white text-xs font-semibold uppercase tracking-wider transition-colors"
                >
                  Message on WhatsApp
                </a>
              )}
            </div>
          </div>

          <div className="bg-[#111111] border border-white/10 p-6 flex items-start gap-4">
            <Mail className="w-5 h-5 text-[#E50920] shrink-0 mt-1" />
            <div>
              <h2 className="font-display text-lg uppercase text-white">Email</h2>
              <p className="text-sm text-[#C7C7C7] mt-1">{siteSettings.email}</p>
            </div>
          </div>

          <div className="bg-[#111111] border border-white/10 p-6 flex items-start gap-4">
            <MapPin className="w-5 h-5 text-[#E50920] shrink-0 mt-1" />
            <div>
              <h2 className="font-display text-lg uppercase text-white">Gym Address</h2>
              <p className="text-sm text-[#C7C7C7] mt-1">{siteSettings.address}</p>
            </div>
          </div>

          <div className="bg-[#111111] border border-white/10 p-6 flex items-start gap-4">
            <Clock className="w-5 h-5 text-[#E50920] shrink-0 mt-1" />
            <div>
              <h2 className="font-display text-lg uppercase text-white">Opening Hours</h2>
              <p className="text-sm text-[#C7C7C7] mt-1">{siteSettings.openingHours}</p>
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="md:col-span-7 bg-[#111111] border border-white/10 p-6 sm:p-8">
          <h2 className="font-display text-2xl uppercase text-white mb-6">Send a Message</h2>
          {success ? (
            <div className="p-6 bg-[#080808] border border-white/15 space-y-3">
              <CheckCircle2 className="w-8 h-8 text-[#E50920]" />
              <h3 className="font-display text-xl uppercase text-white">Message Sent</h3>
              <p className="text-sm text-[#C7C7C7]">
                Thank you for contacting DHANBAD GYM – WORLD CLASS. Our front desk will respond
                shortly.
              </p>
              <button
                type="button"
                onClick={() => setSuccess(false)}
                className="px-4 py-2 border border-white/25 text-xs font-semibold uppercase tracking-wider text-white"
              >
                Send Another Message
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
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#C7C7C7] mb-1.5">
                    Subject
                  </label>
                  <input
                    type="text"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="Gym Tour / Personal Training / General"
                    className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#E50920] focus:outline-none"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#C7C7C7] mb-1.5">
                  Message
                </label>
                <textarea
                  rows={5}
                  required
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full bg-[#080808] border border-white/15 px-3.5 py-2.5 text-sm text-white focus:border-[#E50920] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={submitting}
                className="w-full min-h-[48px] py-3.5 bg-[#E50920] hover:bg-[#A80016] disabled:opacity-60 text-white text-xs font-semibold uppercase tracking-wider transition-colors"
              >
                {submitting ? 'Sending...' : 'Send Message'}
              </button>
            </form>
          )}
        </div>
      </section>

      {/* Google Maps Integration */}
      <section className="max-w-[1200px] min-[1440px]:max-w-[1440px] mx-auto px-4 sm:px-6 min-[1440px]:px-8 pb-16 sm:pb-20">
        <div className="mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <h2 className="font-display text-2xl uppercase text-white">Facility Location Map</h2>
          <span className="font-mono-tabular text-xs text-[#C7C7C7]">
            {siteSettings.mapLat.toFixed(4)}, {siteSettings.mapLng.toFixed(4)}
          </span>
        </div>
        <GymMap
          lat={siteSettings.mapLat}
          lng={siteSettings.mapLng}
          address={siteSettings.address}
          openingHours={siteSettings.openingHours}
        />
      </section>
    </div>
  );
};
